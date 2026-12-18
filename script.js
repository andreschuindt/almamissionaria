'use strict';
const CONTACT = '5519981370555';
const makeUrl = message => 'https://wa.me/' + CONTACT + '?text=' + encodeURIComponent(message);
const menu = document.querySelector('.menu-toggle');
const nav = document.querySelector('#nav');
const closeMenu = () => {nav.classList.remove('open');menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','Abrir menu');};
menu.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')==='true';if(open)closeMenu();else {nav.classList.add('open');menu.setAttribute('aria-expanded','true');menu.setAttribute('aria-label','Fechar menu');}});
nav.addEventListener('click',e=>{if(e.target.closest('a'))closeMenu();});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){closeMenu();menu.focus();}});
document.querySelectorAll('[data-contact]').forEach(link=>{
 link.href=makeUrl(link.dataset.contact==='apoio'?'Olá, André! Gostaria de conversar sobre formas de apoiar o projeto Alma Missionária.':'Olá, André! Gostaria de saber mais sobre o projeto Alma Missionária.');
 link.target='_blank';link.rel='noopener noreferrer';
});
document.querySelectorAll('a[href="#privacidade"]').forEach(link=>link.addEventListener('click',()=>{document.querySelector('#privacidade details').open=true;}));
const form=document.querySelector('#interest-form');
const statusEl=document.querySelector('#form-status');
const submitBtn=form.querySelector('button[type="submit"]');
const submitLabel=form.querySelector('.submit-label');
let submissionId=null;
form.addEventListener('submit',async e=>{
 e.preventDefault();
 if(!form.reportValidity())return;
 const data=new FormData(form);
 const val=key=>String(data.get(key)||'').trim();
 if(!val('nome')||!val('email')||!val('whatsapp')||!val('tempo')||!val('missao')||!data.has('ativo')||!data.has('consentimento')){
  statusEl.textContent='Preencha os campos obrigatórios e confirme os dois compromissos.';
  return;
 }
 // Mesmo identificador em reenvios: o registro não duplica no documento.
 if(!submissionId)submissionId=(crypto.randomUUID?crypto.randomUUID():'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g,c=>{const r=Math.random()*16|0;return (c=='x'?r:(r&0x3|0x8)).toString(16);}));
 const payload={
  id:submissionId,
  nome:val('nome'),email:val('email'),whatsapp:val('whatsapp'),tempo:val('tempo'),
  missao:val('missao'),desafios:val('desafios'),expectativas:val('expectativas'),
  ativo:true,consentimento:true,versaoConsentimento:'2026-12-14-v1',modo:'producao',
  website:val('website')
 };
 submitBtn.disabled=true;
 submitLabel.textContent='Registrando com confidencialidade...';
 statusEl.textContent='Registrando suas respostas de forma confidencial. Não feche esta página.';
 try{
  const resp=await fetch('/api/inscricao',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
  const result=await resp.json().catch(()=>({}));
  if(!resp.ok||!result.sucesso)throw new Error(result.codigo||'FALHA');
  statusEl.textContent='Registro confirmado. Direcionando você ao Grupo VIP do WhatsApp...';
  if(result.redirectUrl&&/^https:\/\/chat\.whatsapp\.com\//.test(result.redirectUrl)){
   window.location.assign(result.redirectUrl);
   return;
  }
  submitLabel.textContent='Registro confirmado';
  statusEl.textContent='Registro confirmado. André entrará em contato com as orientações de participação.';
 }catch(err){
  submitBtn.disabled=false;
  submitLabel.textContent='Confirmo e Entro no Grupo do Whatsapp';
  statusEl.innerHTML='Não foi possível concluir o registro agora e suas respostas não foram enviadas. Tente novamente em instantes ou <a href="'+makeUrl('Olá, André! Tentei manifestar meu interesse no Alma Missionária pelo site e o registro não foi concluído. Pode me ajudar?')+'" target="_blank" rel="noopener noreferrer">fale diretamente com André</a>.';
 }
});
