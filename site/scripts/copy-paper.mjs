// Copies the paper PDF from the repository's Paper/ folder into public/paper/
// so the site can serve and embed it. Runs before dev and build.
import { cpSync, existsSync, mkdirSync } from 'fs'
import { join, resolve } from 'path'

const root = resolve(process.cwd(), '..')
const src = join(root, 'Paper', 'sok-ppml-connecting-the-dots.pdf')
const outDir = join(process.cwd(), 'public', 'paper')
if (existsSync(src)) {
  mkdirSync(outDir, { recursive: true })
  cpSync(src, join(outDir, 'sok-ppml-connecting-the-dots.pdf'))
  console.log('Copied paper PDF into public/paper/')
} else {
  console.warn('Paper/sok-ppml-connecting-the-dots.pdf not found; the paper page will link to GitHub instead.')
}
