# Português e inglês

O botão PT/EN muda o idioma da interface. A escolha fica no navegador e acompanha a passagem entre o portfólio e a Cloudflare. Na primeira visita, um navegador em inglês recebe EN; os demais recebem PT. Não há API nem tradução automática.

## Editar conteúdo no painel

As abas **Português** e **English**, acima dos campos, escolhem qual versão você está editando. Elas não mudam o idioma dos menus do painel.

1. Edite a versão em Português.
2. Abra English e escreva a tradução dos títulos, descrições, blocos, apresentação ou formação.
3. Use **Salvar alterações** na seção correspondente e confirme. As duas versões são salvas no mesmo commit.

Imagens, links, tecnologias, nomes de ferramentas e IDs são compartilhados. Um campo inglês vazio usa o português no site. As traduções iniciais do conteúdo atual foram preenchidas manualmente.

Se o português mudar depois da tradução, aparece **Tradução em inglês precisa de revisão**. Revise o inglês ou use **Marcar inglês como revisado** se a tradução continuar adequada. A versão anterior continua visível até você salvar a nova tradução; ela não é apagada automaticamente.

## Código

`src/data/conteudo.js` mantém os textos portugueses nos campos existentes. `_en` guarda as versões inglesas e `_source` guarda o texto português usado na última revisão. Esses dados acompanham o item ao reordenar ou duplicar. Não apague `_source` para ocultar um aviso.

`src/scripts/public/i18n/en.js` contém as traduções manuais da interface. Ao criar uma nova frase fixa no HTML/JS, inclua sua tradução nesse dicionário. `src/scripts/public/i18n/runtime.js` faz a seleção do idioma, fallback e troca de preferência entre domínios.

O fluxo GitHub Actions gera o site público a partir do conteúdo atual. Para atualizar login e painel, execute `git pull --ff-only` e `npm run deploy:admin` na cópia conectada ao GitHub. Senhas e tokens não mudam.
