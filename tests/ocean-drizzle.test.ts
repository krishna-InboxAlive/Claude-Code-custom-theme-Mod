import { expect, mock, test } from 'claude-code/testing'

function setup(on: any, drawn: () => boolean) {
  const sets: any[] = []
  on('session.start', () => ({ cwd: '/work' }))
  on('session.attach', (_: unknown, e: any) => ({ clientId: e.clientId }))
  on('session.usage', () => ({ value: { startedAt: 0, rateLimits: [{ kind: 'seven_day', percentUsed: 80 }] } }))
  on('theme.set', (_: unknown, e: unknown) => {
    sets.push(e)
    return { value: drawn() ? { isDrawn: true, requestId: 'r' } : { isDrawn: false, reason: 'no surface attached' } }
  })
  on('ui.status', () => ({ value: undefined }))
  on('ui.log', () => ({ value: undefined }))
  return sets
}

test('sets the look again when the first set did not draw', async ($, on) => {
  const clock = mock.clock(on, { now: new Date(2026, 11, 5, 1, 30).getTime() })
  let drawn = false
  const sets = setup(on, () => drawn)

  await $.session.start({ surface: 'desktop', isInteractive: true, cwd: '/work' })
  expect(sets).toHaveLength(1)
  drawn = true
  await clock.advance(60_000)
  expect(sets).toHaveLength(2)
  expect(sets[1].backdrop.scene).toBe('midnight-trench--heavy-rain--u')
  await clock.advance(60_000)
  expect(sets).toHaveLength(2)
})

test('sets the look again when a window attaches later', async ($, on) => {
  mock.clock(on, { now: new Date(2026, 11, 5, 1, 30).getTime() })
  const sets = setup(on, () => true)

  await $.session.start({ surface: 'mobile', isInteractive: true, cwd: '/work' })
  expect(sets).toHaveLength(1)
  await ($.session as any).attach({ clientId: 'desktop-1', surface: 'desktop' })
  expect(sets).toHaveLength(2)
})
