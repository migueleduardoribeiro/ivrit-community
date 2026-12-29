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
