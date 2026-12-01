/** @type {import('tailwindcss').Config} */
import defaultColors from 'tailwindcss/colors'
import plugin from 'tailwindcss/plugin'

// Theme-aware palette.
// Every color the site uses is a CSS variable holding "r g b" channels, so the
// same utility classes (text-slate-400, bg-teal-900/60, ...) render correctly in
// both the light (default) and the dark theme. Dark values are the original
// Tailwind shades. Light values invert the scale, so a "light text on a dark
// tint" class becomes "dark text on a light tint" with AA contrast.

const hex = (h) => {
  const n = parseInt(h.replace('#', ''), 16)
  return `${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255}`
}
const SHADES = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950]
// Light theme: which Tailwind shade stands in for each dark-theme shade.
const INVERT = { 50: 950, 100: 900, 200: 800, 300: 700, 400: 700, 500: 600, 600: 500, 700: 300, 800: 200, 900: 100, 950: 50 }
const HUES = ['blue', 'purple', 'emerald', 'teal', 'amber', 'orange', 'pink', 'red', 'rose', 'yellow', 'sky', 'violet', 'green', 'cyan', 'indigo']

// Neutrals, tuned by hand for an ink-on-paper light theme.
const SLATE_LIGHT = {
  50: '#0b0c0e', 100: '#0f1115', 200: '#1d2026', 300: '#33373f', 400: '#4a505b',
  500: '#5c6370', 600: '#717784', 700: '#dfdfd8', 800: '#ebebe5', 900: '#f2f2ed', 950: '#f7f7f3',
}
// Dark theme: lift the muted greys so secondary text clears WCAG AA on the near-black surfaces
const SLATE_DARK = { 500: '#8e97a8' }
const NAVY = {
  light: { 950: '#fbfbf8', 900: '#f3f3ee', 800: '#ffffff', 700: '#e9e9e3' },
  dark: { 950: '#0c0d10', 900: '#111317', 800: '#171a1f', 700: '#1f2329' },
}
const BRAND = {
  light: { 200: '#312e81', 300: '#3730a3', 400: '#4338ca', 500: '#4f46e5', 600: '#4338ca', 700: '#c7d2fe', 800: '#e0e7ff', 900: '#eef2ff' },
  dark: { 200: '#c7d2fe', 300: '#a5b4fc', 400: '#a5b4fc', 500: '#8b8ff7', 600: '#4f46e5', 700: '#4338ca', 800: '#3730a3', 900: '#312e81' },
}

const v = (name) => `rgb(var(--c-${name}) / <alpha-value>)`
const colors = {
  transparent: 'transparent',
  current: 'currentColor',
  black: '#000',
  white: v('white'),
  onaccent: '#ffffff',
  // Filled buttons: always dark enough for white text in both themes
  cta: v('cta'),
  'cta-hover': v('cta-hover'),
  ink: v('white'),
  slate: Object.fromEntries(SHADES.map((s) => [s, v(`slate-${s}`)])),
  navy: Object.fromEntries([950, 900, 800, 700].map((s) => [s, v(`navy-${s}`)])),
  brand: Object.fromEntries([200, 300, 400, 500, 600, 700, 800, 900].map((s) => [s, v(`brand-${s}`)])),
}
for (const h of HUES) colors[h] = Object.fromEntries(SHADES.map((s) => [s, v(`${h}-${s}`)]))

function themeVars(mode) {
  const out = {}
  out['--c-white'] = hex(mode === 'light' ? '#0f1115' : '#f4f5f7')
  for (const s of SHADES) out[`--c-slate-${s}`] = hex(mode === 'light' ? SLATE_LIGHT[s] : (SLATE_DARK[s] || defaultColors.slate[s]))
  out['--c-cta'] = hex('#4f46e5')
  out['--c-cta-hover'] = hex(mode === 'light' ? '#4338ca' : '#4338ca')
  for (const [s, c] of Object.entries(NAVY[mode])) out[`--c-navy-${s}`] = hex(c)
  for (const [s, c] of Object.entries(BRAND[mode])) out[`--c-brand-${s}`] = hex(c)
  for (const h of HUES) {
    for (const s of SHADES) out[`--c-${h}-${s}`] = hex(defaultColors[h][mode === 'light' ? INVERT[s] : s])
  }
  return out
}

export default {
  content: ['./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue,mjs}'],
  darkMode: 'class',
  theme: {
    colors,
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', '"Segoe UI"', 'sans-serif'],
        serif: ['"Source Serif 4"', 'ui-serif', 'Georgia', 'serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', '"SFMono-Regular"', 'Menlo', 'monospace'],
      },
      transitionTimingFunction: {
        out: 'cubic-bezier(0.23, 1, 0.32, 1)',
        'in-out': 'cubic-bezier(0.77, 0, 0.175, 1)',
      },
    },
  },
  plugins: [
    plugin(({ addBase }) => {
      addBase({
        ':root': { ...themeVars('light'), colorScheme: 'light' },
        'html.dark': { ...themeVars('dark'), colorScheme: 'dark' },
      })
    }),
  ],
}
