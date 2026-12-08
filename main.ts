import {cpSync, mkdirSync, readdirSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {buildDossier} from './vendor/makefun-game.ts';

const root = fileURLToPath(new URL('.', import.meta.url));
const output = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const photos = readdirSync(join(root,'screenshots'));
for (const name of ['1-kickoff.jpg', '2-flight.jpg', '3-whistle.jpg']) {
  if (!photos.includes(name)) throw Error('Missing match photograph: ' + name);
}
if (photos.length < 3 || photos.length > 4) throw Error('Brassline Cup needs three or four match photographs');
mkdirSync(output,{recursive:true});
for (const folder of ['game','screenshots']) cpSync(join(root,folder), join(output,folder), {recursive:true});
const dossier = buildDossier(output, {text_max_bytes:163840, screenshots:{max:4,max_bytes:262144}, game_max_files:993, game_max_bytes:50331648, game_path_max_bytes:1000});
writeFileSync(join(output,'dossier.json'),dossier);
