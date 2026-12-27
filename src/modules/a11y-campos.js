/* ===== a11y-campos.js (v0.86) =====
   Liga cada <label> ao campo que vem logo depois dele (as telas usam <div class="field"><label>Nome</label><input>),
   para o leitor de tela anunciar o nome do campo e o toque no texto focar o campo.
   Também deixa as tabelas que rolam de lado acessíveis pelo teclado. */
(()=>{
  "use strict";
  let n=0,agendado=false;
  const CAMPO="input:not([type=hidden]),select,textarea";
  function ligar(raiz){
    raiz.querySelectorAll("label:not([for])").forEach(l=>{
      if(l.querySelector(CAMPO))return;                       // o campo já está dentro do label
      const box=l.closest(".field")||l.parentElement;if(!box)return;
      const c=[...box.querySelectorAll(CAMPO)].find(x=>!(x.labels&&x.labels.length)&&!x.hasAttribute("aria-label")&&!x.hasAttribute("aria-labelledby"));
      if(!c)return;
      if(!c.id)c.id="campo-auto-"+(++n);
      l.htmlFor=c.id;
    });
    raiz.querySelectorAll(".report-table-wrap:not([tabindex])").forEach(w=>{w.tabIndex=0;w.setAttribute("role","region");w.setAttribute("aria-label","Tabela do relatório (role para o lado para ver tudo)")});
  }
  function agendar(){if(agendado)return;agendado=true;requestAnimationFrame(()=>{agendado=false;try{ligar(document)}catch(e){}})}
  new MutationObserver(agendar).observe(document.documentElement,{childList:true,subtree:true});
  agendar();
})();
