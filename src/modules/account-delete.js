/* v0.75 — Excluir minha conta.
   A Play Store exige que todo app com cadastro deixe a pessoa apagar a própria
   conta por dentro do app. Aqui o aluno (ou responsável):
     1) confirma a senha (o Firebase só deixa apagar conta com login recente);
     2) deixa um pedido em "deletionRequests" para o Professor/Dono apagar a
        ficha e os dados pessoais que ficam com a academia;
     3) apaga o vínculo com a academia (members) e a conta de login.
   Professor e Dono não apagam a própria conta por aqui: isso é com o Dono no
   console do Firebase, para a academia nunca ficar sem administrador. */
(()=>{
  "use strict";
  const F=()=>window.TonicaoFirebase;
  const escX=v=>String(v??"").replace(/[&<>"'`]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;","`":"&#96;"}[c]));
  const limpo=(v,n)=>String(v??"").replace(/[<>"`]/g,"").slice(0,n);

  async function quem(){
    const me=await TonicaoAuth.currentUser().catch(()=>null);
    const u=F()?.auth?.currentUser||null;
    const provedores=(u?.providerData||[]).map(p=>p.providerId);
    return {me,u,senha:provedores.includes("password"),google:provedores.includes("google.com")};
  }

  window.excluirContaV075=async function(){
    const {me,u,senha,google}=await quem();
    if(!F()?.configured||!u){toast("Entre na sua conta para pedir a exclusão.");return}
    if(me&&me.role!=="aluno"){
      showModal(`<h3>🗑️ Excluir conta</h3><p class="small muted">Contas de Professor e de Administrador/Dono não são apagadas por aqui, para a academia não ficar sem responsável. O Dono apaga pelo console do Firebase.</p><button class="btn secondary full" onclick="closeModal()">Fechar</button>`);
      return;
    }
    showModal(`<h3>🗑️ Excluir minha conta</h3>
      <p>Isto apaga a sua conta de acesso (<strong>${escX(u.email||"")}</strong>) e deixa um pedido para o Professor apagar a sua ficha e os seus dados pessoais em até 15 dias.</p>
      <p class="small muted">A academia pode guardar o mínimo exigido por lei (por exemplo, registros de pagamento). Para voltar depois, é preciso fazer um cadastro novo.</p>
      ${senha?`<div class="field"><label for="exclSenha">Sua senha</label><input id="exclSenha" type="password" autocomplete="current-password"></div>`:""}
      ${!senha&&google?`<p class="small muted">Vamos pedir para você confirmar com o Google.</p>`:""}
      <div class="field"><label for="exclConfirma">Para confirmar, digite EXCLUIR</label><input id="exclConfirma" autocomplete="off" autocapitalize="characters"></div>
      <button class="btn danger full" id="exclBtn" onclick="confirmarExclusaoContaV075()">Excluir minha conta</button>
      <button class="btn secondary full" style="margin-top:8px" onclick="closeModal()">Cancelar</button>`);
  };

  window.confirmarExclusaoContaV075=async function(){
    const {me,u,senha,google}=await quem();
    if(!u){toast("Entre na sua conta de novo.");return}
    if(String(document.getElementById("exclConfirma")?.value||"").trim().toUpperCase()!=="EXCLUIR"){toast("Digite EXCLUIR para confirmar.");return}
    if(!navigator.onLine){toast("Precisa de internet para excluir a conta.");return}
    const btn=document.getElementById("exclBtn");if(btn){btn.disabled=true;btn.textContent="Excluindo…"}
    const volta=()=>{if(btn){btn.disabled=false;btn.textContent="Excluir minha conta"}};
    try{
      if(senha){
        const s=document.getElementById("exclSenha")?.value||"";
        if(!s){toast("Digite sua senha.");volta();return}
        await u.reauthenticateWithCredential(firebase.auth.EmailAuthProvider.credential(u.email,s));
      }else if(google){
        await u.reauthenticateWithPopup(new firebase.auth.GoogleAuthProvider());
      }
    }catch(e){
      const c=e?.code||"";
      toast(/wrong-password|invalid-credential|invalid-login/.test(c)?"Senha incorreta.":c==="auth/popup-blocked"?"O navegador bloqueou a janela do Google. Libere e tente de novo.":"Não deu para confirmar sua conta. Tente de novo.");
      volta();return;
    }
    const acad=F().acad(),uid=u.uid;
    try{
      let membro={};
      try{const d=await acad.collection("members").doc(uid).get();if(d.exists)membro=d.data()||{}}catch(e){}
      await acad.collection("deletionRequests").doc(uid).set({
        uid,name:limpo(membro.name||me?.name||"",120),email:limpo(u.email||"",200),
        studentId:limpo(membro.studentId||me?.studentId||"",80),
        dependentStudentIds:(Array.isArray(membro.dependentStudentIds)?membro.dependentStudentIds:[]).slice(0,20).map(x=>limpo(x,80)),
        createdAt:new Date().toISOString(),status:"pending",...F().meta()
      });
      try{await acad.collection("members").doc(uid).delete()}catch(e){}
      await u.delete();
    }catch(e){
      toast(e?.code==="auth/requires-recent-login"?"Por segurança, saia, entre de novo e repita.":"Não foi possível excluir agora. Tente de novo com internet.");
      volta();return;
    }
    try{await logoutAuth({force:true})}catch(e){}
    showModal(`<h3>✅ Conta excluída</h3><p>Sua conta de acesso foi apagada. O Professor recebeu o pedido para apagar sua ficha e seus dados pessoais em até 15 dias.</p><button class="btn primary full" onclick="closeModal()">OK</button>`);
  };

  /* ---------- lado do Professor/Dono: pedidos de exclusão ---------- */
  async function pedidos(){
    if(!F()?.configured||!F()?.auth?.currentUser||!navigator.onLine)return [];
    try{const s=await F().acad().collection("deletionRequests").where("status","==","pending").get();return s.docs.map(d=>({id:d.id,...d.data()}))}catch(e){return []}
  }
  window.pedidosExclusaoV075=pedidos;

  window.concluirExclusaoV075=async function(uid){
    if(!confirm("Confirma que a ficha e os dados pessoais desta pessoa já foram apagados?"))return;
    try{
      await F().acad().collection("deletionRequests").doc(uid).update({status:"done",doneAt:new Date().toISOString(),doneBy:F().auth.currentUser.uid,...F().meta()});
      toast("Pedido marcado como resolvido.");try{await renderAll()}catch(e){}
    }catch(e){toast("Não foi possível marcar agora.")}
  };

  async function blocoPedidos(){
    const me=await TonicaoAuth.currentUser().catch(()=>null);
    if(!me||!["professor","admin"].includes(me.role))return "";
    const lista=await pedidos();if(!lista.length)return "";
    const fichas=await getStudents().catch(()=>[]),nome=id=>fichas.find(s=>s.id===id)?.name||"";
    return `<div class="card" data-exclusao-v075="1" style="border-left:4px solid #dc2626;margin-top:12px"><h3>🗑️ Pedidos de exclusão de conta <span class="pill red">${lista.length}</span></h3>
      <p class="small muted">A conta de acesso já foi apagada pelo próprio aluno. Falta apagar a ficha e os dados pessoais em até 15 dias: toque em "Apagar ficha" e escolha "Excluir de vez". Depois, "Resolvido".</p>
      <div class="list">${lista.map(p=>`<div class="list-item conta-linha" style="cursor:default"><div class="icon">🗑️</div>
        <div class="meta" style="flex:1;min-width:0"><strong>${escX(p.name||p.email||"Sem nome")}</strong><span class="small muted">${escX(p.email||"")}${p.studentId?` • ficha: ${escX(nome(p.studentId)||p.studentId)}`:""}${(p.dependentStudentIds||[]).length?` • dependentes: ${escX((p.dependentStudentIds||[]).map(id=>nome(id)||id).join(", "))}`:""}</span></div>
        <div class="conta-acoes">${[p.studentId,...(p.dependentStudentIds||[])].filter(id=>id&&nome(id)).map(id=>`<button class="btn danger" onclick="zonaPerigoAlunoV058('${escX(id)}')">Apagar ficha${(p.dependentStudentIds||[]).length?`: ${escX(String(nome(id)).split(" ")[0])}`:""}</button>`).join("")}
        <button class="btn secondary" onclick="concluirExclusaoV075('${escX(p.id)}')">Resolvido</button></div></div>`).join("")}</div></div>`;
  }

  const baseStudents=window.renderStudents;
  if(typeof baseStudents==="function"){
    window.renderStudents=async function(...a){
      const r=await baseStudents.apply(this,a);
      try{
        const host=document.getElementById("students");
        if(host&&!host.querySelector("[data-exclusao-v075]")){const html=await blocoPedidos();if(html)host.insertAdjacentHTML("afterbegin",html)}
      }catch(e){}
      return r;
    };
  }

  /* Aviso no Início do Professor/Dono, para o pedido não ficar esquecido na aba Alunos. */
  const baseHome=window.renderProfessorHome;
  if(typeof baseHome==="function"){
    window.renderProfessorHome=async function(...a){
      const r=await baseHome.apply(this,a);
      try{
        const host=document.getElementById("home");
        if(host&&!host.querySelector("[data-exclusao-home-v075]")){
          const n=(await pedidos()).length;
          if(n)host.insertAdjacentHTML("afterbegin",`<div class="notice payment" data-exclusao-home-v075="1" style="margin-bottom:12px;cursor:pointer" onclick="goPage('students')"><strong>🗑️ ${n} pedido${n>1?"s":""} de exclusão de conta</strong><div class="small">Apague a ficha em até 15 dias. Toque para abrir Alunos.</div></div>`);
        }
      }catch(e){}
      return r;
    };
  }

  /* ---------- caminho visível: Privacidade e dados + Minha conta ---------- */
  const baseMore=window.renderMore;
  window.renderMore=async function(mode="menu",...a){
    const r=await baseMore.call(this,mode,...a);
    if(mode==="privacy"){
      try{
        const me=await TonicaoAuth.currentUser().catch(()=>null);
        const host=document.getElementById("more");
        if(me&&me.role==="aluno"&&host&&!host.querySelector("[data-excluir-v075]")){
          host.insertAdjacentHTML("beforeend",`<div class="card" data-excluir-v075="1" id="excluir-conta" style="margin-top:12px"><h3>🗑️ Excluir minha conta</h3><p class="small muted">Apaga sua conta de acesso agora e pede ao Professor que apague sua ficha e seus dados pessoais em até 15 dias.</p><button class="btn danger full" onclick="excluirContaV075()">Excluir minha conta</button></div>`);
        }
      }catch(e){}
    }
    return r;
  };

  const baseConta=window.accountMenu;
  if(typeof baseConta==="function"){
    window.accountMenu=async function(...a){
      const r=await baseConta.apply(this,a);
      try{
        const me=await TonicaoAuth.currentUser();
        const alvo=[...document.querySelectorAll("button")].find(b=>/Sair$/.test(b.textContent.trim())&&b.offsetParent);
        if(me?.role==="aluno"&&alvo&&!document.querySelector("[data-excluir-menu-v075]")){
          alvo.insertAdjacentHTML("afterend",`<button class="btn secondary full" data-excluir-menu-v075="1" style="margin-top:8px;color:#b91c1c" onclick="closeModal();goPage('more');renderMore('privacy').then(()=>document.getElementById('excluir-conta')?.scrollIntoView({behavior:'smooth'}))">🗑️ Excluir minha conta</button>`);
        }
      }catch(e){}
      return r;
    };
  }
})();
