import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
test('transporta tema entre origens preservando caminho e fragmento',()=>{
 const script=readFileSync('src/scripts/admin/admin-effects.js','utf8').split('/* Estrelas')[0];
 const context={window:{},URL,location:{href:'https://admin.example/admin.html'},document:{documentElement:{dataset:{t:'pastel'}}}};
 vm.runInNewContext(script,context);
 assert.equal(context.window.portfolioThemeURL('https://site.example/portfolio/#projetos'),'https://site.example/portfolio/?tema=pastel#projetos');
 context.document.documentElement.dataset.t='';
 assert.equal(context.window.portfolioThemeURL('login.html?tema=pastel'),'https://admin.example/login.html?tema=preto');
});
