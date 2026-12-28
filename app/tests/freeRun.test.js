import test from 'node:test'
import assert from 'node:assert/strict'
import { FREE_RUN_CIRCUIT as circuit } from '../src/data/mockData.js'
import { circuitTrace, pathLengthKm } from '../src/utils/geo.js'

test('free run starts at one point and reveals only the travelled segment', () => {
  assert.deepEqual(circuitTrace(circuit, 0), [circuit[0]])
  const first = circuitTrace(circuit, 0.05)
  assert.equal(first.length, 2)
  assert.notDeepEqual(first[1], circuit[1])
  assert.ok(Math.abs(pathLengthKm(first) - 0.05) < 0.00001)
})

test('laps stay continuous without accumulating duplicate samples', () => {
  const lap = pathLengthKm(circuit)
  assert.deepEqual(circuitTrace(circuit, lap), circuit)
  const distance = 2 * lap + 0.05
  const trace = circuitTrace(circuit, distance)
  assert.equal(trace.length, 2 * circuit.length)
  assert.deepEqual(circuitTrace(circuit, distance), trace)
  assert.ok(Math.abs(pathLengthKm(trace) - distance) < 0.00001)
})
