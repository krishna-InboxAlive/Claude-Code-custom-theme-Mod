export type Phase = {
  id: string
  name: string
  from: number
  mode: 'light' | 'dark'
  bg: string
  text: string
  accent: string
}

export type Tier = { id: string; name: string; upTo: number; day: string; night: string }

export const PHASES: Phase[]
export const TIERS: Tier[]
export function phaseAt(hour: number): Phase
export function tierFor(percent: number | undefined): Tier | undefined
export function accentFor(phase: Phase, tier: Tier | undefined): string
export function definition(phase: Phase, tier: Tier | undefined): Parameters<typeof import('./make-colors.js').makeColors>[0]
