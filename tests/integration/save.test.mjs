import {test} from 'node:test';import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';import {AdminState} from '../../cloudflare/worker.mjs';import {ContentPatch} from '../../cloudflare/patch.mjs';
test('save gera um commit com raiz/docs, preserva outros campos e recusa conflito',async()=>{
 const source=await readFile('src/data/conteudo.js','utf8'),parsed=ContentPatch.parse(source),before={about:parsed.ABOUT.value,education:parsed.EDUCATION.value,tools:parsed.TOOLS.value,projects:parsed.PROJECTS.value},after=structuredClone(before);after.about.lead='Novo texto de teste';
 const env={ADMIN_USER:'test',ADMIN_PASSWORD_1:'unique-test-password-1',ADMIN_PASSWORD_2:'unique-test-password-2',TOTP_SECRET:'GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ',GITHUB_TOKEN:'fixture-only',GITHUB_BRANCH:'main'};
 const state=new AdminState({},env);state.session=async()=>true;state.source=async()=>source;const calls=[];
 state.gh=async(path,method,data)=>{calls.push({path,method,data});if(path==='git/ref/heads/main')return {object:{sha:'old'}};if(path==='git/commits/old')return {tree:{sha:'tree'}};return {sha:'new'}};
 const request=()=>new Request('https://admin.example/api/content',{method:'POST',headers:{Origin:'https://admin.example','Content-Type':'application/json'},body:JSON.stringify({before,after,sections:['about'],assets:[]})});
 assert.equal((await state.fetch(request())).status,200);const entries=calls.find(c=>c.path==='git/trees').data.tree;assert.deepEqual(entries.map(e=>e.path),['src/data/conteudo.js','docs/conteudo.js']);assert.equal(entries[0].content,entries[1].content);assert(entries[0].content.includes('Novo texto de teste'));assert.deepEqual(ContentPatch.parse(entries[0].content).PROJECTS.value,before.projects);assert.equal(calls.at(-1).data.force,false);
 state.source=async()=>ContentPatch.patch(source,before,{...after,about:{...after.about,lead:'Texto concorrente'}},['about']);calls.length=0;assert.equal((await state.fetch(request())).status,409);assert(!calls.some(c=>c.method==='POST'));
});

test('certificado no Worker grava documento, imagem e dados juntos e rejeita PDF inválido',async()=>{
 const source=await readFile('src/data/conteudo.js','utf8');
 const state=new AdminState({}, {GITHUB_BRANCH:'main',ADMIN_USER:'test',ADMIN_PASSWORD_1:'unique-test-password-1',ADMIN_PASSWORD_2:'unique-test-password-2',TOTP_SECRET:'GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ',GITHUB_TOKEN:'fixture'});
 state.session=async()=>true;state.source=async()=>source;
 const calls=[];
 state.gh=async(path,method,data)=>{
  calls.push({path,method,data});
  if(path==='git/ref/heads/main')return {object:{sha:'old'}};
  if(path==='git/commits/old')return {tree:{sha:'base'}};
  return {sha:'new'};
 };
 const certificate={id:'example',title:'Curso',document:'assets/certificates/teste.pdf',image:'assets/certificates/capa.jpg',published:true};
 const assets=[{path:certificate.document,content:'JVBERi0xLjQK'},{path:certificate.image,content:'/9j/'}];
 function save(){return state.fetch(new Request('https://admin.example/api/content',{method:'POST',headers:{Origin:'https://admin.example','Content-Type':'application/json'},body:JSON.stringify({sections:['certificates'],before:{certificates:ContentPatch.parse(source).CERTIFICATES.value},after:{certificates:[certificate]},assets})}))}
 assert.equal((await save()).status,200);
 const tree=calls.find(c=>c.path==='git/trees').data.tree;
 for(const asset of assets)for(const prefix of ['','docs/'])assert(tree.some(e=>e.path===prefix+asset.path));
 assert.deepEqual(structuredClone(ContentPatch.parse(tree.at(-1).content).CERTIFICATES.value),[certificate]);
 const code={id:'code-fixture',title:'Exemplo',published:false,image:'assets/codes/thumb.jpg'};
 calls.length=0;
 const codeRequest=new Request('https://admin.example/api/content',{method:'POST',headers:{Origin:'https://admin.example','Content-Type':'application/json'},body:JSON.stringify({sections:['codes'],before:{codes:ContentPatch.parse(source).CODES.value},after:{codes:[code]},assets:[{path:code.image,content:'/9j/'}]})});
 assert.equal((await state.fetch(codeRequest)).status,200);
 const codeTree=calls.find(c=>c.path==='git/trees').data.tree;
 assert(codeTree.some(e=>e.path==='docs/'+code.image));
 assert.deepEqual(structuredClone(ContentPatch.parse(codeTree.at(-1).content).CODES.value),[code]);
 assets[0].content='AA==';calls.length=0;
 assert.equal((await save()).status,409);assert(!calls.some(c=>c.method==='POST'));
});
