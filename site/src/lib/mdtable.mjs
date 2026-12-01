// Helpers to show a repository table on the site exactly as written in Tables/*.md.
// Cells keep their LaTeX ($...$, rendered by KaTeX in the browser), <br> and <sup>;
// bibliography links are pointed at the site's bibliography page.

// The text between `heading` (a full markdown heading line) and the next heading
// of the same or a higher level.
export function section(content, heading) {
  const start = content.indexOf(heading)
  if (start === -1) return ''
  const level = heading.match(/^#+/)[0].length
  const rest = content.slice(start + heading.length)
  const next = rest.search(new RegExp(`\\n#{1,${level}} `))
  return next === -1 ? rest : rest.slice(0, next)
}

// First paragraph of prose in a section (skips blank lines, stops at a table)
export function intro(sectionText) {
  const paras = sectionText.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean)
  const p = paras.find((x) => !x.startsWith('|') && !x.startsWith('#') && x !== '---')
  return p ? p.replace(/\n/g, ' ') : ''
}

// First markdown table in a section: { headers, rows } with cells as raw markdown
export function firstTable(sectionText) {
  const lines = []
  let started = false
  for (const raw of sectionText.split('\n')) {
    const t = raw.trim()
    if (t.startsWith('|')) { lines.push(t); started = true }
    else if (started) break
  }
  if (lines.length < 3) return { headers: [], rows: [] }
  const split = (l) => l.split('|').slice(1, -1).map((c) => c.trim())
  return { headers: split(lines[0]), rows: lines.slice(2).map(split) }
}

// Inline markdown to HTML for table cells and intro paragraphs
export function mdInline(text, base) {
  const b = base.endsWith('/') ? base.slice(0, -1) : base
  return (text || '')
    .replace(/\[([^\]]+)\]\((?:\.\.\/)*Bibliography\/references\.md#([^)]+)\)/g,
      (_, label, anchor) => `<a class="cite" href="${b}/bibliography#${anchor}">[${label}]</a>`)
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '$1')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[^*\w])\*([^*\s][^*]*?)\*(?=[^*\w]|$)/g, '$1<em>$2</em>')
    .replace(/`([^`]+)`/g, '<code>$1</code>')
}
