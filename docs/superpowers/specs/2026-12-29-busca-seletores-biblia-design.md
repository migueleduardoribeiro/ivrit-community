# Busca textual nos seletores de Livro, Capítulo e Versículo

Data: 2026-12-29
Escopo: página "Bíblia de Strong" (`#biblia/...`) em `web/`.

## Objetivo

Os seletores de Livro, Capítulo e Versículo passam a aceitar digitação para filtrar a lista. A busca ignora acentos e maiúsculas e casa pelo início do texto.

## Situação atual

- Marcação em `web/index.html` (linhas 53–55): três `<select>` nativos com ids `bookPick`, `chapterPick` e `versePick`.
- `web/study.js` lê e escreve `book.value`, `chap.value` e `verse.value`, ouve `onchange` e recria as opções em `numbers()` ao trocar de livro ou capítulo.
- `bible/study.html` contém a mesma marcação e não é servido pela página principal.

## Decisões

1. **O `<select>` continua sendo a fonte da verdade.** Um módulo novo `web/combobox.js` monta, sobre cada select, um campo de texto com lista filtrável. Escolher um item define `select.value` e dispara `change`. Assim `study.js` quase não muda.
2. **Normalização.** Texto digitado e rótulo são comparados após `normalize('NFD')`, remoção de marcas diacríticas (`\p{M}`) e `toLowerCase()`. "gen", "Gên" e "gên" encontram Gênesis.
3. **Prefixo.** Livros: o nome normalizado começa com o termo digitado. Capítulos e versículos: o número começa com o termo, então "1" mostra 1, 10 a 19 etc.
4. **Sem busca "contém".** Fica fora desta entrega.
5. **Teclado e ARIA.** Padrão combobox: `role="combobox"`, `aria-expanded`, `aria-controls`, `aria-activedescendant`. Setas movem o foco, Enter escolhe, Esc fecha, Tab sai.
6. **Sincronia com o select.** Um `MutationObserver` no select (`childList`) reconstrói a lista quando `numbers()` troca as opções. Mudança programática de `value` atualiza o campo de texto.
7. **Toque.** Cada item com pelo menos 44 px de altura. A lista abre sobreposta ao conteúdo, sem empurrar o layout.
8. **Falha segura.** Se o JavaScript do combobox não carregar, o select nativo continua funcionando.

## Componentes

- `web/combobox.js`: função `enhanceSelect(select)` que cria o widget e devolve um objeto com `refresh()` e `destroy()`. Também exporta as funções puras `normalize(text)` e `matchesPrefix(label, query)`.
- `web/index.html`: inclui `combobox.js` antes de `study.js`.
- `web/study.js`: chama `enhanceSelect` para os três selects, depois de `DOMContentLoaded`.
- `web/study.css`: estilos do campo, da lista e do item ativo, reaproveitando as cores de `.choose`.

## Fluxo de dados

- Digitar no campo filtra as opções do select correspondente.
- Escolher um item: `select.value = v`, `select.dispatchEvent(new Event('change'))`.
- Trocar de livro em `study.js` chama `numbers()`, o observer dispara e o combobox do capítulo é reconstruído.

## Erros e casos de borda

- Nenhum resultado: a lista mostra "Nenhum resultado" e Enter não faz nada.
- Digitação vazia: mostra todas as opções.
- Número fora do intervalo (por exemplo, "99" para um livro com 50 capítulos): nenhum resultado.
- Texto digitado é descartado ao perder o foco, e o campo volta ao rótulo da opção atual.

## Testes

- `bible/test.cjs`: casos para `normalize` ("Gên" → "gen"), para `matchesPrefix` ("gen" casa Gênesis, "1" casa 10 e 19, "" casa tudo) e para o caso sem resultado.
- Verificação manual: teclado, toque em tela estreita (até 390 px), troca de livro atualizando capítulos, e o fallback com JavaScript desligado.

## Fora do escopo

- Busca "contém" no meio do nome.
- Alterações na navegação anterior/próximo capítulo.
- Mudanças em `bible/study.html`, salvo se for preciso manter a marcação em paridade depois.
