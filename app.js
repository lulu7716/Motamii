import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.120.1';
const supabase = createClient('https://okevhmzimpnwbxlcmeve.supabase.co','sb_publishable_qcjP0tVFFg0zsKYs1r6jDg_w38gtiVy',{
  auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}
});
const modal=document.getElementById('modal'),gameModal=document.getElementById('gameModal'),nav=document.getElementById('mainNav'),menuToggle=document.getElementById('menuToggle');
let lastFocusedElement=null;
function openDialog(element){lastFocusedElement=document.activeElement;element.classList.add('show');const first=element.querySelector('button:not([hidden]),input:not([hidden]),a[href]');first?.focus()}
function closeDialog(element){element.classList.remove('show');if(lastFocusedElement?.isConnected)lastFocusedElement.focus()}
const authForms=document.getElementById('authForms'),authForm=document.getElementById('authForm'),authMessage=document.getElementById('authMessage');
const signedInPanel=document.getElementById('signedInPanel'),newPasswordForm=document.getElementById('newPasswordForm');
let authMode='signin',recoveryMode=false;
function message(text){authMessage.textContent=text}
function setMode(mode){
  authMode=mode;document.getElementById('signInTab').classList.toggle('active',mode==='signin');
  document.getElementById('signUpTab').classList.toggle('active',mode==='signup');
  document.getElementById('signInTab').setAttribute('aria-selected',String(mode==='signin'));
  document.getElementById('signUpTab').setAttribute('aria-selected',String(mode==='signup'));
  document.getElementById('signInTab').tabIndex=mode==='signin'?0:-1;
  document.getElementById('signUpTab').tabIndex=mode==='signup'?0:-1;
  authForm.setAttribute('aria-labelledby',mode==='signin'?'signInTab':'signUpTab');
  document.getElementById('authTitle').textContent=mode==='signup'?'Créer ton compte':'Espace client';
  document.getElementById('authIntro').textContent=mode==='signup'?'Inscris-toi avec ton adresse e-mail.':'Connecte-toi pour retrouver ton espace MOTAMII.';
  document.getElementById('authSubmit').textContent=mode==='signup'?'Créer mon compte':'Se connecter';
  document.getElementById('authPassword').autocomplete=mode==='signup'?'new-password':'current-password';
  document.getElementById('forgotPassword').hidden=mode==='signup';message('');
}
function showSession(session){
  const connected=!!session?.user;
  authForms.hidden=connected||recoveryMode;signedInPanel.hidden=!connected||recoveryMode;
  newPasswordForm.hidden=!recoveryMode;
  if(connected)document.getElementById('signedInEmail').textContent=session.user.email||'Compte MOTAMII';
}
document.getElementById('open').onclick=()=>{openDialog(modal);nav.classList.remove('open');menuToggle.setAttribute('aria-expanded','false');menuToggle.setAttribute('aria-label','Ouvrir le menu');menuToggle.textContent='☰'};
document.getElementById('close').onclick=()=>closeDialog(modal);
modal.onclick=e=>{if(e.target===modal)closeDialog(modal)};
document.getElementById('closeGame').onclick=()=>closeDialog(gameModal);
gameModal.onclick=e=>{if(e.target===gameModal)closeDialog(gameModal)};


menuToggle.addEventListener('click',()=>{const open=nav.classList.toggle('open');menuToggle.setAttribute('aria-expanded',String(open));menuToggle.setAttribute('aria-label',open?'Fermer le menu':'Ouvrir le menu');menuToggle.textContent=open?'×':'☰'});
nav.querySelectorAll('a').forEach(link=>link.addEventListener('click',()=>{nav.classList.remove('open');menuToggle.setAttribute('aria-expanded','false');menuToggle.setAttribute('aria-label','Ouvrir le menu');menuToggle.textContent='☰'}));
document.getElementById('signInTab').onclick=()=>setMode('signin');
document.getElementById('signUpTab').onclick=()=>setMode('signup');
const authTabs=[document.getElementById('signInTab'),document.getElementById('signUpTab')];
document.querySelector('.auth-tabs').addEventListener('keydown',e=>{
  const currentIndex=authTabs.indexOf(document.activeElement);
  if(currentIndex<0)return;
  let nextIndex=currentIndex;
  if(e.key==='ArrowRight')nextIndex=(currentIndex+1)%authTabs.length;
  else if(e.key==='ArrowLeft')nextIndex=(currentIndex-1+authTabs.length)%authTabs.length;
  else if(e.key==='Home')nextIndex=0;
  else if(e.key==='End')nextIndex=authTabs.length-1;
  else return;
  e.preventDefault();authTabs[nextIndex].focus();authTabs[nextIndex].click();
});
authForm.addEventListener('submit',async e=>{
  e.preventDefault();const email=document.getElementById('authEmail').value.trim(),password=document.getElementById('authPassword').value;
  const submit=document.getElementById('authSubmit');submit.disabled=true;message('Patiente un instant…');
  try{
    if(authMode==='signup'){
      const {data,error}=await supabase.auth.signUp({email,password,options:{emailRedirectTo:window.location.origin}});
      if(error)throw error;
      if(data.session){message('Compte créé et connecté !');showSession(data.session)}
      else{message('Compte créé. Vérifie ta boîte mail pour confirmer ton adresse avant de te connecter.');authForm.reset()}
    }else{
      const {data,error}=await supabase.auth.signInWithPassword({email,password});
      if(error)throw error;message('Connexion réussie !');showSession(data.session)
    }
  }catch(error){message(error.message||'Une erreur est survenue. Réessaie.')}
  finally{submit.disabled=false}
});
document.getElementById('forgotPassword').onclick=async()=>{
  const email=document.getElementById('authEmail').value.trim();
  if(!email){message('Saisis ton adresse e-mail, puis réessaie.');document.getElementById('authEmail').focus();return}
  const button=document.getElementById('forgotPassword');button.disabled=true;message('Envoi du lien de réinitialisation…');
  try{
    const {error}=await supabase.auth.resetPasswordForEmail(email,{redirectTo:window.location.origin});
    if(error)throw error;
    message('Si cette adresse possède un compte, un e-mail de réinitialisation vient d’être envoyé.');
  }catch(error){message('Impossible d’envoyer le lien pour le moment. Vérifie ta connexion et réessaie.')}
  finally{button.disabled=false}
};
document.getElementById('signOut').onclick=async()=>{
  const button=document.getElementById('signOut');button.disabled=true;
  try{const {error}=await supabase.auth.signOut();if(error)throw error;message('Tu es déconnecté.');showSession(null)}
  catch(error){message('La déconnexion n’a pas abouti. Réessaie.')}
  finally{button.disabled=false}
};
newPasswordForm.addEventListener('submit',async e=>{
  e.preventDefault();const password=document.getElementById('newPassword').value;
  const submit=newPasswordForm.querySelector('button[type="submit"]');submit.disabled=true;
  try{
    const {error}=await supabase.auth.updateUser({password});
    if(error)throw error;
    recoveryMode=false;newPasswordForm.hidden=true;setMode('signin');
    const {data:{session}}=await supabase.auth.getSession();showSession(session);
    message('Mot de passe modifié avec succès.');
  }catch(error){message('Impossible de modifier le mot de passe. Vérifie les conditions et réessaie.')}
  finally{submit.disabled=false}
});
supabase.auth.onAuthStateChange((event,session)=>{
  if(event==='PASSWORD_RECOVERY'){
    recoveryMode=true;showSession(session);openDialog(modal);
    message('Choisis un nouveau mot de passe.');document.getElementById('newPassword').focus();
  }
  else if(!recoveryMode)showSession(session);
});
const {data:{session}}=await supabase.auth.getSession();showSession(session);
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){
    if(modal.classList.contains('show'))closeDialog(modal);
    if(gameModal.classList.contains('show'))closeDialog(gameModal);
    nav.classList.remove('open');menuToggle.setAttribute('aria-expanded','false');menuToggle.setAttribute('aria-label','Ouvrir le menu');menuToggle.textContent='☰';
    return;
  }
  if(e.key==='Tab'){
    const activeDialog=modal.classList.contains('show')?modal:gameModal.classList.contains('show')?gameModal:null;
    if(!activeDialog)return;
    const focusable=[...activeDialog.querySelectorAll('button:not([disabled]):not([hidden]),input:not([disabled]):not([hidden]),a[href],select:not([disabled]),textarea:not([disabled])')].filter(el=>el.offsetParent!==null);
    if(!focusable.length)return;
    const first=focusable[0],last=focusable[focusable.length-1];
    if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}
    else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}
  }
});
document.getElementById('year').textContent=new Date().getFullYear();
