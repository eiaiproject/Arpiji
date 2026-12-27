import { expect, it } from 'vitest'
import { calculate, predict, splits } from '../../src/engine/calculators'
import { mile } from '../../src/engine/model'
import { clock, parseClock, average } from '../../src/engine/units'
it('round trips race time, pace, distance and speed', () => {
  for (const args of [
    [5000, 1500, 0],
    [0, 1500, 300],
    [5000, 0, 300],
  ]) {
    expect(calculate(args[0], args[1], args[2], 1000)).toEqual({
      distance: 5000,
      duration: 1500,
      pace: 300,
      speed: 12,
    })
  }
  expect(calculate(0, 0, 0, mile)).toBeNull()
  expect(average(1000, 300, mile)).toBe('8:03')
  expect(parseClock('1:00:10')).toBe(3610)
  expect(clock(3599.8)).toBe('1:00:00')
  expect(parseClock('3:99')).toBe(0)
  expect(predict(5000, 1500, 10000)).toBeCloseTo(3127.4, 0)
  expect(predict(0, 1, 2)).toBeNull()
})
it.each(['negative', 'even', 'positive'] as const)(
  'preserves total %s split time including fraction',
  (s) => {
    const a = splits(21097.5, 7200, 1000, s)
    expect(a).toHaveLength(22)
    expect(a.at(-1)?.total).toBe(7200)
    expect(a.at(-1)!.time).toBeLessThan(40)
    expect(a[0].pace - a[20].pace).toBeCloseTo(
      s === 'even' ? 0 : s === 'negative' ? 32.35 : -32.35,
      1,
    )
    expect(a.reduce((n, r) => n + r.time, 0)).toBeCloseTo(7200, 8)
  },
)
