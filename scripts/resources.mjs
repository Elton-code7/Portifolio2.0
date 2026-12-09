import {readFile} from 'node:fs/promises';

export const sources = {
  "Portfólio ES.html": "src/pages/Home/index.html",
  "projeto.html": "src/pages/Project/index.html",
  "login.html": "src/pages/Login/index.html",
  "admin.html": "src/pages/Admin/index.html",
  "portfolio.css": "src/styles/public/portfolio.css",
  "admin-ui.css": "src/styles/admin/admin-ui.css",
  "projeto.js": "src/scripts/public/project.js",
  "preferences.js": "src/scripts/public/preferences.js",
  "i18n.js": "src/scripts/public/i18n/runtime.js",
  "i18n-en.js": "src/scripts/public/i18n/en.js",
  "admin-patch.js": "src/services/content-patch.js",
  "conteudo.js": "src/data/conteudo.js",
  "image-converter.mjs":"src/scripts/admin/image-converter.mjs",
  "magick.mjs":"src/scripts/admin/vendor/magick/magick.mjs",
  "magick.wasm":"src/scripts/admin/vendor/magick/magick.wasm",
  "admin.js": "src/scripts/admin/admin.js",
  "admin-effects.js": "src/scripts/admin/admin-effects.js",
  "login.js": "src/scripts/admin/login.js",
  "admin-draft.js": "src/scripts/admin/admin-draft.js",
  "main.js": "src/scripts/public/main.js"
};
// Ordenação idêntica à cascata original. Os clientes continuam recebendo um CSS por interface.
const sheets = {
  'portfolio.css': [sources['portfolio.css'], 'src/components/Effects/scroll-blur.css', 'src/components/Archive/gallery.css'],
  'admin-ui.css': [sources['admin-ui.css'], 'src/styles/admin/login.css', 'src/styles/admin/interactions.css'],
};

export async function resource(name) {
  const path = sources[name];
  if (!path) throw new Error('Recurso desconhecido: ' + name);
  if (sheets[name]) {
    const parts = await Promise.all(sheets[name].map(file => readFile(new URL('../'+file, import.meta.url), 'utf8')));
    return parts.join('');
  }
  if(name.endsWith(".wasm"))return readFile(new URL("../"+path,import.meta.url));
  let text = await readFile(new URL('../' + path, import.meta.url), 'utf8');
  if (name.endsWith('.html')) {
    const signature = await readFile(new URL('../src/components/Signature/signature.svg', import.meta.url), 'utf8');
    text = text.replaceAll('<!-- @signature -->', signature);
  }
  if(name==='admin.js')text+=(await readFile(new URL('../src/scripts/admin/certificates.js',import.meta.url),'utf8'));
  if(name==='admin.js')text+=await readFile(new URL('../src/scripts/admin/codes.js',import.meta.url),'utf8');
  if(name==='main.js')text=(await readFile(new URL('../src/components/Archive/certificate-viewer.js',import.meta.url),'utf8'))+'\n'+text;
  if(name==='main.js')text=(await readFile(new URL('../src/components/Archive/preview.js',import.meta.url),'utf8'))+'\n'+text;
  if(name==='main.js')text=(await readFile(new URL('../src/components/Archive/gallery.js',import.meta.url),'utf8'))+'\n'+text;
  if(name==='main.js')text=(await readFile(new URL('../src/components/Archive/glass-folder.js',import.meta.url),'utf8'))+'\n'+text;
  return text;
}
