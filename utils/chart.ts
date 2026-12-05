// Small helpers shared by the chart components

export const bugColor = (b: number) => `var(--c-bug${b})`

export const bugName: Record<number, string> = {
  1: 'Bug 1 · store→load',
  2: 'Bug 2 · fresh idx',
  3: 'Bug 3 · load→load',
  4: 'Bug 4 · lost kick',
}

/** A log10 scale from [lo, hi] onto [a, b] (b may be < a for y axes) */
export function logScale(lo: number, hi: number, a: number, b: number) {
  const l0 = Math.log10(lo)
  const l1 = Math.log10(hi)
  return (v: number) => a + ((Math.log10(Math.max(v, lo)) - l0) / (l1 - l0)) * (b - a)
}

export function linScale(lo: number, hi: number, a: number, b: number) {
  return (v: number) => a + ((v - lo) / (hi - lo)) * (b - a)
}

/** Powers of ten between lo and hi, inclusive */
export const decades = (lo: number, hi: number) => {
  const out: number[] = []
  for (let e = Math.ceil(Math.log10(lo)); e <= Math.floor(Math.log10(hi)); e++) out.push(10 ** e)
  return out
}

/** 1e-3 → "10⁻³" */
export function pow10Label(v: number) {
  const e = Math.round(Math.log10(v))
  if (e === 0) return '1'
  if (e === 1) return '10'
  const sup: Record<string, string> = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' }
  return `10${String(e).split('').map((c) => sup[c]).join('')}`
}

export const fmtP = (p: number) => (p >= 0.01 ? p.toFixed(3) : p.toExponential(2))
