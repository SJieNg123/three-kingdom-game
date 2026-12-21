import { build } from 'esbuild';
import { mkdir } from 'node:fs/promises';

// The source reader inlines this highlight.js build. three.js is bundled from
// node_modules at build time and needs no vendored copy.
await mkdir('lib', { recursive: true });
await build({
  entryPoints: ['reader/highlight.cjs'],
  bundle: true,
  minify: true,
  outfile: 'lib/highlight.min.js',
});
