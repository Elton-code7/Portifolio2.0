import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync('src/scripts/public/project.js','utf8');
const code=source.slice(source.indexOf('function returnToPortfolio'),source.indexOf("document.querySelectorAll('[data-back]')"));
test('retorno preserva histórico; acesso direto substitui; clique modificado é nativo',()=>{
 for(const [ref,length,modified,expected] of [['https://example.com/site/',2,false,'back'],['https://external.example/',2,false,'replace'],['',1,false,'replace'],['https://example.com/site/',2,true,'native']]){
  let action='native',prevented=false;
  const context={URL,PORTFOLIO_HOME:'Portfólio ES.html',document:{referrer:ref},history:{length,back(){action='back'}},location:{href:'https://example.com/site/projeto.html?id=a',replace(){action='replace'}}};
  const fn=vm.runInNewContext(code+';returnToPortfolio',context);
  fn({button:0,ctrlKey:modified,preventDefault(){prevented=true}},'./#projetos',true);
  assert.equal(action,expected);assert.equal(prevented,!modified);
 }
});
