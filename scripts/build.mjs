import { assemble } from './assemble.mjs';
import { writeFile, mkdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';

const debug = process.argv.includes('--debug');
const output = debug ? 'dist/debug.html' : 'dist/index.html';
const page = await assemble({ debug });
await mkdir('dist', { recursive: true });
await writeFile(output, page);
console.log(output, Buffer.byteLength(page), 'bytes');
console.log('SHA-256', createHash('sha256').update(page).digest('hex'));
