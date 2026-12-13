import type { EngineInterface, Register, SessionRateLimit } from 'claude-code'

import { makeColors } from './make-colors.js'
import { PHASES, TIERS, accentFor, definition, phaseAt, tierFor } from './palette.js'
import { rainScene } from './rain.js'

// Ocean Drizzle: the look follows the local hour (five phases), and weekly
// usage sets the drizzle: the accent color and how hard the rain falls.

// The phases follow the hour on the computer's own clock, in its own time zone.
const localHour = (epochMs: number) => new Date(epochMs).getHours()

let weeklyPercent: number | undefined
let shownKey: string | undefined

const weekly = (limits: SessionRateLimit[]) => limits.find(l => l.kind === 'seven_day')?.percentUsed

async function apply($: EngineInterface) {
  const hour = localHour(await $.clock.now())
  const phase = phaseAt(hour)
  const tier = tierFor(weeklyPercent)
  const rainId = tier?.id ?? 'light-drizzle'
  const key = `${phase.id}--${rainId}--${tier ? 'u' : 'n'}`

  // Say what the theme sees, so the phase and rain can be checked at a glance.
  const usage = weeklyPercent === undefined ? 'weekly usage unknown' : `${weeklyPercent}% weekly`
  $.ui.status(`Ocean Drizzle · ${phase.name} (${String(hour).padStart(2, '0')}h) · ${tier?.name ?? 'Light drizzle'} (${usage})`)

  if (key === shownKey) return
  shownKey = key

  const { theme, problems } = makeColors(definition(phase, tier))
  const unpainted = problems.find(line => line.startsWith("Desktop won't paint"))

  if (unpainted !== undefined) $.ui.log(`ocean-drizzle: ${unpainted}`)

  const set = await $.theme.set({
    colors: theme,
    backdrop: { scene: key, glass: { blur: 0, tint: phase.bg, opacity: 0.45 } },
  })

  // A look that didn't draw (no window attached yet, as when a session is
  // started from a phone) counts as not shown, so the next check sets it again.
  if (!set.isDrawn) {
    shownKey = undefined
    $.ui.status(`Ocean Drizzle: ${set.reason}`)
  }
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    shownKey = undefined
    try {
      weeklyPercent = weekly((await $.session.usage()).rateLimits)
    } catch {
      weeklyPercent = undefined
    }
    await apply($)
    // Check the hour once a minute; only a phase or rain change repaints.
    $.clock.every(60_000, () => void apply($))
    return next(e)
  })

  // A window joining later (the desktop app opening a session started
  // elsewhere) gets the look set again for it, at once.
  on('session.attach', async ($, e, next) => {
    shownKey = undefined
    await apply($)
    return next(e)
  })

  on('session.measure', async ($, e, next) => {
    const percent = weekly(e.rateLimits)

    if (percent !== undefined && percent !== weeklyPercent) {
      weeklyPercent = percent
      await apply($)
    }
    return next(e)
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if (e.surface !== 'desktop' && e.surface !== 'mobile') return next(e)

    const [phaseId, rainId, known] = String(e.props.scene ?? '').split('--')
    const phase = PHASES.find(p => p.id === phaseId)

    if (phase === undefined || rainId === undefined) return next(e)

    const tier = known === 'u' ? TIERS.find(t => t.id === rainId) : undefined
    const { Svg } = $.ui.resolve(e)

    return (
      <Svg
        source={rainScene(phase, rainId, accentFor(phase, tier))}
        alt={`Rain falling over the ocean at ${phase.name.toLowerCase()}`}
        isInteractive
      />
    )
  })
}
