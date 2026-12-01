// Single source of truth for site navigation: the header (desktop and mobile)
// and the footer all render from this list, so they cannot drift apart.

export const REPO_URL = 'https://github.com/KULeuven-COSIC/sok-ppml-mpc-frameworks'
export const EPRINT_URL = 'https://eprint.iacr.org/2025/1679'
export const PAPER_PDF = 'paper/sok-ppml-connecting-the-dots.pdf'

export function navGroups(base) {
  const b = base.endsWith('/') ? base.slice(0, -1) : base
  return [
    {
      label: 'Explore',
      items: [
        { href: `${b}/explorer`, label: 'Framework Explorer', desc: 'Filter all frameworks by setting, security and ML support' },
        { href: `${b}/cost-analysis`, label: 'Cost Analysis', desc: 'Theoretical communication and round costs per operation' },
        { href: `${b}/decision-graph`, label: 'Decision Graph', desc: 'Narrow down frameworks for a deployment' },
        { href: `${b}/genealogy`, label: 'Genealogy', desc: 'How protocols extend and inspire each other' },
        { href: `${b}/mpc-puzzle`, label: 'MPC Puzzle', desc: 'Unified secret-sharing schemes and conversions' },
      ],
    },
    {
      label: 'Paper',
      items: [
        { href: `${b}/paper`, label: 'Read the paper', desc: 'The latest version, in the browser' },
        { href: `${b}/related-work`, label: 'Related Work', desc: 'How this SoK compares to prior surveys and SoKs' },
        { href: `${b}/bibliography`, label: 'Bibliography', desc: 'Every work cited in the systematization' },
      ],
    },
  ]
}

export function isActive(currentPath, href, base) {
  const norm = (p) => p.replace(/\/+$/, '')
  const cur = norm(currentPath)
  const h = norm(href)
  if (h === norm(base)) return cur === h
  return cur === h || cur.startsWith(h + '/')
}
