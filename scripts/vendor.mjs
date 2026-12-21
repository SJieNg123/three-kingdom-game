import { build } from 'esbuild';
import { copyFile, mkdir } from 'node:fs/promises';

// Pages builds directly from main, without a Node.js installation.
await mkdir('lib', { recursive: true });
await copyFile('node_modules/three/build/three.module.min.js', 'lib/three.module.min.js');
await build({
  entryPoints: ['reader/highlight.cjs'],
  bundle: true,
  minify: true,
  outfile: 'lib/highlight.min.js',
});
