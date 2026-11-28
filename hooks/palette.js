// Ocean Drizzle, from the "Ocean Drizzle" spec: five phases of the local day,
// and an accent that moves from still water to full monsoon with weekly usage.

export const PHASES = [
  // from: hour the phase starts (local time)
  { id: 'sea-mist', name: 'Sea mist', from: 6, mode: 'light', bg: '#E8EFF1', text: '#263D48', accent: '#547F90' },
  { id: 'overcast-ocean', name: 'Overcast ocean', from: 9, mode: 'light', bg: '#DDE8EC', text: '#213744', accent: '#356F87' },
  { id: 'blue-hour', name: 'Blue hour', from: 16, mode: 'dark', bg: '#253D50', text: '#DCE8ED', accent: '#79B3C6' },
  { id: 'deep-ocean', name: 'Deep ocean', from: 19, mode: 'dark', bg: '#101F30', text: '#CDDEE8', accent: '#65A9C2' },
  { id: 'midnight-trench', name: 'Midnight trench', from: 23, mode: 'dark', bg: '#09131F', text: '#BDCEDB', accent: '#5595AE' },
]

export const TIERS = [
  // upTo: highest weekly percent in this tier
  { id: 'still-water', name: 'Still water', upTo: 25, day: '#557C8C', night: '#7493A8' },
  { id: 'light-drizzle', name: 'Light drizzle', upTo: 50, day: '#39758E', night: '#69A9C3' },
  { id: 'steady-rain', name: 'Steady rain', upTo: 75, day: '#236D87', night: '#4DB9D0' },
  { id: 'heavy-rain', name: 'Heavy rain', upTo: 90, day: '#126C7C', night: '#36C7D4' },
  { id: 'full-monsoon', name: 'Full monsoon', upTo: Infinity, day: '#006B70', night: '#5ADDD2' },
]

/** The phase for an hour 0-23. 23:00-06:00 is Midnight trench. */
export function phaseAt(hour) {
  let found = PHASES[PHASES.length - 1]
  for (const p of PHASES) if (hour >= p.from) found = p
  return found
}

/** The tier for a weekly percent, or undefined when no figure is known. */
export function tierFor(percent) {
  if (percent === undefined) return undefined
  return TIERS.find(t => percent <= t.upTo)
}

const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16))
const toHex = c => '#' + c.map(v => Math.round(v).toString(16).padStart(2, '0')).join('').toUpperCase()
const mix = (a, b, t) => toHex(rgb(a).map((v, i) => v + (rgb(b)[i] - v) * t))
const lum = hex => {
  const [r, g, b] = rgb(hex).map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4 })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05) }

/** The text color farthest toward the page that still reads at `ratio` on it. */
function fade(text, bg, ratio) {
  let best = text
  for (let t = 0; t <= 1; t += 0.01) {
    const c = mix(text, bg, t)
    if (contrast(c, bg) < ratio) break
    best = c
  }
  return best
}

// Muted sea-weather versions of the status colors, so errors stay red,
// success green and warnings amber.
const MUTED = { light: 5.2, dark: 6 }
const ROLES = {
  light: { danger: '#B5524A', success: '#3E8A6C', warning: '#B07A2A', pro: '#6E74B0' },
  dark: { danger: '#E58A80', success: { seed: '#7FD1A8', stops: { 400: '#8FE0B4' } }, warning: '#E3B565', pro: '#A7ABE6' },
}

// At night the cards and menus sit only a breath above the water.
const nightSurfaces = phase => ({
  'surface-1': mix(phase.bg, phase.text, 0.03),
  'surface-2': mix(phase.bg, phase.text, 0.05),
  'surface-3': mix(phase.bg, phase.text, 0.07),
})

/** The makeColors definition for one phase, with the tier's accent if known. */
export function accentFor(phase, tier) {
  return tier ? (phase.mode === 'light' ? tier.day : tier.night) : phase.accent
}

export function definition(phase, tier) {
  const accent = accentFor(phase, tier)
  return {
    label: `Ocean Drizzle · ${phase.name}${tier ? ' · ' + tier.name : ''}`,
    id: `od-${phase.id}${tier ? '-' + tier.id : ''}`,
    only: phase.mode,
    [phase.mode]: {
      gray: {
        anchors: {
          'surface-0': phase.bg,
          'text-primary': phase.text,
          'text-secondary': fade(phase.text, phase.bg, 7.5),
          'text-muted': fade(phase.text, phase.bg, MUTED[phase.mode]),
          ...(phase.mode === 'dark' ? nightSurfaces(phase) : {}),
        },
      },
      roles: { accent, ...ROLES[phase.mode] },
    },
  }
}
