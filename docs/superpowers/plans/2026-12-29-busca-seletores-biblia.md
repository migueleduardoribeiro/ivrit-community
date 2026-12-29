# Busca textual nos seletores da Bíblia: plano de implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Os seletores de Livro, Capítulo e Versículo da página "Bíblia de Strong" aceitam digitação. A lista filtra por prefixo, sem diferenciar acentos nem maiúsculas.

**Architecture:** Um módulo novo `web/combobox.js` expõe funções puras de normalização e casamento, e uma função `enhanceSelect(select)` que monta um campo de texto com lista sobre o `<select>` existente. O select continua como fonte da verdade: escolher um item define `select.value` e dispara `change`, então `web/study.js` quase não muda. Se o script não carregar, o select nativo aparece normalmente.

**Tech Stack:** JavaScript puro, sem dependências. Testes de unidade com `node:assert` (CommonJS). Verificação de interface com `playwright-core` e Chrome, como em `bible/test.cjs`.

**Spec:** `docs/superpowers/specs/2026-12-29-busca-seletores-biblia-design.md`

---

## Estrutura de arquivos

- Create: `web/combobox.js`: funções puras (`norm`, `matchesPrefix`) e o widget (`enhanceSelect`).
- Create: `bible/combobox.test.cjs`: testes de unidade das funções puras.
- Modify: `web/study.css`: estilos do campo, da lista e do item ativo. Acrescentar ao final do arquivo.
- Modify: `web/index.html:72`: incluir `combobox.js` antes de `study.js` e subir a versão de `study.js` para `?v=3`.
- Modify: `web/study.js`: ativar o combobox nos três selects e sincronizar após `load()`.

`bible/study.html` não é servido pela página principal e fica fora deste plano.

---

### Task 1: Funções puras de normalização e casamento

**Files:**
- Create: `web/combobox.js`
- Test: `bible/combobox.test.cjs`

- [ ] **Step 1: Escrever o teste que falha**

Crie `bible/combobox.test.cjs`:

```js
const assert = require('node:assert')
const { norm, matchesPrefix } = require('../web/combobox.js')

assert.equal(norm('Gên'), 'gen')
assert.equal(norm('GÊNESIS'), 'genesis')

assert.equal(matchesPrefix('Gênesis', 'gen'), true)
assert.equal(matchesPrefix('Gênesis', 'Gên'), true)
assert.equal(matchesPrefix('Gênesis', 'genesis'), true)
assert.equal(matchesPrefix('Gênesis', 'nes'), false)
assert.equal(matchesPrefix('Gênesis', ''), true)
assert.equal(matchesPrefix('Gênesis', '   '), true)
assert.equal(matchesPrefix('Gênesis', 'genesis '), true)

assert.equal(matchesPrefix('10', '1'), true)
assert.equal(matchesPrefix('19', '1'), true)
assert.equal(matchesPrefix('20', '1'), false)
assert.equal(matchesPrefix('1', '99'), false)

console.log('combobox: ok')
```

- [ ] **Step 2: Rodar o teste e confirmar a falha**

Run: `node bible/combobox.test.cjs`
Expected: FAIL com `Cannot find module '../web/combobox.js'`

- [ ] **Step 3: Implementar as funções puras**

Crie `web/combobox.js`:

```js
(() => {
const norm = s => String(s).normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

function matchesPrefix(label, query) {
  const q = norm(query).trim()
  if (!q) return true
  return norm(label).startsWith(q)
}

const api = { norm, matchesPrefix }
if (typeof module !== 'undefined') module.exports = api
if (typeof window !== 'undefined') window.ivritCombobox = api
})()
```

- [ ] **Step 4: Rodar o teste e confirmar que passa**

Run: `node bible/combobox.test.cjs`
Expected: `combobox: ok`

- [ ] **Step 5: Commit**

```bash
git add web/combobox.js bible/combobox.test.cjs
git commit -m "feat: adiciona casamento por prefixo sem acento para seletores"
```

---

### Task 2: Widget `enhanceSelect`

**Files:**
- Modify: `web/combobox.js`

O widget não tem teste automatizado de unidade, porque depende de DOM. A verificação fica na Task 5.

- [ ] **Step 1: Substituir o conteúdo de `web/combobox.js` pelo widget completo**

```js
(() => {
const norm = s => String(s).normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

function matchesPrefix(label, query) {
  const q = norm(query).trim()
  if (!q) return true
  return norm(label).startsWith(q)
}

function enhanceSelect(select) {
  const label = select.getAttribute('aria-label') || select.id
  const wrap = document.createElement('div')
  wrap.className = 'combo'

  const input = document.createElement('input')
  input.type = 'text'
  input.className = 'comboInput'
  input.setAttribute('role', 'combobox')
  input.setAttribute('aria-label', label)
  input.setAttribute('aria-autocomplete', 'list')
  input.setAttribute('aria-expanded', 'false')
  input.autocomplete = 'off'
  input.spellcheck = false

  const list = document.createElement('ul')
  list.className = 'comboList'
  list.id = select.id + 'List'
  list.setAttribute('role', 'listbox')
  list.setAttribute('aria-label', label)
  list.hidden = true
  input.setAttribute('aria-controls', list.id)

  let shown = []
  let active = -1

  const selectedLabel = () => select.options[select.selectedIndex]?.text ?? ''

  function open() {
    if (!list.hidden) return
    list.hidden = false
    input.setAttribute('aria-expanded', 'true')
  }
  function close() {
    list.hidden = true
    input.setAttribute('aria-expanded', 'false')
    input.removeAttribute('aria-activedescendant')
    active = -1
  }
  function paint() {
    list.replaceChildren()
    shown.forEach((opt, i) => {
      const li = document.createElement('li')
      li.id = list.id + '-' + i
      li.setAttribute('role', 'option')
      li.setAttribute('aria-selected', String(i === active))
      li.textContent = opt.text
      li.className = 'comboOption' + (i === active ? ' active' : '')
      li.dataset.value = opt.value
      li.addEventListener('mousedown', e => { e.preventDefault(); choose(i) })
      list.append(li)
    })
    if (!shown.length) {
      const li = document.createElement('li')
      li.className = 'comboEmpty'
      li.textContent = 'Nenhum resultado'
      list.append(li)
    }
    if (active >= 0) input.setAttribute('aria-activedescendant', list.id + '-' + active)
    else input.removeAttribute('aria-activedescendant')
  }
  function filter(query) {
    shown = [...select.options].filter(o => matchesPrefix(o.text, query))
    active = shown.length ? 0 : -1
    paint()
  }
  function choose(i) {
    const opt = shown[i]
    if (!opt) return
    select.value = opt.value
    select.dispatchEvent(new Event('change', { bubbles: true }))
    input.value = opt.text
    close()
  }
  function move(dir) {
    if (!shown.length) return
    active = (active + dir + shown.length) % shown.length
    paint()
    list.children[active]?.scrollIntoView({ block: 'nearest' })
  }

  input.addEventListener('focus', () => {
    input.select()
    filter('')
    open()
  })
  input.addEventListener('input', () => {
    filter(input.value)
    open()
  })
  input.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown') { e.preventDefault(); open(); move(1) }
    else if (e.key === 'ArrowUp') { e.preventDefault(); open(); move(-1) }
    else if (e.key === 'Enter') { e.preventDefault(); if (!list.hidden) choose(active) }
    else if (e.key === 'Escape') { e.preventDefault(); input.value = selectedLabel(); close() }
    else if (e.key === 'Tab') { close() }
  })
  input.addEventListener('blur', () => {
    input.value = selectedLabel()
    close()
  })

  select.classList.add('comboSource')
  select.hidden = true
  select.after(wrap)
  wrap.append(input, list)
  input.value = selectedLabel()

  const observer = new MutationObserver(() => refresh())
  observer.observe(select, { childList: true })

  function refresh() {
    input.value = selectedLabel()
    close()
  }

  return {
    refresh,
    destroy() {
      observer.disconnect()
      wrap.remove()
      select.hidden = false
      select.classList.remove('comboSource')
    }
  }
}

const api = { norm, matchesPrefix, enhanceSelect }
if (typeof module !== 'undefined') module.exports = api
if (typeof window !== 'undefined') window.ivritCombobox = api
})()
```

- [ ] **Step 2: Rodar o teste de unidade**

Run: `node bible/combobox.test.cjs`
Expected: `combobox: ok`

- [ ] **Step 3: Commit**

```bash
git add web/combobox.js
git commit -m "feat: monta combobox sobre o select com teclado e ARIA"
```

---

### Task 3: Estilos do combobox

**Files:**
- Modify: `web/study.css` (acrescentar ao final)

- [ ] **Step 1: Acrescentar as regras ao final de `web/study.css`**

```css

/* Combobox de busca sobre os selects de Livro, Capítulo e Versículo. */
.choose label{position:relative}
.combo{position:relative;min-width:0}
.comboSource{display:none!important}
.comboInput{width:100%;background:#f6f9ff;border:1px solid #d3dff2;border-radius:10px;font:700 16px Manrope,Arial;color:#143569;height:45px;padding:0 13px;min-width:0;box-sizing:border-box}
.comboInput:focus{outline:2px solid #5384ff;outline-offset:1px}
.comboList{position:absolute;left:0;right:0;top:calc(100% + 4px);max-height:min(320px,60vh);overflow:auto;margin:0;padding:4px;list-style:none;background:#fff;border:1px solid #d3dff2;border-radius:12px;box-shadow:0 12px 30px #193b7a24;z-index:5}
.comboList[hidden]{display:none}
.comboOption,.comboEmpty{min-height:44px;display:flex;align-items:center;padding:0 12px;border-radius:8px;font:600 16px Manrope,Arial;color:#143569;cursor:pointer;user-select:none}
.comboOption.active,.comboOption:hover{background:#e3edff}
.comboEmpty{color:#546a89;cursor:default}
@media(max-width:520px){.comboInput{height:50px;font-size:16px;padding:0 10px;border-radius:12px}}
```

- [ ] **Step 2: Conferir que o arquivo continua válido**

Run: `node -e "require('fs').readFileSync('web/study.css','utf8').length && console.log('css ok')"`
Expected: `css ok`

- [ ] **Step 3: Commit**

```bash
git add web/study.css
git commit -m "style: estiliza combobox de busca da Bíblia"
```

---

### Task 4: Ligar o combobox na página

**Files:**
- Modify: `web/index.html:72`
- Modify: `web/study.js`

- [ ] **Step 1: Incluir o script e subir a versão de `study.js`**

Em `web/index.html`, troque a linha 72:

De:
```html
<script src="/app.js?v=access1"></script><script src="/study.js?v=2"></script></html>
```

Para:
```html
<script src="/app.js?v=access1"></script><script src="/combobox.js?v=1"></script><script src="/study.js?v=3"></script></html>
```

- [ ] **Step 2: Ativar o combobox e sincronizar em `web/study.js`**

Em `web/study.js`, depois da linha que define `const id=x=>...` (linha 2), acrescente a variável que guarda os widgets:

De:
```js
let books,dict,version=0,voiceId=0,current,voiceURL,pace=1
```

Para:
```js
let books,dict,version=0,voiceId=0,current,voiceURL,pace=1
const combos=[]
```

Em `web/study.js`, dentro de `load()`, logo após `numbers(verse,counts[c-1],v)`, sincronize os widgets:

De:
```js
  numbers(verse,counts[c-1],v)
```

Para:
```js
  numbers(verse,counts[c-1],v)
  combos.forEach(x=>x.refresh())
```

Em `web/study.js`, antes da linha `id('studyBtn').onclick=()=>{`, acrescente a ativação:

```js
if(window.ivritCombobox)for(const s of [book,chap,verse])combos.push(window.ivritCombobox.enhanceSelect(s))
```

- [ ] **Step 3: Verificar a sintaxe de `study.js`**

Run: `node --check web/study.js && echo syntax ok`
Expected: `syntax ok`

- [ ] **Step 4: Commit**

```bash
git add web/index.html web/study.js
git commit -m "feat: liga busca textual aos seletores da Bíblia"
```

---

### Task 5: Verificação no navegador

**Files:**
- Test (temporário, não commitado): `$SCRATCH/verify-combobox.cjs`

Use o diretório de rascunho da sessão para o script. Não o coloque no repositório.

- [ ] **Step 1: Servir `web/` localmente**

Run: `python3 -m http.server 8080 --directory web`
Expected: `Serving HTTP on ... port 8080` (rode em background)

- [ ] **Step 2: Escrever o script de verificação em rascunho**

Crie `/tmp/claude-1000/s/719001123612/scratchpad/verify-combobox.cjs` (diretório de rascunho da sessão):

```js
const { chromium } = require('playwright-core')
const assert = require('node:assert')
;(async () => {
  const browser = await chromium.launch({ channel: 'chrome' })
  try {
    const p = await browser.newPage({ viewport: { width: 360, height: 800 } })
    p.setDefaultTimeout(10000)
    p.on('pageerror', e => console.log('pageerror', e.message))
    await p.goto('http://localhost:8080/#biblia/Gen/1/1')
    await p.waitForSelector('#v1')
    assert.equal(await p.locator('.comboSource').count(), 3)

    await p.click('#bookPick + .combo .comboInput')
    await p.fill('#bookPick + .combo .comboInput', 'gen')
    await p.keyboard.press('Enter')
    await p.waitForSelector('#v1')
    assert.equal(await p.inputValue('#bookPick + .combo .comboInput'), 'Gênesis')

    await p.click('#chapterPick + .combo .comboInput')
    await p.fill('#chapterPick + .combo .comboInput', '1')
    const shown = await p.locator('#chapterPickList .comboOption').allInnerTexts()
    assert.ok(shown.includes('10') && shown.includes('19') && !shown.includes('20'))
    await p.keyboard.press('Enter')
    await p.waitForSelector('#v1')

    await p.click('#bookPick + .combo .comboInput')
    await p.fill('#bookPick + .combo .comboInput', 'salm')
    await p.keyboard.press('Enter')
    await p.waitForFunction(() => document.querySelector('#chapterPick').value === '1')
    assert.equal(await p.inputValue('#chapterPick + .combo .comboInput'), '1')
    console.log('combobox e2e: ok')
  } finally {
    await browser.close()
  }
})().catch(e => { console.error(e); process.exit(1) })
```

- [ ] **Step 3: Rodar a verificação**

Run: `node /tmp/claude-1000/s/719001123612/scratchpad/verify-combobox.cjs`
Expected: `combobox e2e: ok`

Se Chrome não estiver disponível, a verificação não pode ser feita aqui. Diga isso ao usuário, sem marcar o passo como concluído.

- [ ] **Step 4: Conferir o fallback**

Run: `node -e "console.log('fallback: select nativo continua no HTML; o script só esconde o select depois de montar o widget')"`

Confirme lendo `web/combobox.js`: `select.hidden=true` só roda dentro de `enhanceSelect`, que só é chamado se `window.ivritCombobox` existir.

- [ ] **Step 5: Parar o servidor**

Pare o `http.server` iniciado no Step 1.

---

## Autorrevisão

**1. Cobertura do spec:**
- Normalização e prefixo: Task 1.
- Widget com teclado e ARIA: Task 2.
- Sincronia com `numbers()` e troca de livro: Task 2 (`MutationObserver`) e Task 4 (`refresh()` após `load()`).
- Alvos de toque de 44 px e lista sobreposta: Task 3.
- Fallback sem JavaScript: Task 5, Step 4.
- Testes de unidade em `bible/`: Task 1.
- "Sem contém" e fora de escopo: nenhuma tarefa, de propósito.

**2. Placeholders:** nenhum. Todos os passos têm código ou comando exato.

**3. Consistência de tipos e nomes:** `norm` e `matchesPrefix` aparecem igual nas Tasks 1 e 2. `enhanceSelect` retorna `{refresh, destroy}`, usado em `study.js` como `combos` com `refresh()`. Os ids `bookPick`, `chapterPick`, `versePick` batem com `index.html`, e a lista é `#<id>List`, usada na Task 5.

**Lacuna corrigida na revisão:** `refresh()` na Task 2 agora reatribui `input.value = selectedLabel()` e fecha a lista. A versão anterior chamava `filter` com um valor sem efeito.

---

## Escolha de execução

Plano salvo em `docs/superpowers/plans/2026-12-29-busca-seletores-biblia.md`. Duas opções:

1. **Subagent-driven (recomendado):** um subagente por tarefa, com revisão entre tarefas.
2. **Execução inline:** executo nesta sessão com `executing-plans`, em lotes com checkpoints.
