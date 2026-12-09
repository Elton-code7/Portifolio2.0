// Executado antes do CSS: evita pintar o tema errado na primeira renderização.
(()=>{
 const query=new URL(location.href).searchParams;
 let theme=query.get('tema'),lang=query.get('lang');
 try{if(!['pastel','preto'].includes(theme))theme=localStorage.getItem('tema3');if(!['pt','en'].includes(lang))lang=localStorage.getItem('portfolio-lang')}catch{}
 document.documentElement.dataset.t=theme==='pastel'?'pastel':'';
 document.documentElement.lang=lang==='en'?'en':'pt-BR';
 document.documentElement.style.colorScheme=theme==='pastel'?'light':'dark';
})();
