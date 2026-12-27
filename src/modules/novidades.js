/* v0.80 — "O que mudou": um cartão no Início do Professor/Dono, uma vez por
   versão de novidades, com o que muda no dia a dia. Some no "Ok, entendi". */
(()=>{
  "use strict";
  const CHAVE="tonicao-novidades-v080";
  const ITENS=[
    ["✅","Aprovar o cadastro feito pelo link já libera o acesso do aluno. Não precisa mais criar o acesso depois."],
    ["🔐","Ao liberar uma conta, a ficha só vem marcada quando o app tem certeza (mesmo e-mail ou nome completo). Na dúvida, você escolhe."],
    ["🗑️","O aluno pode excluir a própria conta (a Play Store exige). O pedido aparece aqui no Início para você apagar a ficha em até 15 dias."],
    ["📋","Na aba Alunos, a lista \"Sem acesso ao aplicativo\" vem fechada, com a contagem à vista."]
  ];
  window.fecharNovidadesV080=function(){
    try{localStorage.setItem(CHAVE,"1")}catch(e){}
    document.querySelector("[data-novidades-v080]")?.remove();
  };
  const base=window.renderProfessorHome;
  if(typeof base!=="function")return;
  window.renderProfessorHome=async function(...a){
    const r=await base.apply(this,a);
    try{
      let visto="1";try{visto=localStorage.getItem(CHAVE)}catch(e){}
      const host=document.getElementById("home");
      if(!visto&&host&&!host.querySelector("[data-novidades-v080]")){
        host.insertAdjacentHTML("afterbegin",`<div class="card" data-novidades-v080="1" style="margin-bottom:12px;border-left:4px solid var(--accent,#2563eb)">
          <h3 style="margin-top:0">🆕 O que mudou no app</h3>
          <div class="list">${ITENS.map(([i,t])=>`<div class="list-item" style="cursor:default"><div class="icon">${i}</div><div class="meta"><span>${t}</span></div></div>`).join("")}</div>
          <button class="btn primary full" style="margin-top:10px" onclick="fecharNovidadesV080()">Ok, entendi</button></div>`);
      }
    }catch(e){}
    return r;
  };
})();
