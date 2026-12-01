import { join, resolve } from 'path'

// The site lives in site/ of the repository; its data (Tables/, Bibliography/,
// Paper/) lives at the repository root, one level up from where npm runs.
export const REPO_ROOT = resolve(process.cwd(), '..')

export function repoPath(relPath) {
  return join(REPO_ROOT, relPath)
}
