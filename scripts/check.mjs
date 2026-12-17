#!/usr/bin/env node
/**
 * Dependency-free preflight for the publishable bundle.
 *
 * `npm run check` validates the repository and warns about release placeholders.
 * `prepack` adds --strict, which turns remaining OWNER placeholders into an
 * error so a package cannot be published with the wrong repository metadata.
 * Set ALLOW_OWNER_PLACEHOLDER=1 only for a deliberate dry run of the draft.
 */
import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const strict = process.argv.includes('--strict')
const allowPlaceholder = process.env.ALLOW_OWNER_PLACEHOLDER === '1'
const warnings = []

function file(relative) {
  return path.join(root, ...relative.split('/'))
}

function text(relative) {
  return readFileSync(file(relative), 'utf8')
}

function json(relative) {
  return JSON.parse(text(relative))
}

function expectFile(relative) {
  assert.ok(existsSync(file(relative)), `missing required file: ${relative}`)
  assert.ok(statSync(file(relative)).isFile(), `not a regular file: ${relative}`)
}

// Package manifest and bundle wiring.
const pkg = json('package.json')
assert.equal(pkg.type, 'module')
assert.equal(pkg.private, undefined, 'package.json must not be private')
assert.notEqual(pkg.license, undefined, 'package.json must declare a license')
assert.equal(pkg.license, 'MIT', 'LICENSE file is MIT')
assert.equal(pkg.dsh?.bundle?.patch, './cordis.patch.yml')
assert.equal(pkg.dsh?.client?.platform, 'web')
assert.equal(pkg.dsh?.client?.immediately, true)
assert.equal(pkg.exports?.['.'], './index.js')
assert.equal(pkg.exports?.['./client'], './client.js')
assert.equal(pkg.exports?.['./icon'], './icon.svg')
assert.equal(pkg.exports?.['./locale/*.json'], './locale/*.json')
assert.ok(typeof pkg.engines?.dsh === 'string' && pkg.engines.dsh.length > 0)
assert.ok(Array.isArray(pkg.files))
for (const needed of ['index.js', 'client.js', 'cordis.patch.yml', 'icon.svg', 'README.md', 'LICENSE', 'screenshots.json', 'assets/screenshots/*.png']) {
  assert.ok(pkg.files.includes(needed), `package.json files[] must include ${needed}`)
}
for (const relative of ['index.js', 'client.js', 'cordis.patch.yml', 'icon.svg', 'README.md', 'README.zh.md', 'LICENSE', 'screenshots.json']) {
  expectFile(relative)
}
assert.equal(pkg.dependencies, undefined, 'the plugin should stay dependency-free')

const patch = text('cordis.patch.yml')
const patchName = patch.match(/^\s*name:\s*['"]?([^'"\s]+)['"]?\s*$/m)?.[1]
assert.equal(patchName, pkg.name, 'cordis.patch.yml must insert the package name')
assert.match(patch, /^\s*- id:\s*\S+/m, 'cordis.patch.yml needs a stable row id')

// Host and client module shapes.
const host = text('index.js')
assert.match(host, /export function apply\s*\(\s*\)\s*\{\s*\}/, 'Host half must stay an empty apply()')
const client = text('client.js')
const loaderId = client.match(/window\.__ModuleLoader__\.load\(\{\s*id:\s*['"]([^'"]+)['"]/)?.[1]
assert.equal(loaderId, pkg.name, 'client loader id must equal the package name')
const requires = Array.from(client.matchAll(/\brequire\(\s*['"]([^'"]+)['"]\s*\)/g), (match) => match[1])
assert.deepEqual(requires, ['react'], 'client.js may require only the host-provided React runtime')
assert.ok(!client.includes('@deepseek-ai/'), 'client code must not load private Harness UI modules')
assert.ok(client.includes("inject: ['slots', 'locale']"))
assert.ok(client.includes("name: 'sidebar.panellist'") && client.includes("name: 'main'"))

// Tiny CSS sanity pass: balanced blocks, no literal UI colors, only documented theme tokens.
const styleStart = client.indexOf('const STYLES = `')
const styleEnd = client.indexOf('`;', styleStart)
assert.ok(styleStart > 0 && styleEnd > styleStart, 'cannot find the STYLES template literal')
const css = client.slice(styleStart + 'const STYLES = `'.length, styleEnd)
let depth = 0
for (const character of css) {
  if (character === '{') depth += 1
  if (character === '}') depth -= 1
  assert.ok(depth >= 0, 'CSS braces close in the wrong order')
}
assert.equal(depth, 0, 'unbalanced CSS braces')
assert.ok(!/#[0-9a-f]{3,8}\b/i.test(css), 'literal hex colors are not allowed in UI CSS')
assert.ok(!/\brgba?\(/i.test(css), 'literal rgb colors are not allowed in UI CSS')
assert.ok(!/url\(/i.test(css), 'UI CSS must not load remote assets')
const allowedHostVars = new Set([
  '--dsh-frame-top-clearance',
  '--dsw-alias-bg-base',
  '--dsw-alias-bg-overlay',
  '--dsw-alias-bg-layer-1',
  '--dsw-alias-bg-layer-2',
  '--dsw-alias-border-l1',
  '--dsw-alias-border-l2',
  '--dsw-alias-brand-primary',
  '--dsw-alias-label-primary',
  '--dsw-alias-label-secondary',
  '--dsw-alias-state-error-primary',
  '--dsw-alias-state-success-primary',
])
for (const [, name] of css.matchAll(/var\((--[a-z0-9-]+)/g)) {
  assert.ok(allowedHostVars.has(name) || name === '--dsh-qt-accent-soft', `unexpected UI variable: ${name}`)
}

// Artwork.
const iconBytes = statSync(file('icon.svg')).size
assert.ok(iconBytes > 0 && iconBytes <= 256 * 1024, 'icon.svg must be within the 256 KiB icon limit')
const icon = text('icon.svg')
assert.match(icon, /<svg\b[^>]*\bwidth="36"[^>]*\bheight="36"[^>]*\bviewBox="0 0 36 36"/, 'icon.svg should use the documented 36x36 canvas')
for (const forbidden of ['<script', '<style', '<foreignObject', '<image', 'onload=']) {
  assert.ok(!icon.includes(forbidden), `icon.svg must not contain ${forbidden}`)
}

// Locale metadata used by the Plugins page and community storefront.
const en = json('locale/en.json')
const zh = json('locale/zh.json')
for (const [locale, data] of [['en', en], ['zh', zh]]) {
  assert.ok(data.meta?.title?.trim(), `${locale} title is required`)
  assert.ok(data.meta?.description?.trim(), `${locale} description is required`)
  assert.equal(data.meta.detail, undefined, 'this bundle intentionally uses the README fallback for its detail view')
  assert.ok(data.meta.description.length <= 1000, `${locale} description should stay concise`)
}

// Root README is the English README; both screenshots and the Chinese translation are packaged.
for (const relative of ['assets/screenshots/tasks-light.png', 'assets/screenshots/tasks-dark.png', 'assets/screenshots/sidebar-entry.png', 'README.zh.md', 'RELEASING.md', 'submission/README.md']) {
  expectFile(relative)
}
assert.ok(text('README.md').includes('assets/screenshots/tasks-light.png'))
assert.ok(text('README.zh.md').includes('assets/screenshots/tasks-dark.png'))

// Storefront screenshots: declared in this repo, relative, inside the repo, real PNGs.
const screenshots = json('screenshots.json')
assert.ok(Array.isArray(screenshots) && screenshots.length >= 1 && screenshots.length <= 8, 'declare 1-8 storefront screenshots')
for (const relative of screenshots) {
  assert.ok(typeof relative === 'string' && !path.isAbsolute(relative) && !relative.split('/').includes('..'), `invalid screenshot path: ${relative}`)
  expectFile(relative)
  const bytes = readFileSync(file(relative))
  assert.deepEqual(Array.from(bytes.subarray(0, 8)), [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a], `${relative} is not a PNG`)
  const width = bytes.readUInt32BE(16)
  const height = bytes.readUInt32BE(20)
  assert.ok(width >= 280 && height >= 280 && width <= 4096 && height <= 4096, `unexpected screenshot size: ${relative} ${width}x${height}`)
  assert.ok(bytes.length <= 2 * 1024 * 1024, `${relative} is larger than expected`)
}
for (const name of readdirSync(file('assets/screenshots'))) {
  assert.ok(screenshots.includes(`assets/screenshots/${name}`), `unlisted screenshot asset: ${name}`)
}

// Submission template stays consistent with the repository metadata.
const repoUrl = pkg.repository?.url ?? ''
const owner = repoUrl.match(/github\.com\/([^/]+)\/dsh-sidebar-tasks(?:\.git)?$/)?.[1]
assert.ok(owner, 'package.json repository.url must point to github.com/<owner>/dsh-sidebar-tasks')
assert.match(repoUrl, /^(?:git\+)?https:\/\/github\.com\//, 'repository.url must be a public https GitHub URL')
const yamlRelative = `submission/data/plugins/${owner}__dsh-sidebar-tasks.yml`
expectFile(yamlRelative)
const submission = text(yamlRelative)
assert.match(submission, new RegExp(`^url: https://github\\.com/${owner}/dsh-sidebar-tasks$`, 'm'))
assert.match(submission, new RegExp(`^name: ${owner}/dsh-sidebar-tasks$`, 'm'))
assert.match(submission, /^category: ui$/m)
assert.match(submission, /^description:\n\s+en: [^\n]+\.\n\s+zh: [^\n]+。$/m, 'submission descriptions must be complete single lines')
assert.ok(!/^#/m.test(submission), 'the catalog YAML must not contain comments')

if (owner === 'OWNER') {
  warnings.push('repository metadata still uses the OWNER placeholder (replace it in package.json and rename/content of the submission YAML before publishing)')
  if (strict && !allowPlaceholder) {
    throw new Error('refusing a strict package check while OWNER placeholders remain; replace them first or set ALLOW_OWNER_PLACEHOLDER=1 for a deliberate dry run')
  }
}

for (const warning of warnings) console.warn(`WARN: ${warning}`)
console.log(`OK: ${pkg.name}@${pkg.version} — ${pkg.license}, ${screenshots.length} screenshots, ${iconBytes} byte icon, DSH ${pkg.engines.dsh}`)
