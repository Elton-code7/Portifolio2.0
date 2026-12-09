# AGENTS.md — PORTIFOLIO2.0

## SOBRE O PROJETO

Este projeto utiliza HTML5, CSS3, JavaScript puro, Node.js, Cloudflare Workers e GitHub Pages.

Não introduza frameworks ou ferramentas novas sem autorização. Preserve a arquitetura e as tecnologias atuais.

## ORGANIZAÇÃO

- src/components: componentes reutilizáveis.
- src/pages: páginas do projeto.
- src/scripts: lógica JavaScript.
- src/styles: estilos CSS.
- src/data: dados do portfólio.
- src/services: comunicação com APIs e serviços.
- src/utils: funções auxiliares.
- assets: imagens e recursos estáticos.
- cloudflare: backend e funcionalidades do Worker.
- scripts: ferramentas de build e publicação.
- tests: testes automatizados.

## REGRAS DE DESENVOLVIMENTO

Antes de modificar qualquer arquivo:
1. Analise sua responsabilidade.
2. Identifique dependências e arquivos relacionados.
3. Verifique os AGENTS.md aplicáveis.
4. Identifique possíveis impactos em outras páginas.
5. Planeje a alteração.

Não modifique arquivos sem relação com a solicitação. Não faça refatorações desnecessárias. Não substitua arquivos inteiros para pequenas correções.

## PRESERVAÇÃO VISUAL

Preserve o design atual, exceto quando uma mudança visual for solicitada.

Preserve tipografia, cores, espaçamentos, bordas, sombras, animações, responsividade, temas e efeitos de blur.

Evite alterações globais de CSS. Prefira estilos isolados por componente.

Antes de modificar backdrop-filter, filter, transform, opacity, position, overflow ou z-index, verifique os possíveis impactos nos elementos relacionados, incluindo stacking contexts e especificidade.

## INTEGRAÇÃO ENTRE SITE E ADMIN

O site público e o painel administrativo possuem responsabilidades diferentes, mas podem compartilhar informações.

Ao modificar dados:
1. Verifique src/data/conteudo.js.
2. Verifique os formulários administrativos.
3. Verifique os serviços de comunicação.
4. Verifique as validações.
5. Verifique a persistência.
6. Verifique a renderização pública.

Não considere uma funcionalidade concluída se as partes necessárias não estiverem sincronizadas.

## BACKEND E SEGURANÇA

Preserve autenticação, sessões, TOTP, integração com GitHub, upload de imagens e validações de segurança.

Nunca exponha credenciais. Nunca adicione secrets ao Git. Não desative mecanismos de proteção para facilitar testes.

## BUILD E PUBLICAÇÃO

Os diretórios docs/ e cloudflare/public/ são artefatos gerados quando assim definido pelo build.

Não edite manualmente arquivos gerados. Modifique os arquivos originais e atualize o processo de build quando necessário.

Analise scripts/build.mjs e as configurações de publicação antes de qualquer alteração.

Não publique sem autorização explícita.

## TESTES

Execute os testes existentes e os testes relevantes após cada alteração. Verifique o build, as páginas afetadas, o Admin e a persistência dos dados.

## REGRA PRINCIPAL

Toda alteração deve ser localizada, justificada e testada. Preservar funcionalidades existentes é tão importante quanto implementar novas funcionalidades.
