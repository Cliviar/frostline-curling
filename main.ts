import { cpSync, mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { buildDossier, type DossierCaps } from './vendor/makefun-game.ts'

const limits: DossierCaps = {
  text_max_bytes: 163_840,
  screenshots: { max: 4, max_bytes: 262_144 },
  game_max_files: 993,
  game_max_bytes: 50_331_648,
  game_path_max_bytes: 1_000,
}

const destination = process.env.MAKEFUN_OUTPUT_DIR || '/output'
mkdirSync(destination, { recursive: true })

for (const folder of ['game', 'screenshots']) {
  const source = join(import.meta.dirname, folder)
  cpSync(source, join(destination, folder), { recursive: true })
}

const dossier = buildDossier(destination, limits)
writeFileSync(join(destination, 'dossier.json'), dossier)
