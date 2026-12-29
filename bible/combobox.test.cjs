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
