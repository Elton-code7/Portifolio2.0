import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {ContentPatch} from '../../cloudflare/patch.mjs';

const admin=readFileSync('src/scripts/admin/admin.js','utf8');
const normalize=vm.runInNewContext(admin.slice(admin.indexOf('function normalizeDraft'),admin.indexOf('const hasCode'))+';normalizeDraft');
test('tecnologias antigas, ícone opcional e remoção preservam os demais dados',()=>{
 const source='const PROJECTS=[{id:"demo",title:"Demo",technologies:["C","CSS"]}];';
 const before=normalize({about:{},education:[],tools:[],projects:ContentPatch.parse(source).PROJECTS.value});
 const withIcon=structuredClone(before);
 withIcon.projects[0].technologies[1]={name:'CSS',icon:'assets/projects/css-icon.svg'};
 const saved=ContentPatch.patch(source,before,withIcon,['projects']);
 const restored=normalize({...before,projects:ContentPatch.parse(saved).PROJECTS.value});
 assert.equal(JSON.stringify(restored.projects),JSON.stringify(withIcon.projects));
 for(const technologies of [['C','CSS'],[]]){
  const after=structuredClone(restored);after.projects[0].technologies=technologies;
  const data=ContentPatch.parse(ContentPatch.patch(saved,restored,after,['projects'])).PROJECTS.value;
  assert.deepEqual(data[0].technologies,technologies);assert.equal(data[0].title,'Demo');
 }
});
