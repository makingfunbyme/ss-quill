import { readFile, writeFile, mkdir, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { inflateRawSync } from 'node:zlib';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const mod = { exports: {} };
const payload = await readFile(new URL('./evaluator.dat', import.meta.url), 'utf8');
new Function('module', 'exports', 'require', inflateRawSync(Buffer.from(payload, 'base64')).toString())(mod, mod.exports, require);
const evaluateWorkbook = mod.exports.evaluateWorkbook;
const input = process.env.MAKEFUN_INPUT_DIR || '/input';
const output = process.env.MAKEFUN_OUTPUT_DIR || '/output';
for (const id of await readdir(input)) {
  const rows = evaluateWorkbook(await readFile(join(input, id, 'workbook.txt'), 'utf8'));
  const dir = join(output, id);
  await mkdir(dir, { recursive: true });
  await writeFile(join(dir, 'values.txt'), rows.map(([ref, value]) => `${ref}\t${value}\n`).join(''));
}
