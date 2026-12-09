import {test} from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import vm from 'node:vm';
const draft=vm.runInNewContext(readFileSync('src/scripts/admin/admin-draft.js','utf8')+';AdminDraft');
const copy=x=>JSON.parse(JSON.stringify(x));
test('rascunho antigo recebe inglês de projetos e formação sem perder edição ou novo projeto',()=>{
 const base={projects:[{id:'item-a',description:'PT',details:[{heading:'Como',text:'Texto'}]}],education:[{institution:'Instituição de teste',course:'Curso'}]};
 const local=copy(base);local.projects[0].description='Minha edição';local.projects.push({id:'novo',description:'Novo'});
 const remote=copy(base);remote.projects[0]._en={description:'EN'};remote.projects[0]._source={description:'PT'};remote.projects[0].details[0]._en={text:'Text'};remote.education[0]._en={course:'Course'};
 const result=draft.merge(base,local,remote);
 assert.equal(result.data.projects.length,2);assert.equal(result.data.projects[0].description,'Minha edição');assert.equal(result.data.projects[0]._en.description,'EN');assert.equal(result.baseline.projects[0]._en.description,'EN');assert.equal(result.data.projects[0].details[0]._en.text,'Text');assert.equal(result.data.education[0]._en.course,'Course');
});
test('edição inglesa local não é apagada e conflito mantém baseline antiga',()=>{
 const base={projects:[{id:'a',description:'PT',_en:{description:'EN'}}]},local=copy(base),remote=copy(base);
 local.projects[0]._en.description='Local';remote.projects[0]._en.description='Remoto';
 const result=draft.merge(base,local,remote);assert.equal(result.data.projects[0]._en.description,'Local');assert.equal(result.baseline.projects[0]._en.description,'EN');
});
test('tema é aplicado antes do CSS e respeita link mesmo com storage indisponível',()=>{
 for(const file of ['src/pages/Login/index.html', 'src/pages/Admin/index.html']){const html=readFileSync(file,'utf8');assert(html.indexOf('preferences.js')<html.indexOf('rel="stylesheet"'));assert(html.includes('class="header-controls"'));}
 const document={documentElement:{dataset:{},style:{}}};vm.runInNewContext(readFileSync('src/scripts/public/preferences.js','utf8'),{document,URL,location:{href:'https://admin.example/login.html?tema=pastel'},localStorage:{getItem(){throw Error('blocked')}}});assert.equal(document.documentElement.dataset.t,'pastel');assert.equal(document.documentElement.style.colorScheme,'light');
});
test('aviso nativo só ocorre se há dados realmente sem persistência',()=>{
 const source=readFileSync('src/scripts/admin/admin.js','utf8'),start=source.indexOf("addEventListener('beforeunload'"),end=source.indexOf('\n',start);let handler;
 const context={safeNavigation:false,draftPersistenceFailed:false,memoryOnlyAssets:new Set(),addEventListener:(_,f)=>handler=f};vm.runInNewContext(source.slice(start,end),context);
 let warned=false;const e={preventDefault(){warned=true}};handler(e);assert.equal(warned,false);context.memoryOnlyAssets.add('pending');handler(e);assert.equal(warned,true);warned=false;context.safeNavigation=true;handler(e);assert.equal(warned,false);
});
test('prévia inglesa lê cópia traduzida e preserva dados portugueses',()=>{
 const source=readFileSync('src/scripts/admin/admin.js','utf8'),start=source.indexOf('function preview()'),end=source.indexOf('// ===== exportação',start);const el={innerHTML:''};
 const data={projects:[{title:'PT',description:'Descrição',_en:{title:'EN',description:'Description'}}]};
 vm.runInNewContext(source.slice(start,end)+';preview()', {D:data,sel:0,editLanguage:'en',clone:copy,$:()=>el,PortfolioI18n:{apply(p){Object.assign(p,p._en)}},blobs:{},esc:x=>x});
 assert(el.innerHTML.includes('Description'));assert(!el.innerHTML.includes('Descrição'));assert.equal(data.projects[0].description,'Descrição');
});
