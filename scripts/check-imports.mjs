/**
 * Verifies that every relative import in src/ resolves to a real file.
 * Run with: node scripts/check-imports.mjs
 */
import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs'
import { dirname, join, resolve, relative } from 'node:path'

const root = process.cwd()
const srcDir = join(root, 'src')

function walk(dir) {
  const out = []
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry)
    if (statSync(full).isDirectory()) out.push(...walk(full))
    else if (/\.(jsx?|mjs)$/.test(entry)) out.push(full)
  }
  return out
}

const IMPORT_RE =
  /(?:import\s+(?:[\s\S]*?\sfrom\s+)?|export\s+(?:\*|\{[\s\S]*?\})\s+from\s+)['"]([^'"]+)['"]/g

const problems = []
const files = walk(srcDir)

for (const file of files) {
  const source = readFileSync(file, 'utf8')
  const dir = dirname(file)
  for (const match of source.matchAll(IMPORT_RE)) {
    const spec = match[1]
    if (!spec.startsWith('.')) continue
    const target = resolve(dir, spec)
    const candidates = [
      target,
      `${target}.js`,
      `${target}.jsx`,
      join(target, 'index.js'),
      join(target, 'index.jsx'),
    ]
    if (!candidates.some((c) => existsSync(c))) {
      problems.push(`${relative(root, file)} -> ${spec}`)
    }
  }
}

if (problems.length) {
  console.error(`Found ${problems.length} unresolved import(s):`)
  problems.forEach((p) => console.error(`  ${p}`))
  process.exit(1)
}

console.log(`OK - ${files.length} files, all relative imports resolve.`)
