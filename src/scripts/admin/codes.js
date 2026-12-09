// Reutiliza os campos bilíngues, ordenação, rascunhos e salvamento por coleção.
function codeEditor(){
 const rows=D.codes.map((item,i)=>{
  const prefix='codes.'+i+'.';
  return `<div class="card"><div class="row"><b>${esc(item.title)}</b><div>${mv('codes',i)}</div></div>
  <div class="grid">${F('Título',prefix+'title')}${F('Descrição',prefix+'description',{rows:3})}
  ${F('Linguagem',prefix+'language')}${F('Tecnologias',prefix+'technologies',{kind:'csv'})}
  ${F('GitHub',prefix+'github',{link:1})}${flag('Publicado',prefix+'published',item.published)}
  <label class="f">Miniatura opcional<input type="file" data-a="codefile" data-key="image" data-i="${i}" accept="image/*"><small>${esc(item.image)}</small></label></div></div>`;
 });
 return `<div class="panel"><div class="row"><h2>Códigos avulsos</h2><button class="btn pri" data-a="add" data-l="codes">+ Adicionar</button></div>${rows.join('')}${saveBar('codes')}</div>`;
}
