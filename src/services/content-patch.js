// Leitor restrito de dados JavaScript. Nunca executa o código vindo do GitHub.
// Mantém posições dos valores para trocar apenas os campos editados.
const ContentPatch=(()=>{
 const canonical=v=>{
 if(Array.isArray(v))return v.map(canonical);
 // O formulário preenche listas opcionais ausentes com []; isso não é uma edição.
 if(v&&typeof v==='object')return Object.fromEntries(Object.keys(v).sort().filter(k=>v[k]!==undefined&&!(k==='monochrome'&&v[k]===false)&&!(['details','technologies'].includes(k)&&Array.isArray(v[k])&&v[k].length===0)&&!(['logo','note','image','imageAlt','site','github'].includes(k)&&v[k]==='')).map(k=>[k,canonical(v[k])]));
 return v;
 };
 const equal=(a,b)=>JSON.stringify(canonical(a))===JSON.stringify(canonical(b));
 const fieldEqual=(key,a,b)=>equal({[key]:a},{[key]:b});
 function parse(source){
  let i=0;
  function skip(){while(i<source.length){if(/\s/.test(source[i])){i++;continue}if(source.slice(i,i+2)==='//'){i=source.indexOf('\n',i);if(i<0)i=source.length;continue}if(source.slice(i,i+2)==='/*'){const end=source.indexOf('*/',i+2);if(end<0)throw Error('Comentário incompleto');i=end+2;continue}break}}
  function string(){const quote=source[i++];let out='';while(i<source.length){let c=source[i++];if(c===quote)return out;if(c==='\\'){c=source[i++];if(c==='u'||c==='x'){const n=c==='u'?4:2,h=source.slice(i,i+n);if(!new RegExp('^[0-9a-f]{'+n+'}$','i').test(h))throw Error('Escape inválido');out+=String.fromCharCode(parseInt(h,16));i+=n}else{out+=({n:'\n',r:'\r',t:'\t',b:'\b',f:'\f',v:'\v','0':'\0'}[c]??c)}}else out+=c}throw Error('Texto incompleto')}
  function value(){skip();const start=i,c=source[i];let v,children=new Map();if(c==='"'||c==="'")v=string();else if(c==='{'||c==='['){const array=c==='[';v=array?[]:Object.create(null);i++;skip();while(source[i]!== (array?']':'}')){let key;if(array)key=v.length;else{skip();if(source[i]==='"'||source[i]==="'")key=string();else{const m=/^[A-Za-z_$][\w$]*/.exec(source.slice(i));if(!m)throw Error('Chave não suportada');key=m[0];i+=key.length}skip();if(source[i++]!==':')throw Error('Objeto inválido');if(children.has(key))throw Error('Chave duplicada')}
 const node=value();v[key]=node.value;children.set(key,node);skip();if(source[i]===','){i++;skip()}else if(source[i]!== (array?']':'}'))throw Error('Separador inválido')}
 i++;
 }else{const m=/^(?:true|false|null|-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?)/.exec(source.slice(i));if(!m)throw Error('Use apenas dados literais em conteudo.js (sem funções ou expressões).');i+=m[0].length;v=JSON.parse(m[0])}return {start,end:i,value:v,children}}
  const result={};skip();while(i<source.length){const m=/^const\s+([A-Z_]+)\s*=\s*/.exec(source.slice(i));if(!m)throw Error('Formato de conteudo.js não suportado; nenhum conteúdo foi enviado.');i+=m[0].length;if(result[m[1]])throw Error('Constante duplicada');result[m[1]]=value();skip();if(source[i]===';')i++;skip()}return result;
 }
 function patch(source,before,after,sections){const nodes=parse(source),edits=[];
 function walk(node,b,a,path){if(equal(b,a))return;if(!node)throw Error('Campo ausente no GitHub: '+path);
 const object=x=>x&&typeof x==='object'&&!Array.isArray(x);
 if(object(b)&&object(a)&&object(node.value)){
 for(const key of new Set([...Object.keys(b),...Object.keys(a)])){
 if(fieldEqual(key,b[key],a[key]))continue;
 if(!node.children.has(key)){
 if(!fieldEqual(key,b[key],undefined))throw Error('Conflito em '+path+'.'+key);
 const end=node.end-1,hasKeys=node.children.size>0,tail=source.slice([...node.children.values()].at(-1)?.end??node.start+1,end).replace(/\/\/[^\n]*|\/\*[\s\S]*?\*\//g,'').trim();
 const existing=edits.find(e=>e.start===end&&e.end===end);
 const field=JSON.stringify(key)+': '+JSON.stringify(a[key]);
 if(existing)existing.text+=field+',\n';
 else edits.push({start:end,end,text:(hasKeys&&!tail.includes(',')?',':'')+'\n'+field+',\n'});
 }else walk(node.children.get(key),b[key],a[key],path+'.'+key);
 }return}
 // Acrescentar projetos independentes preserva até campos desconhecidos e edições de outra sessão.
 if(path==='PROJECTS'&&Array.isArray(b)&&Array.isArray(a)&&Array.isArray(node.value)&&a.length>b.length&&b.every((p,i)=>p.id&&p.id===a[i]?.id)){
 const remote=new Map(node.value.map((p,i)=>[p.id,node.children.get(i)]));
 if(remote.size!==node.value.length)throw Error('Conflito em PROJECTS: existem IDs repetidos no conteúdo atual.');
 b.forEach((project,i)=>{
 if(equal(project,a[i]))return;
 const current=remote.get(project.id);
 if(!current)throw Error('Conflito em PROJECTS: o projeto editado foi excluído.');
 walk(current,project,a[i],path+'['+project.id+']');
 });
 const extra=a.slice(b.length),pending=[],ids=new Set(b.map(p=>p.id));
 for(const project of extra){
 if(!project.id||ids.has(project.id))throw Error('ID de projeto inválido ou repetido.');
 ids.add(project.id);const existing=remote.get(project.id)?.value;
 if(existing&&!equal(existing,project))throw Error('Conflito em PROJECTS: o ID '+project.id+' já existe. Escolha outro ID.');
 if(!existing)pending.push(JSON.stringify(project,null,2));
 }
 if(pending.length){const last=[...node.children.values()].at(-1),at=last?.end??node.start+1;
 edits.push({start:at,end:at,text:(last?',':'')+'\n'+pending.join(',\n')});}
 return;
 }
 if(Array.isArray(b)&&Array.isArray(a)&&Array.isArray(node.value)&&b.length===a.length&&b.length===node.value.length){
 // Sem IDs únicos, a posição não identifica um item. Reordenar ferramentas deve
 // trocar a lista após verificar sua versão, nunca mesclar objetos diferentes.
 const ids=x=>x.map(v=>v?.id);const keys=ids(b);
 if(keys.every(k=>typeof k==='string'&&k.length>0)&&new Set(keys).size===keys.length&&equal(keys,ids(a))&&equal(keys,ids(node.value))){a.forEach((v,k)=>walk(node.children.get(k),b[k],v,path+'['+k+']'));return}}
 if(equal(node.value,a))return;
 if(!equal(node.value,b))throw Error('Conflito em '+path+'. Recarregue os dados atuais antes de publicar.');
 if(a===undefined)throw Error('Remoção de campo não suportada: '+path);
 edits.push({start:node.start,end:node.end,text:JSON.stringify(a,null,2)});
 }
 const names={languages:'LANGUAGES',about:'ABOUT',education:'EDUCATION',tools:'TOOLS',projects:'PROJECTS',certificates:'CERTIFICATES',codes:'CODES'};
 // Remove por identidade. Outro item pode ter sido adicionado ou editado desde a abertura do painel.
 if(sections.includes('projects')){
 const previous=before.projects,next=after.projects,current=nodes.PROJECTS;
 const retained=new Set(next.map(p=>p.id));
 const removed=new Map(previous.filter(p=>!retained.has(p.id)).map(p=>[p.id,p]));
 if(removed.size){
 const survivors=[];
 for(const item of current.children.values()){
 const old=removed.get(item.value.id);
 if(!old){survivors.push(source.slice(item.start,item.end));continue}
 if(!equal(old,item.value))throw Error('Conflito em PROJECTS: o projeto '+item.value.id+' mudou desde a última leitura.');
 }
 const remainingSource=source.slice(0,current.start+1)+survivors.join(',\n')+source.slice(current.end-1);
 return patch(remainingSource,{...before,projects:previous.filter(p=>!removed.has(p.id))},after,sections);
 }
 }
 for(const key of sections)walk(nodes[names[key]],before[key],after[key],names[key]);
 edits.sort((a,b)=>b.start-a.start);for(const e of edits)source=source.slice(0,e.start)+e.text+source.slice(e.end);
 parse(source);return source;
 }
 return {parse,patch};
})();


