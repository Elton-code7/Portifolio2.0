# Projetos, códigos avulsos e certificados no Portifolio2.0

## Como usar o Admin

1. Entre no painel e abra **Projetos**. Selecione um projeto ou clique em **+ Novo**. Preencha título, descrição, capa e tecnologias. **Categoria** é livre e opcional. O filtro usa os valores preenchidos nos projetos publicados. Use a mesma grafia para agrupar projetos.
2. Marque **Publicado** para exibir o projeto na pasta e na página individual. Projetos anteriores à mudança continuam visíveis por padrão. **Destaque** adiciona uma indicação no cartão. As setas do editor determinam a ordem.
3. Em **Códigos avulsos**, clique em **+ Adicionar**. Informe o nome, a descrição, a linguagem e as tecnologias separadas por vírgulas. Cole a URL HTTPS do repositório ou arquivo no GitHub. A miniatura é opcional. Use as setas para ordenar, marque **Publicado** e confirme o salvamento.
4. Em **Certificados**, clique em **+ Adicionar**. Preencha título, instituição, data e descrição. Escolha uma imagem, um PDF ou ambos. A imagem funciona como capa e o PDF fica disponível na prévia e pelo leitor com marca d’água. O endereço de validação é opcional. Marque **Publicado** quando estiver pronto.
5. Para alterar o conteúdo em inglês, use o seletor de idioma de edição do painel. Mídia, data, links, ordem e visibilidade são compartilhados entre os idiomas.
6. Clique em **Salvar alterações** na seção e confirme. **Guardar rascunho** conserva a edição no navegador. Para retirar um item da galeria, desmarque **Publicado** e salve. Para remover o registro, use **Excluir**, confirme e salve a seção.

A visibilidade controla a apresentação. Em GitHub Pages, os arquivos de conteúdo e os anexos já publicados continuam publicamente acessíveis. A exclusão de um registro preserva anexos que possam estar em uso em outros registros.

## Experiência pública

A seção 03, **Trabalhos**, contém **Projetos** e **Códigos avulsos**. A seção 04, **Certificações**, contém **Certificados**. Cada pasta começa fechada e conserva seu próprio grupo e seus filtros enquanto o visitante permanece na página.

Passe o mouse sobre a pasta de vidro para inclinar sua superfície, deslocar o reflexo e levantar as folhas. O leque mostra até quatro itens publicados. Clique ou toque na pasta ou em uma folha para abrir a coleção completa. A galeria permite filtrar e pesquisar coleções maiores, escolher grupos de 24 itens e voltar a mostrar todos. Use o X, Esc ou um clique no fundo para fechar.

Selecione um projeto para ver suas informações e links. Um clique na imagem amplia a captura. Os códigos abrem no GitHub e os certificados usam o leitor com marca d’água. Os dois temas utilizam os contornos, os gradientes, as sombras e a perspectiva do HTML de referência. O fundo estrelado e o controle de tema são compartilhados com o restante do site.

## Arquivos e integração

| Área | Arquivos |
| --- | --- |
| Novos componentes | src/components/Archive/glass-folder.js, src/components/Archive/gallery.js, src/components/Archive/gallery.css, src/components/Archive/preview.js, src/components/Archive/certificate-viewer.js, src/scripts/admin/certificates.js, src/scripts/admin/codes.js |
| Site e traduções | src/pages/Home/index.html, src/scripts/public/main.js, src/scripts/public/project.js, src/scripts/public/i18n/runtime.js, src/scripts/public/i18n/en.js |
| Dados e painel | src/data/conteudo.js, src/scripts/admin/admin.js, src/services/content-patch.js |
| Persistência e empacotamento | server.mjs, cloudflare/worker.mjs, scripts/resources.mjs |
| Testes e referências atualizadas | tests/integration/save.test.mjs, tests/e2e/site.spec.mjs, capturas admin-linux.png e blur-projeto-linux.png |
| Distribuição pública regenerada | docs/index.html, docs/Portfólio ES.html, docs/main.js, docs/portfolio.css, docs/projeto.js, docs/conteudo.js, docs/i18n.js, docs/i18n-en.js |
| Guia novo | GALERIAS.md |

O servidor local grava os anexos em assets/certificates e assets/codes e os metadados em src/data/conteudo.js. Na versão Worker, o salvamento utiliza o fluxo Git existente para gravar anexos, dados e cópias públicas no mesmo commit. O limite individual do editor é 15 MB e o limite total da requisição continua se aplicando. A autenticação permanece a cargo do backend.

## Verificação local

- Build aprovado e 25 testes de unidade e integração aprovados. O teste do Worker usa a API GitHub simulada, confere os caminhos gravados e recusa conteúdo sem a assinatura esperada de PDF.
- Os testes de navegador cobrem cadastro, edição, publicação, ocultação, exclusão, upload, reordenação, acesso após novo login, navegação por teclado e gesto, movimento reduzido e posição do blur.
- As larguras verificadas foram 1920, 1440, 1366, 1024, 768, 430, 390, 375 e 360 px. Os testes de certificados usam 0, 1, 2, 3, 5 e 10 registros em três larguras e selecionam cada folha do grupo pela área visível.
- Foram comparadas capturas da pasta de projeto do HTML fornecido e da versão integrada. Também foi inspecionado um grupo de três certificados entre dez cadastrados em uma simulação no tema claro.
- As novas coleções começam vazias. Os registros dos testes são descartáveis. A validação móvel utiliza Chromium emulado. A publicação e os testes em hardware físico, Firefox e Safari ficam pendentes.

O leitor de PDFs usa PDF.js 6.5.438, distribuído localmente em assets/vendor/pdfjs com suas licenças e carregado ao abrir um PDF. Use o servidor local ou o endereço publicado para visualizar os arquivos. Uma página renderizada no navegador pode ser capturada.
