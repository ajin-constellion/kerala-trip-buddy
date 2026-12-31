import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { gzipSync } from 'node:zlib'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const engineDir = join(root, 'wasm', 'intro_engine')
const outFile = join(root, 'public', 'wasm', 'intro_engine.wasm')

function findBlood() {
  const probe = spawnSync('blood', ['--version'], { stdio: 'ignore' })
  if (!probe.error && probe.status === 0) return 'blood'

  const localAppData = process.env.LOCALAPPDATA || join(process.env.USERPROFILE || '', 'AppData', 'Local')
  const installed = join(localAppData, 'Programs', 'Blood', 'bin', 'blood.exe')
  if (existsSync(installed)) return installed

  throw new Error(
    'Blood compiler not found. Install Blood v0.0.28 (see https://github.com/anomalyco/blood) or add `blood` to PATH.',
  )
}

const blood = findBlood()
const env = { ...process.env }

if (process.platform === 'win32') {
  const llvmBin = 'C:\\Program Files\\LLVM\\bin'
  if (existsSync(llvmBin)) {
    env.PATH = `${llvmBin}${process.env.PATH ? `;${process.env.PATH}` : ''}`
  }
  if (!existsSync(join(llvmBin, 'wasm-ld.exe'))) {
    throw new Error('wasm-ld.exe not found in C:\\Program Files\\LLVM\\bin (needed for wasm32 linking).')
  }
}

mkdirSync(dirname(outFile), { recursive: true })

const args = [
  'build',
  'ktb.intro.root',
  '--target',
  'wasm32-unknown-unknown',
  '--emit',
  'cdylib',
  '-o',
  outFile,
]

console.log(`[build:wasm] ${blood} ${args.join(' ')}`)
const result = spawnSync(blood, args, { cwd: engineDir, env, stdio: 'inherit' })

if (result.error) {
  throw new Error(`Failed to invoke Blood compiler: ${result.error.message}`)
}
if (result.status !== 0) {
  throw new Error(`Blood wasm build failed with exit code ${result.status}`)
}
if (!existsSync(outFile)) {
  throw new Error(`Blood build succeeded but did not produce ${outFile}`)
}

const wasm = readFileSync(outFile)
const gz = gzipSync(wasm, { level: 9 })
console.log(`[build:wasm] wrote ${outFile} (${wasm.byteLength} raw bytes, ${gz.byteLength} gzipped bytes)`)
