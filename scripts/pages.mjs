import { cp, mkdir, writeFile } from 'node:fs/promises';
import { assemble } from './assemble.mjs';
import { reader } from './reader.mjs';

const dir = 'dist/pages';
const files = await assemble({ web: true });
files['reader.html'] = await reader();
await mkdir(dir, { recursive: true });
await cp('lib', dir + '/lib', { recursive: true });
await cp('assets', dir + '/assets', { recursive: true });
for (const [name, text] of Object.entries(files)) await writeFile(dir + '/' + name, text);
console.log('GitHub Pages files written to ' + dir);
