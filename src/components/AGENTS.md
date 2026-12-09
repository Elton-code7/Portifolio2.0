# AGENTS.md — COMPONENTES VISUAIS

## OBJETIVO

Esta pasta contém componentes reutilizáveis da interface do portfólio. Cada componente deve ter uma responsabilidade clara e ser fácil de manter.

## ORGANIZAÇÃO

Quando fizer sentido, organize cada componente em sua própria pasta, mantendo HTML, CSS e JavaScript relacionados próximos.

Exemplo:

Navbar/
  navbar.html
  navbar.css
  navbar.js

Cards/
  cards.html
  cards.css
  cards.js

Modals/
  modals.html
  modals.css
  modals.js

Não crie arquivos vazios ou componentes artificiais. Não introduza frameworks ou sistemas de componentes sem autorização.

## ISOLAMENTO DE ESTILOS

- Evite seletores genéricos.
- Não altere estilos globais sem necessidade.
- Evite conflitos de especificidade.
- Preserve os estilos dos outros componentes.
- Utilize nomes de classes específicos.
- Evite dependências desnecessárias.

## EFEITOS VISUAIS

Tenha cuidado com backdrop-filter, filter, blur, opacity, transform, box-shadow, z-index, overflow, transition e animation.

Não aplique efeitos em elementos pais sem analisar os elementos internos. Não modifique o blur de outros componentes. Preserve transparências, sombras e animações.

Verifique stacking contexts e possíveis conflitos entre elementos.

## RESPONSIVIDADE

Verifique desktop, tablet e dispositivos móveis. Não modifique breakpoints globais sem necessidade.

## TESTES

Após qualquer alteração:
1. Verifique o componente.
2. Verifique sua integração com a página.
3. Verifique seus estilos.
4. Verifique a responsividade.
5. Verifique regressões em outros componentes.

## REGRA PRINCIPAL

Modificar um componente não deve provocar mudanças inesperadas em outros componentes.
