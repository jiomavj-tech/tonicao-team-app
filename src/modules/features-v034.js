/* v0.34 — O Professor libera as contas dos alunos direto na aba Alunos.
   Antes, só o Administrador/Dono conseguia (em Mais → Usuários). As regras do Firebase
   já permitiam ao Professor liberar contas de ALUNO; faltava a tela. */
(()=>{
  "use strict";
  let cache={at:0,users:null};
  async function me(){try{return await TonicaoAuth.currentUser()}catch(e){return null}}
  async function cloudOn(){const s=await getSettings();return !!(window.TonicaoFirebase?.configured&&s.cloudSessionToken)}

  async function remoteUsers(force=false){
    if(!force&&cache.users&&Date.now()-cache.at<30000)return cache.users;
    const r=DB.clean(await TonicaoRemoteAuth.listRemoteUsers());
    cache={at:Date.now(),users:r.users||[]};
    return cache.users;
  }
  window.refreshStudentAccountsV034=async function(){
    try{await remoteUsers(true);toast("Lista atualizada.")}catch(e){toast(e.message||"Falha ao consultar o servidor.")}
    await renderStudents();
  };

  /* v0.64: liberar NÃO rebaixa mais ninguém.
     Antes, este botão gravava role:"aluno" sem perguntar — liberar a conta de
     uma professora tirava a aula dela. Agora o papel é escolhido, já vem com o
     papel atual da conta, e só o Dono pode marcar Professor (é o que as regras
     do servidor permitem). A ficha virou opcional, porque professor que também
     treina pode ter ficha e quem só dá aula não tem. */
  const PAPEL_TXT={admin:"Dono",professor:"Professor",aluno:"Aluno"};
  window.linkStudentAccountV034=async function(userId){
    if(!(await guard("manage_students")))return;
    const users=await remoteUsers(),u=users.find(x=>x.id===userId);if(!u)return;
    const eu=await TonicaoAuth.currentUser();
    const souDono=eu?.role==="admin";
    const papelAtual=u.role||"aluno";
    if((papelAtual==="professor"||papelAtual==="admin")&&!souDono){
      showModal(`<h3>🔐 ${esc(u.name||u.email||"Conta")}</h3>
        <div class="notice payment small"><strong>Só o Dono libera esta conta</strong>
          <div class="small">Ela está cadastrada como <b>${esc(PAPEL_TXT[papelAtual]||papelAtual)}</b>. Liberar daqui rebaixaria a pessoa para aluno, e o servidor não permite que um professor mude o papel de outro.</div></div>
        <button class="btn secondary full" style="margin-top:10px" onclick="closeModal()">Fechar</button>`);
      return;
    }
    const students=(await getStudents()).filter(s=>s.active!==false).sort((a,b)=>a.name.localeCompare(b.name));
    const taken=new Set(users.filter(x=>x.studentId&&x.id!==userId).map(x=>x.studentId));
    /* v0.77: sugestão mais segura. Antes bastava o primeiro nome bater ("Pedro"
       sugeria o primeiro Pedro da lista), e ligar a conta à ficha errada mostra os
       dados de outro aluno. Agora: mesmo e-mail; senão nome completo igual; senão
       primeiro nome, só se houver UMA ficha livre com ele. */
    const norm=v=>String(v||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9 ]/gi,"").replace(/\s+/g," ").trim().toLowerCase();
    const livres=students.filter(s=>!taken.has(s.id));
    const email=String(u.email||"").trim().toLowerCase();
    const primeiro=norm(u.name).split(" ")[0];
    const porPrimeiro=primeiro?livres.filter(s=>norm(s.name).split(" ")[0]===primeiro):[];
    const guess=(email&&livres.find(s=>String(s.email||"").trim().toLowerCase()===email))
      ||(norm(u.name)&&livres.find(s=>norm(s.name)===norm(u.name)))
      ||(porPrimeiro.length===1?porPrimeiro[0]:null);
    const escolhida=u.studentId||guess?.id||"";
    showModal(`<h3>🔐 Liberar acesso</h3>
      <div class="list-item" style="cursor:default"><div class="icon">${u.picture?`<img src="${esc(u.picture)}" alt="">`:"👤"}</div>
        <div><strong>${esc(u.name||"Sem nome")}</strong><span class="small muted">${esc(u.email||"")} • hoje: ${esc(PAPEL_TXT[papelAtual]||papelAtual)}</span></div></div>
      <div class="field" style="margin-top:12px"><label>Entra no aplicativo como</label>
        <select id="lnkRole" onchange="lnkPapelMudouV064()">
          <option value="aluno" ${papelAtual==="aluno"?"selected":""}>Aluno — vê só a própria ficha</option>
          ${souDono?`<option value="professor" ${papelAtual==="professor"?"selected":""}>Professor — dá aula, faz check-in e gradua</option>`:""}
        </select></div>
      <div class="field"><label>Ficha do aluno <span class="small muted" id="lnkFichaHint">(obrigatória para aluno)</span></label>
        <select id="lnkStudent"><option value="">— sem ficha —</option>${students.map(s=>`<option value="${esc(s.id)}" ${escolhida===s.id?"selected":""}>${esc(s.name)}${taken.has(s.id)?" (já tem outra conta)":""}</option>`).join("")}</select></div>
      <p class="small muted" id="lnkExplica">A pessoa vai ver apenas a própria ficha, presenças e graduação.</p>
      <button class="btn primary full" onclick="saveLinkStudentAccountV034('${esc(userId)}')">Liberar acesso</button>
      <button class="btn secondary full" style="margin-top:8px" onclick="closeModal()">Agora não</button>`);
    lnkPapelMudouV064();
  };
  window.lnkPapelMudouV064=function(){
    const prof=document.getElementById("lnkRole")?.value==="professor";
    const hint=document.getElementById("lnkFichaHint"),exp=document.getElementById("lnkExplica");
    if(hint)hint.textContent=prof?"(opcional — só se ela também treina)":"(obrigatória para aluno)";
    if(exp)exp.textContent=prof
      ?"Professor vê a academia inteira. Se ela também treina, escolha a ficha dela: o histórico de aluna fica ligado à mesma conta."
      :"A pessoa vai ver apenas a própria ficha, presenças e graduação.";
  };
  window.saveLinkStudentAccountV034=async function(userId){
    if(!(await guard("manage_students")))return;
    const studentId=document.getElementById("lnkStudent").value;
    const role=document.getElementById("lnkRole")?.value||"aluno";
    if(role==="aluno"&&!studentId){toast("Escolha a ficha do aluno.");return}
    try{
      await TonicaoRemoteAuth.approveGoogleUser({userId,role,studentId});
      const s=studentId?await DB.getOne("students",studentId):null;
      closeModal();
      toast(role==="professor"?`Acesso de professor liberado. ✅`:`Acesso liberado para ${s?.name||"o aluno"}. ✅`);
      await remoteUsers(true);await renderAll();
    }catch(e){toast(e.message||"Não foi possível liberar.")}
  };
  window.blockStudentAccountV034=async function(userId){
    if(!(await guard("manage_students")))return;
    const u=(await remoteUsers()).find(x=>x.id===userId);if(!u)return;
    if(!confirm(`Bloquear o acesso de ${u.name||u.email}?\n\nA ficha e o histórico do aluno continuam salvos.`))return;
    try{
      /* v0.64: bloquear mantém o papel. Antes gravava "aluno" e rebaixava. */
      await TonicaoRemoteAuth.updateRemoteUser({userId,role:u.role||"aluno",studentId:u.studentId||"",active:false});
      toast("Acesso bloqueado.");await remoteUsers(true);await renderAll();
    }catch(e){toast(e.message||"Não foi possível bloquear.")}
  };

  // ---------- v0.35: Professor cria o acesso com e-mail e senha ----------
  function suggestPass(){
    const w=["Tatame","Kimono","Guarda","Raspagem","Faixa","Berimbolo"][Math.floor(Math.random()*6)];
    return `${w}@${Math.floor(10000+Math.random()*90000)}`; // sempre 9+ caracteres, com maiúscula, número e símbolo
  }
  window.newStudentAccountV035=async function(studentId=""){
    if(!(await guard("manage_students")))return;
    const users=await remoteUsers().catch(()=>[]);
    const taken=new Set(users.filter(u=>u.studentId).map(u=>u.studentId));
    const students=(await getStudents()).filter(s=>s.active!==false).sort((a,b)=>a.name.localeCompare(b.name));
    showModal(`<h3>➕ Criar acesso do aluno</h3><p class="small muted">Você define a senha e manda para ele pelo WhatsApp. Ele pode trocar depois em "Esqueci a senha".</p>
      <div class="field"><label>Aluno</label><select id="naStudent" onchange="naFillEmailV035()">${students.map(s=>`<option value="${esc(s.id)}" data-email="${esc(s.email||"")}" ${s.id===studentId?"selected":""}>${esc(s.name)}${taken.has(s.id)?" (já tem acesso)":""}</option>`).join("")}</select></div>
      <div class="field"><label>E-mail do aluno</label><input id="naEmail" type="email" placeholder="aluno@email.com" value="${esc(students.find(s=>s.id===studentId)?.email||"")}"></div>
      <div class="field"><label>Senha</label><div style="display:flex;gap:8px"><input id="naPass" style="flex:1" value="${suggestPass()}"><button class="btn secondary" type="button" onclick="document.getElementById('naPass').value=['Tatame','Kimono','Guarda','Raspagem','Faixa','Berimbolo'][Math.floor(Math.random()*6)]+'@'+Math.floor(10000+Math.random()*90000)">🎲</button></div>
        <p class="small muted" style="margin-top:6px">Anote ou mande agora: depois de criada, a senha não pode mais ser vista.</p></div>
      <button class="btn primary full" onclick="saveNewStudentAccountV035()">Criar acesso</button>`);
  };
  window.naFillEmailV035=function(){
    const sel=document.getElementById("naStudent"),mail=document.getElementById("naEmail");
    const e=sel.options[sel.selectedIndex]?.dataset.email||"";
    if(e)mail.value=e;
  };
  window.saveNewStudentAccountV035=async function(){
    if(!(await guard("manage_students")))return;
    const studentId=document.getElementById("naStudent").value;
    const email=document.getElementById("naEmail").value.trim();
    const pass=document.getElementById("naPass").value;
    if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)){toast("Digite um e-mail válido.");return}
    {const prob=TonicaoAuth.passwordProblem?TonicaoAuth.passwordProblem(pass):"";if(prob){toast(prob);return}}
    const s=await DB.getOne("students",studentId);
    try{
      await TonicaoRemoteAuth.createRemoteUser({name:s?.name||email,username:email,password:pass,role:"aluno",studentId});
      if(s&&!s.email){s.email=email;await DB.put("students",s)}
      await remoteUsers(true);
      let link="";try{link=await getPublicAppUrl()}catch(e){}
      const msg=`Oi ${String(s?.name||"").split(" ")[0]}! 🥋 Seu acesso ao app da Tonicão Team está pronto.\n\n${link}\n\nE-mail: ${email}\nSenha: ${pass}\n\nEntre e troque a senha se quiser, em "Esqueci a senha". Oss! 👊`;
      showModal(`<h3>✅ Acesso criado</h3>
        <div class="notice" style="white-space:pre-wrap">E-mail: ${esc(email)}\nSenha: ${esc(pass)}</div>
        <p class="small muted">Guarde agora: esta é a única vez que a senha aparece.</p>
        ${s?.phone?`<button class="btn green full" onclick="window.open('https://wa.me/${esc(phoneForWhatsApp(s.phone))}?text=${encodeURIComponent(msg)}','_blank')">💬 Enviar pelo WhatsApp</button>`:""}
        <button class="btn secondary full" style="margin-top:8px" onclick="closeModal();renderAll()">Fechar</button>`);
    }catch(e){toast(e.message||"Não foi possível criar o acesso.")}
  };
  window.resetStudentPasswordV035=async function(userId){
    if(!(await guard("manage_students")))return;
    const u=(await remoteUsers()).find(x=>x.id===userId);if(!u)return;
    showModal(`<h3>🔑 Senha de ${esc(u.name||u.email)}</h3>
      <p class="small muted">Por segurança, nem o Professor nem o Dono conseguem ver a senha de alguém: o servidor guarda só um código embaralhado.</p>
      <div class="notice small"><strong>Opção 1 — o aluno mesmo resolve</strong><div class="small">Na tela de entrada, ele toca em "Esqueci a senha" e recebe um link no e-mail.</div></div>
      <button class="btn primary full" style="margin-top:10px" onclick="sendResetV035('${esc(userId)}')">📧 Enviar e-mail de redefinição agora</button>
      <div class="notice small" style="margin-top:12px"><strong>Opção 2 — criar outro acesso</strong><div class="small">Se ele não usa mais esse e-mail, bloqueie esta conta e crie um acesso novo com a senha que você escolher.</div></div>
      <button class="btn secondary full" style="margin-top:8px" onclick="closeModal();newStudentAccountV035('${esc(u.studentId||"")}')">➕ Criar acesso novo</button>`);
  };
  window.sendResetV035=async function(userId){
    try{await TonicaoRemoteAuth.resetRemotePassword({userId});closeModal();toast("E-mail de redefinição enviado ao aluno.")}
    catch(e){toast(e.message||"Falha ao enviar.")}
  };

  async function accountsSection(destaque=false){
    const users=await remoteUsers();
    const students=await getStudents();
    const nameOf=id=>students.find(s=>s.id===id)?.name||"sem ficha";
    const pending=users.filter(u=>u.active===false&&u.role!=="admin");
    const alunos=users.filter(u=>u.active!==false&&u.role==="aluno");
    /* v0.57: alunos com ficha e sem conta nenhuma — o "limbo" */
    const comConta=new Set(users.filter(u=>u.studentId).map(u=>u.studentId));
    const semAcesso=students.filter(s=>s.active!==false&&!comConta.has(s.id)&&s.phone);
    /* v0.72: a lista vem fechada, com a contagem à vista. Aberta, ela empurrava
       a lista de alunos para o fim da tela quando muitos ainda não têm acesso. */
    const limbo=semAcesso.length?`<details class="limbo-acesso" style="margin-top:12px"><summary style="cursor:pointer;list-style:none"><div class="section-title" style="margin:0"><h2>⚠️ Sem acesso ao aplicativo</h2><span class="pill amber">${semAcesso.length}</span></div><span class="small muted">Toque para ver quem ainda não entra no aplicativo</span></summary>
      <p class="small muted">Têm ficha e treinam normalmente, mas não conseguem entrar no aplicativo. Crie o acesso ou deixe assim, se eles não forem usar.</p>
      <div class="list">${semAcesso.slice(0,20).map(s=>`<div class="list-item" style="cursor:default"><div class="icon">🔓</div>
        <div class="meta" style="flex:1"><strong>${esc(s.name)}</strong><span class="small muted">${esc(s.email||"sem e-mail no cadastro")}</span></div>
        <button class="btn primary" onclick="newStudentAccountV035('${esc(s.id)}')">Criar acesso</button></div>`).join("")}</div>
      ${semAcesso.length>20?`<p class="small muted">e mais ${semAcesso.length-20}…</p>`:""}</details>`:"";

    const corpo=`<button class="btn primary full" style="margin:10px 0" onclick="newStudentAccountV035()">➕ Criar acesso com e-mail e senha</button>
      ${pending.length?`<div class="list">${pending.map(u=>`<div class="list-item" style="cursor:default"><div class="icon">⏳</div>
        <div class="meta" style="flex:1"><strong>${esc(u.name||"Sem nome")}</strong><span class="small muted">${esc(u.email||"")} • aguardando liberação</span></div>
        <button class="btn primary" onclick="linkStudentAccountV034('${esc(u.id)}')">Liberar</button></div>`).join("")}</div>`
        :`<div class="notice small">Nenhuma conta aguardando. Quando o aluno entrar com o Google pela primeira vez, ele aparece aqui.</div>`}
      ${alunos.length?`<details style="margin-top:10px"><summary class="small muted">Alunos com acesso liberado (${alunos.length})</summary>
        <div class="list" style="margin-top:8px">${alunos.map(u=>`<div class="list-item conta-linha" style="cursor:default"><div class="icon">✅</div>
          <div class="meta" style="flex:1;min-width:0"><strong>${esc(u.name||u.email)}</strong><span class="small muted">ficha: ${esc(nameOf(u.studentId))}</span></div>
          <div class="conta-acoes"><button class="mini-btn" onclick="resetStudentPasswordV035('${esc(u.id)}')">🔑 Senha</button>
          <button class="mini-btn" onclick="linkStudentAccountV034('${esc(u.id)}')">Ficha</button>
          <button class="mini-btn" onclick="blockStudentAccountV034('${esc(u.id)}')">Bloquear</button></div></div>`).join("")}</div></details>`:""}`;
    if(destaque)return `<div class="section-title"><h2>🔐 Aguardando liberação de acesso</h2><span class="pill amber">${pending.length}</span></div>${corpo}${limbo}`;
    if(semAcesso.length)return `<details style="margin-top:14px" open><summary style="cursor:pointer;font-weight:700">🔐 Contas de acesso dos alunos</summary>${corpo}${limbo}</details>`;
    return `<details style="margin-top:14px"><summary style="cursor:pointer;font-weight:700">🔐 Contas de acesso dos alunos</summary>${corpo}</details>`;
  }

  window.addEventListener("tonicao:data-synced",()=>{cache.at=0}); // sincronizou: consulta de novo

  const baseRenderStudents=window.renderStudents;
  window.renderStudents=async function(...a){
    const r=await baseRenderStudents.apply(this,a);
    try{
      const u=await me();
      if(!u||u.role!=="professor"||!(await cloudOn()))return r;
      const host=document.getElementById("students");if(!host||host.querySelector("[data-v034]"))return r;
      const box=document.createElement("div");box.dataset.v034="1";
      const users=await remoteUsers();
      const temPendente=users.some(u=>u.active===false&&u.role!=="admin");
      box.innerHTML=await accountsSection(temPendente);
      /* Pendência fica em cima, onde a Professora vê. Sem pendência, desce para o fim. */
      if(temPendente)host.insertBefore(box,host.firstChild);else host.appendChild(box);
    }catch(e){
      const host=document.getElementById("students");
      if(host&&!host.querySelector("[data-v034]")){
        const box=document.createElement("div");box.dataset.v034="1";
        box.innerHTML=`<div class="section-title"><h2>🔐 Contas de acesso</h2><button class="btn secondary" onclick="refreshStudentAccountsV034()">Tentar de novo</button></div><div class="notice payment small">${esc(e.message||"Sem conexão com o servidor.")}</div>`;
        host.appendChild(box);
      }
    }
    return r;
  };
})();
