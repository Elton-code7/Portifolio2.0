// Nenhuma senha fica no navegador: a validação pertence a /api/login.
document.querySelector('#home').href=window.portfolioThemeURL(PORTFOLIO_HOME);
document.querySelector('#home').addEventListener('click',e=>{if(e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();location.replace(window.portfolioThemeURL(PORTFOLIO_HOME))});
try{document.documentElement.dataset.t=localStorage.getItem('tema3')==='pastel'?'pastel':''}catch{}
document.querySelector('#login').addEventListener('submit',async e=>{
 e.preventDefault();const button=e.target.querySelector('button[type=submit]'),message=document.querySelector('#message');button.disabled=true;button.querySelector('span').textContent='Entrando…';message.textContent='';
 try{
 const response=await fetch('/api/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(Object.fromEntries(new FormData(e.target)))});
 if(!(response.headers.get('Content-Type')||'').includes('application/json'))throw Error('O servidor de login não está configurado nesta hospedagem.');
 const result=await response.json();if(!response.ok)throw Error(result.error||'Não foi possível entrar.');
 e.target.reset();location.replace(window.portfolioThemeURL('admin.html'));
 }catch(err){message.textContent=location.protocol==='file:'?'Abra pelo servidor do portfólio para usar o login.':err.message}finally{button.disabled=false;button.querySelector('span').textContent='Entrar no painel'}
});

// Cada senha tem seu próprio controle; não envia o formulário.
document.querySelectorAll('[data-password]').forEach(button=>button.addEventListener('click',()=>{
 const input=document.getElementById(button.dataset.password),show=input.type==='password';
 input.type=show?'text':'password';button.setAttribute('aria-pressed',String(show));
 button.setAttribute('aria-label',(show?'Ocultar ':'Mostrar ')+(input.name==='password1'?'primeira':'segunda')+' senha');
}));

// No celular não existe ponteiro: o contorno acompanha o foco real do campo.
// Reutiliza o mesmo desenho orbital, sem interferir no teclado ou no olhinho.
document.querySelectorAll('#login input').forEach(input=>{
 let wrapper=input.closest('.password-field');
 if(!wrapper){wrapper=document.createElement('div');input.before(wrapper);wrapper.append(input);}
 wrapper.classList.add('login-field-orbit');
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 svg.setAttribute('class','touch-field-ring');svg.setAttribute('aria-hidden','true');svg.setAttribute('focusable','false');
 svg.innerHTML='<rect class="embrace-base" x="4" y="4" rx="13"/><rect class="embrace-flow" x="4" y="4" rx="13" pathLength="100"/><rect class="embrace-flow second" x="4" y="4" rx="13" pathLength="100"/>';
 wrapper.append(svg);
 input.addEventListener('focus',()=>wrapper.classList.add('field-active'));
 input.addEventListener('blur',()=>wrapper.classList.remove('field-active'));
 if(document.activeElement===input)wrapper.classList.add('field-active');
});
