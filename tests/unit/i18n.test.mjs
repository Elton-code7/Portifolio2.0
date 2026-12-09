import {test} from 'node:test';import assert from 'node:assert/strict';import vm from 'node:vm';import {readFileSync} from 'node:fs';
const code=readFileSync('src/scripts/public/i18n/runtime.js','utf8'),admin=readFileSync('src/scripts/admin/admin.js','utf8');
function setup(language='en'){
 const storage=new Map(),events={};const document={title:'ES',documentElement:{},body:{classList:{contains:()=>true},querySelectorAll:()=>[]},readyState:'loading',querySelector:()=>null,querySelectorAll:()=>[],addEventListener:(k,f)=>events[k]=f};
 const context={URL,location:{href:'https://admin.example/login.html?lang='+language,origin:'https://admin.example'},history:{state:null,replaceState(){}},navigator:{language:'pt-BR'},localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},document,window:{PORTFOLIO_EN:{Salvar:'Save'}},addEventListener(){}};
 context.NodeFilter={SHOW_TEXT:4};context.Event=class{constructor(type){this.type=type}};context.dispatchEvent=()=>{};
 const api=vm.runInNewContext(code+';PortfolioI18n',context);return {api,document,storage};
}
test('troca EN/PT na interface sem navegar e restaura o texto original',()=>{
 const {api,document}=setup();const node={nodeValue:'Salvar',parentElement:{closest:()=>false}};
 document.createTreeWalker=()=>{let done=false;return {nextNode(){if(done)return null;done=true;return node}}};
 api.translate(document.body);assert.equal(node.nodeValue,'Save');api.changeLanguage('pt');assert.equal(node.nodeValue,'Salvar');api.changeLanguage('en');assert.equal(node.nodeValue,'Save');
 node.nodeValue='Salvar';api.translate(document.body);assert.equal(node.nodeValue,'Save');
});
test('idioma explícito persiste e acompanha URL sem perder fragmento',()=>{const {api,storage,document}=setup();assert.equal(api.lang,'en');assert.equal(document.documentElement.lang,'en');assert.equal(storage.get('portfolio-lang'),'en');assert.equal(api.url('https://site.example/#projetos'),'https://site.example/?lang=en#projetos');assert.equal(api.text('Salvar'),'Save');assert.equal(setup('pt').api.text('Salvar'),'Salvar');});
test('tradução manual, fallback e aviso de revisão sem alterar mídia',()=>{
 const {api}=setup(),item={title:'Título',description:'Português',image:'assets/a.png',_en:{title:'Title',description:'',image:'unsafe.png'},_source:{title:'Título'}};
 assert.equal(api.stale(item,'title'),false);item.title='Novo título';assert.equal(api.stale(item,'title'),true);
 api.apply(item);assert.equal(item.title,'Title');assert.equal(item.description,'Português');assert.equal(item.image,'assets/a.png');
});
test('normalização e salvamento preservam inglês; conflito real continua bloqueado',()=>{
 const clone=o=>JSON.parse(JSON.stringify(o));const normalize=vm.runInNewContext(admin.slice(admin.indexOf('function normalizeDraft'),admin.indexOf('const hasCode'))+';normalizeDraft',{clone});
 const patch=vm.runInNewContext(readFileSync('src/services/content-patch.js','utf8')+';ContentPatch');
 const source="const ABOUT={lead:'Olá',paragraphs:[]};const EDUCATION=[];const TOOLS=[];const PROJECTS=[];";
 const before=normalize({about:{lead:'Olá',paragraphs:[]},education:[],tools:[],projects:[]});const after=clone(before);after.about._en={lead:'Hello'};after.about._source={lead:'Olá'};
 const saved=patch.patch(source,before,normalize(after),['about']),parsed=patch.parse(saved);
 assert.equal(parsed.ABOUT.value._en.lead,'Hello');assert.equal(parsed.ABOUT.value.lead,'Olá');
 const edited=normalize(after);edited.about.lead='Novo texto';assert.equal(setup().api.stale(edited.about,'lead'),true);
 assert.throws(()=>patch.patch(saved.replace("lead:'Olá'","lead:'Concorrente'"),after,edited,['about']),/Conflito/);
});
