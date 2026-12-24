import { buildDossier } from './vendor/makefun-game.ts';
import { cp, mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const outputDir = process.env.MAKEFUN_OUTPUT_DIR || process.env.OUTPUT_DIR || '/output';
await mkdir(outputDir, { recursive: true });
await cp(new URL('./game/', import.meta.url), join(outputDir, 'game'), { recursive: true });
await cp(new URL('./screenshots/', import.meta.url), join(outputDir, 'screenshots'), {
  recursive: true
});

const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648
};
const dossier = await buildDossier(outputDir, caps);
await writeFile(join(outputDir, 'dossier.json'), dossier);
