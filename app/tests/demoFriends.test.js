import test from 'node:test'
import assert from 'node:assert/strict'
import { withDemoActivities } from '../src/utils/demoFriends.js'
import { normalizePrivacy, sharedActivity } from '../src/utils/privacy.js'

test('demo friends cover all privacy combinations and keep their settings', () => {
  const friends = []
  for (let i = 0; i < 8; i++) {
    const friend = withDemoActivities({ id: String(i), sharedActivities: [] }, friends, 'Private')
    const { showMap, showPerf } = friend.demoPrivacy
    assert.equal(friend.sharedActivities.length, 3)
    for (const activity of friend.sharedActivities) {
      assert.equal(Boolean(activity.avgHr), showPerf)
      assert.equal(Boolean(activity.durationSec), showPerf)
      assert.equal(Boolean(activity.routeId), showMap)
      assert.equal(Boolean(activity.path), showMap)
      if (!showMap) assert.equal(activity.title, 'Private')
    }
    const updated = withDemoActivities(friend, friends, 'Private')
    assert.deepEqual(updated.demoPrivacy, friend.demoPrivacy)
    assert.equal(updated.sharedActivities.length, 6)
    friends.push(friend)
  }
  assert.equal(new Set(friends.map(f => JSON.stringify(f.demoPrivacy))).size, 8)
})

test('legacy cropped maps stay hidden for both owner previews and friends', () => {
  const run = { id: 'a', title: 'Secret', routeName: 'Secret', path: [[1, 2]], routeId: 'secret',
    distanceKm: 3, durationSec: 900, avgHr: 140, fountains: 3, lightingPct: 90 }
  for (const old of [{ map: 'partial' }, { showMap: true, hideEndpoints: true }]) {
    const privacy = normalizePrivacy(old)
    assert.equal(privacy.showMap, false)
    const result = sharedActivity(run, privacy, 'Private')
    assert.deepEqual(result, { id: 'a', date: undefined, distanceKm: 3, title: 'Private', routeName: 'Private' })
    assert.equal(run.routeId, 'secret')
  }
})

test('only me overrides active switches', () => {
  const privacy = { visibility: 'onlyMe', showMap: true, showPerf: true, showBadges: true }
  assert.equal(sharedActivity({ id: 'a' }, privacy, 'Private'), null)
})
