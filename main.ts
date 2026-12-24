import { cpSync, mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { buildDossier } from './vendor/makefun-game.ts'

const outputDir = process.env.MAKEFUN_OUTPUT_DIR || process.env.OUTPUT_DIR || '/output'
mkdirSync(outputDir, { recursive: true })
cpSync(new URL('./game/', import.meta.url), join(outputDir, 'game'), { recursive: true })
cpSync(new URL('./screenshots/', import.meta.url), join(outputDir, 'screenshots'), {
  recursive: true
})

writeFileSync(join(outputDir, 'dossier.json'), buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648
}))
