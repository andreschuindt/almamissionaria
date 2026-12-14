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
form.addEventListener('submit',e=>{
 e.preventDefault();
 if(!form.reportValidity())return;
 const data=new FormData(form);
 const val=key=>String(data.get(key)||'').trim();
 const keys=[['nome','Nome'],['email','E-mail'],['whatsapp','WhatsApp'],['pais','País'],['fuso','Cidade/fuso'],['contexto','Contexto de missão'],['tempo','Tempo no campo'],['disponibilidade','Disponibilidade']];
 if(keys.some(([key])=>!val(key))||!data.has('ativo')||!data.has('consentimento')){document.querySelector('#form-status').textContent='Preencha todos os campos obrigatórios e confirme os dois compromissos.';return;}
 const message=['Olá, André! Gostaria de manifestar meu interesse no Alma Missionária.','',...keys.map(([key,label])=>label+': '+val(key)),'','Confirmo que estou em atividade missionária e autorizo o contato sobre o projeto.'].join('\n');
 const link=makeUrl(message);
 document.querySelector('#form-status').textContent='Revise e envie a mensagem no WhatsApp para concluir sua manifestação de interesse.';
 // Navegação ocorre após consentimento explícito. A página não armazena dados do formulário.
 window.location.assign(link);
});
