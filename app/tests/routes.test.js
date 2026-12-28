import test from 'node:test'
import assert from 'node:assert/strict'
import { estimateSeconds, getRoute, pickRoute, togglePreference } from '../src/utils/routes.js'

const current = getRoute('ippodromo')
const pick = (distanceKm, lighting = 'neutral', fountains = 'neutral', sidewalkOnly = false) =>
  pickRoute(current, { distanceKm, lighting, fountains, sidewalkOnly })

test('distance is the only time input', () => {
  assert.equal(estimateSeconds(4.5), 27 * 60)
  assert.equal(estimateSeconds(10), 3600)
})

test('repeat clears a preference, opposite inverts it', () => {
  for (const direction of ['more', 'less']) {
    assert.equal(togglePreference('neutral', direction), direction)
    assert.equal(togglePreference(direction, direction), 'neutral')
    assert.equal(togglePreference(direction === 'more' ? 'less' : 'more', direction), direction)
  }
})

test('all preference combinations compare against the original route', () => {
  // At 5 km the only candidates are Centro (brighter, more fountains) and the original.
  for (const light of ['neutral', 'more', 'less']) {
    for (const water of ['neutral', 'more', 'less']) {
      const result = pick(5, light, water)
      assert.equal(result.route.id, [light, water].includes('more') ? 'centro' : 'ippodromo')
      assert.equal(result.missed.length, [light, water].filter((v) => v === 'less').length)
    }
  }
})

test('approximation, tie breaking, and pavement priority', () => {
  const match = pick(4.5, 'more', 'more')
  assert.equal(match.route.id, 'centro')
  assert.equal(match.gap, 3)
  assert.deepEqual(match.changes, { lighting: 10, fountains: 1 })
  assert.equal(pick(4.6).route.id, current.id)
  assert.equal(pick(6, 'less', 'less').route.id, 'savio')
  assert.equal(pick(6, 'less', 'less', true).route.id, current.id)
  assert.equal(pick(10, 'neutral', 'neutral', true).sidewalkMiss, true)
  assert.equal(pick(2).route.id, 'giardini')
})
