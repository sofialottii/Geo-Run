import test from 'node:test'
import assert from 'node:assert/strict'
import { SEED_FRIENDS, FREE_RUN_CIRCUIT } from '../src/data/mockData.js'
import { recordActivity } from '../src/utils/activities.js'
import { generateRoute, getRoute } from '../src/utils/routes.js'
import { pathLengthKm } from '../src/utils/geo.js'

test('every shared activity has a replayable route matching its recorded distance', () => {
  const tracks = {}
  for (const friend of SEED_FRIENDS) {
    for (const activity of friend.sharedActivities) {
      const run = recordActivity(activity, tracks)
      const route = getRoute(run.routeId, tracks)
      assert.ok(Math.abs(route.distanceKm - activity.distanceKm) < 0.01)
    }
  }
})

test('free and interrupted runs retain only travelled geometry and reached fountains', () => {
  const tracks = {}
  const run = recordActivity({ id: 'a', path: FREE_RUN_CIRCUIT, distanceKm: 0.5 }, tracks)
  assert.equal(run.fountains, 1)
  assert.ok(Math.abs(pathLengthKm(run.path) - 0.5) < 0.001)
  const partial = recordActivity({ id: 'b', routeId: 'centro', distanceKm: 0.2 }, tracks)
  assert.equal(partial.fountains, 0)
  assert.notEqual(partial.routeId, run.routeId)
  assert.equal(recordActivity({ distanceKm: 0, path: FREE_RUN_CIRCUIT }, tracks).routeId, null)
})

test('daily preferences select a nearby route without requiring a previous run', () => {
  assert.equal(generateRoute({ distanceKm: 6 }).id, 'savio')
  for (const key of ['lighting', 'fountains', 'sidewalkOnly']) {
    assert.equal(generateRoute({ distanceKm: 6, [key]: true }).id, 'ippodromo')
  }
})
