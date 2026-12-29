// Writes assets/facts-*.svg from the templates next to this file.
// Usage: node scripts/facts.mjs <folder with TimelyVE>
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const source = process.argv[2]
if (!source) throw new Error('Say where TimelyVE is.')

const rust = readdirSync(source, { recursive: true, withFileTypes: true })
  .filter((file) => file.isFile() && file.name.endsWith('.rs'))
  .map((file) => join(file.parentPath, file.name))
  .filter((path) => !/[\\/](target|\.git)[\\/]/.test(path))
const lines = rust.reduce((sum, path) => sum + (readFileSync(path, 'utf8').match(/\n/g)?.length ?? 0), 0)
const version = /^version\s*=\s*"([\w.-]+)"/m.exec(readFileSync(join(source, 'Cargo.toml'), 'utf8'))?.[1]
if (lines < 1000 || !version) throw new Error(`These numbers cannot be right: ${lines} lines, version ${version}.`)

const facts = { lines: lines.toLocaleString('en-US'), version }
for (const theme of ['dark', 'light']) {
  const template = readFileSync(new URL(`facts-${theme}.template.svg`, import.meta.url), 'utf8')
  writeFileSync(new URL(`../assets/facts-${theme}.svg`, import.meta.url), template.replace(/\{(lines|version)\}/g, (_, key) => facts[key]))
}
console.log(facts)
