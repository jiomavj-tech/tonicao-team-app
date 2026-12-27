/* ===== dono-protegido.js (v0.84) =====
   Na lista de contas do Dono: a própria conta e a conta do Dono da academia não podem ser
   desativadas nem perder o perfil de Administrador (as regras do Firebase também recusam).
   Desativar outra conta pede confirmação. */
(()=>{
  "use strict";
  const F=()=>window.TonicaoFirebase;
  let donoUid=null;
  async function protegidos(){
    const set=new Set();const eu=F()?.auth?.currentUser?.uid;if(eu)set.add(eu);
    if(donoUid===null){try{donoUid=(await F().acad().get()).data()?.ownerUid||""}catch(e){donoUid=""}}
    if(donoUid)set.add(donoUid);return set;
  }
  const renderOrig=window.renderRemoteGoogleUsers;
  if(typeof renderOrig==="function"){
    window.renderRemoteGoogleUsers=async function(){
      await renderOrig.apply(this,arguments);
      try{
        const host=document.getElementById("remoteGoogleUsersBox");if(!host)return;
        const prot=await protegidos();
        host.querySelectorAll('button[onclick^="toggleRemoteUser("]').forEach(b=>{
          const id=(b.getAttribute("onclick").match(/toggleRemoteUser\('([^']+)'/)||[])[1];
          if(id&&prot.has(id)){const s=document.createElement("span");s.className="pill";s.textContent=id===donoUid?"Dono da academia":"Sua conta";b.replaceWith(s)}
        });
      }catch(e){}
    };
  }
  const editOrig=window.editRemoteUserModal;
  if(typeof editOrig==="function"){
    window.editRemoteUserModal=async function(id){
      await editOrig.apply(this,arguments);
      try{
        if(!(await protegidos()).has(id))return;
        const sel=document.getElementById("reuRole");
        if(sel){sel.value="admin";sel.disabled=true;sel.insertAdjacentHTML("afterend",'<div class="small muted">Esta conta continua como Administrador para a academia não ficar sem Dono.</div>')}
      }catch(e){}
    };
  }
  const toggleOrig=window.toggleRemoteUser;
  if(typeof toggleOrig==="function"){
    window.toggleRemoteUser=async function(id,active){
      if(!active){
        if((await protegidos()).has(id)){toast("Esta conta não pode ser desativada.");return}
        const u=(window.__REMOTE_USERS_CACHE__||[]).find(x=>x.id===id);
        if(!confirm(`Desativar a conta de ${u?.name||u?.email||"esta pessoa"}? Ela deixa de entrar no app até ser reativada.`))return;
      }
      return toggleOrig.apply(this,arguments);
    };
  }
})();
