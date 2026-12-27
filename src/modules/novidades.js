/* v0.80 — "O que mudou": um cartão no Início do Professor/Dono, uma vez por
   versão de novidades, com o que muda no dia a dia. Some no "Ok, entendi".
   v0.95: novidades da madrugada de 27/12. Quem ainda não viu as da v0.80 vê as duas
   juntas num cartão só. Mostra as fichas kids sem telefone que podem ter nascido na Cinza. */
(()=>{
  "use strict";
  const CHAVE_V080="tonicao-novidades-v080", CHAVE="tonicao-novidades-v095";
  const ITENS_V080=[
    ["✅","Aprovar o cadastro feito pelo link já libera o acesso do aluno. Não precisa mais criar o acesso depois."],
    ["🔐","Ao liberar uma conta, a ficha só vem marcada quando o app tem certeza (mesmo e-mail ou nome completo). Na dúvida, você escolhe."],
    ["🗑️","O aluno pode excluir a própria conta (a Play Store exige). O pedido aparece aqui no Início para você apagar a ficha em até 15 dias."],
    ["📋","Na aba Alunos, a lista \"Sem acesso ao aplicativo\" vem fechada, com a contagem à vista."]
  ];
  const ITENS=[
    ["🗑️","\"Excluir de vez\" agora apaga também a foto do aluno no servidor."],
    ["💾","Em Backup, \"Mesclar dados\" não desfaz mais pontos, graduações e pagamentos lançados depois do backup."],
    ["📶","Com internet fraca na academia, o app abre em poucos segundos com a última versão guardada."]
  ];
  const ex=s=>typeof esc==="function"?esc(s):String(s??"").replace(/[&<>"'`]/g,c=>"&#"+c.charCodeAt(0)+";");
  const lido=k=>{try{return !!localStorage.getItem(k)}catch(e){return true}};
  window.fecharNovidadesV080=function(){
    try{localStorage.setItem(CHAVE_V080,"1");localStorage.setItem(CHAVE,"1")}catch(e){}
    document.querySelector("[data-novidades-v080]")?.remove();
  };
  async function itensKids(){
    try{
      const kids=(await DB.getAll("students")).filter(s=>s&&s.active!==false&&s.graduationTrack==="kids"&&!String(s.phone||"").trim()&&s.belt==="Cinza");
      if(!kids.length)return [];
      const nomes=kids.slice(0,6).map(s=>ex(s.name)).join(", ")+(kids.length>6?` e mais ${kids.length-6}`:"");
      return [["🧒",`Aluno kids cadastrado sem telefone agora começa na faixa Branca (antes ia para a Cinza). Confira se estas fichas estão certas: ${nomes}.`,true]];
    }catch(e){return []}
  }
  const base=window.renderProfessorHome;
  if(typeof base!=="function")return;
  window.renderProfessorHome=async function(...a){
    const r=await base.apply(this,a);
    try{
      const host=document.getElementById("home");
      if(lido(CHAVE)||!host||host.querySelector("[data-novidades-v080]"))return r;
      let papel="";try{papel=(await TonicaoAuth.currentUser())?.role||""}catch(e){}
      const lista=[...(await itensKids()),...ITENS];
      if(papel==="admin")lista.push(["🛡️","A sua conta e a do Dono não podem mais ser desativadas sem querer."]);
      if(!lido(CHAVE_V080))lista.push(...ITENS_V080);
      host.insertAdjacentHTML("afterbegin",`<div class="card" data-novidades-v080="1" style="margin-bottom:12px;border-left:4px solid var(--accent,#2563eb)">
        <h3 style="margin-top:0">🆕 O que mudou no app</h3>
        <div class="list">${lista.map(([i,t,html])=>`<div class="list-item" style="cursor:default"><div class="icon">${i}</div><div class="meta"><span>${html?t:ex(t)}</span></div></div>`).join("")}</div>
        <button class="btn primary full" style="margin-top:10px" onclick="fecharNovidadesV080()">Ok, entendi</button></div>`);
    }catch(e){}
    return r;
  };
})();
