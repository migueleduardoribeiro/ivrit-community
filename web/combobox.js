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
