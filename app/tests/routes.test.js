import test from 'node:test'
import assert from 'node:assert/strict'
import { dailyRouteId, routeChanged, estimateSeconds, getRoute, pickRoute, togglePreference } from '../src/utils/routes.js'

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

test('fewer fountains keeps the five kilometre target and changes the geometry', () => {
  const { route, changes } = pick(5, 'neutral', 'less')
  assert.notDeepEqual(route.path, current.path)
  assert.equal(route.fountains.length, 1)
  assert.equal(changes.fountains, -1)
  assert.equal(current.fountains.length, 2)
  assert.equal(route.estimatedSec, estimateSeconds(route.distanceKm))
  assert.equal(getRoute(route.id, { [route.id]: route }), route)
})

test('combined changes, distance and sidewalks hold across the full range', () => {
  for (const distance of [2, 4.5, 5, 6, 10]) {
    for (const light of ['neutral', 'more', 'less']) {
      for (const water of ['neutral', 'more', 'less']) {
        const { route, changes } = pick(distance, light, water, true)
        assert.ok(Math.abs(route.distanceKm - distance) <= 0.3)
        assert.ok(route.sidewalkPct >= 90)
        assert.deepEqual(route.path[0], current.path[0])
        assert.deepEqual(route.path.at(-1), current.path.at(-1))
        for (const [pref, delta] of [[light, changes.lighting], [water, changes.fountains]]) {
          if (pref !== 'neutral') assert.equal(Math.sign(delta), pref === 'more' ? 1 : -1)
        }
        for (const point of route.fountains) assert.ok(route.path.some(p => p[0] === point[0] && p[1] === point[1]))
      }
    }
  }
})

test('use a matching catalogue route and compare subsequent changes to the preview', () => {
  assert.equal(pick(6, 'less', 'less').route.id, 'savio')
  const first = pick(5, 'more', 'less').route
  const draft = { distanceKm: 5, lighting: 'neutral', fountains: 'neutral', sidewalkOnly: false, initialSidewalk: false }
  assert.equal(routeChanged(first, draft), false)
  assert.equal(routeChanged(first, { ...draft, sidewalkOnly: true }), true)
  const next = pickRoute(first, { ...draft, lighting: 'more', fountains: 'less' }).route
  assert.ok(next.lightingPct > first.lightingPct)
  assert.equal(next.fountains.length, 0)
  assert.notDeepEqual(next.path, first.path)
})

test('daily override expires at local midnight without modifying preferences', () => {
  const today = new Date(2026, 11, 31, 23, 59)
  const state = { profile: {}, prefs: { distanceKm: 5 }, routeId: 'variant', routeDay: today.toDateString() }
  assert.equal(dailyRouteId(state, today), 'variant')
  assert.equal(dailyRouteId(state, new Date(2027, 0, 1)), current.id)
  assert.equal(dailyRouteId({ ...state, profile: null }, today), null)
})
