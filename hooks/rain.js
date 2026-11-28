// The drizzle: an SVG scene of falling rain over the phase's water color.
// Weekly usage sets how much rain falls, how fast, and how hard it slants.

const RAIN = {
  'still-water': { drops: 8, fall: [9, 13], len: [10, 16], slant: 0, alpha: 0.5 },
  'light-drizzle': { drops: 34, fall: [5, 8], len: [12, 22], slant: 40, alpha: 0.6 },
  'steady-rain': { drops: 70, fall: [3, 5], len: [16, 28], slant: 80, alpha: 0.7 },
  'heavy-rain': { drops: 120, fall: [2, 3.2], len: [22, 36], slant: 130, alpha: 0.8 },
  'full-monsoon': { drops: 180, fall: [1.5, 2.4], len: [28, 46], slant: 200, alpha: 0.9 },
}

// Without a weekly figure, a light drizzle.
const DEFAULT_TIER = 'light-drizzle'

const W = 1600
const H = 1000

// A small seeded random, so the same scene draws the same rain every time.
function seeded(seed) {
  let s = seed >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 4294967296
  }
}

const hash = text => [...text].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7)
const between = (r, [a, b]) => a + (b - a) * r()
const n1 = v => Math.round(v * 10) / 10
const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16))
const mix = (a, b, t) =>
  '#' + rgb(a).map((v, i) => Math.round(v + (rgb(b)[i] - v) * t).toString(16).padStart(2, '0')).join('')

/** The rain scene for one phase and tier, as an SVG document. */
export function rainScene(phase, tierId, accent) {
  const rain = RAIN[tierId] ?? RAIN[DEFAULT_TIER]
  const r = seeded(hash(phase.id + tierId))
  const isLight = phase.mode === 'light'
  const dropAlpha = n1((isLight ? 0.7 : 0.85) * rain.alpha)
  // Night rain catches a little light, so it reads against the deep water.
  const dropColor = isLight ? accent : mix(accent, '#FFFFFF', 0.3)
  const mistAlpha = isLight ? 0.18 : 0.22

  const drops = []
  for (let i = 0; i < rain.drops; i++) {
    const x = n1(r() * (W + rain.slant) - rain.slant)
    const y = n1(r() * H)
    const len = n1(between(r, rain.len))
    const dx = n1((rain.slant / H) * len)
    const fall = n1(between(r, rain.fall))
    const delay = n1(-r() * fall)
    const width = n1(1.6 + r() * 1.4)
    drops.push(
      `<line class="d" x1="${x}" y1="${y}" x2="${n1(x + dx)}" y2="${n1(y + len)}" stroke-width="${width}" style="animation-duration:${fall}s;animation-delay:${delay}s"/>`,
    )
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice">
<style>
.d { stroke: ${dropColor}; stroke-linecap: round; opacity: ${dropAlpha}; animation-name: fall; animation-timing-function: linear; animation-iteration-count: infinite; }
@keyframes fall {
  from { transform: translate(${-rain.slant / 2}px, -${H / 2}px); }
  to { transform: translate(${rain.slant / 2}px, ${H / 2}px); }
}
.mist { animation: drift 40s ease-in-out infinite alternate; }
@keyframes drift { from { transform: translateX(-60px); } to { transform: translateX(60px); } }
</style>
<defs>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="${phase.bg}"/>
<stop offset="1" stop-color="${phase.bg}"/>
</linearGradient>
<radialGradient id="fog" cx="0.5" cy="0.15" r="0.7">
<stop offset="0" stop-color="${accent}" stop-opacity="${mistAlpha}"/>
<stop offset="1" stop-color="${accent}" stop-opacity="0"/>
</radialGradient>
</defs>
<!-- water and sky -->
<rect width="${W}" height="${H}" fill="url(#sky)"/>
<rect class="mist" x="-100" y="0" width="${W + 200}" height="${H}" fill="url(#fog)"/>
<!-- rain -->
<g>${drops.join('')}</g>
</svg>`
}

export const RAIN_LEVELS = Object.keys(RAIN)
