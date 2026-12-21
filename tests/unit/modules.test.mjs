// Checks that the battle modules stay in step with _data/order.json, which the
// source reader uses, and that each file imports only names other files export.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL('../../' + path, import.meta.url), 'utf8');
const order = Object.keys(JSON.parse(read('_data/order.json')).battle);
const index = read('src/battle/index.js');
const listed = [...index.matchAll(/^export \* from '\.\/([a-z0-9-]+)\.js';$/gm)].map((m) => m[1]);
const names = (text, pattern) =>
  [...text.matchAll(pattern)].flatMap((m) =>
    m[1]
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
  );

test('index.js lists every battle file in the order of order.json', () => {
  assert.deepEqual(listed, order);
});

test('battle files import from index.js only names that some file exports', () => {
  const exported = new Map();
  for (const file of order) {
    for (const name of names(read(`src/battle/${file}.js`), /^export \{([^}]*)\};$/gm)) {
      assert.ok(!exported.has(name), `${name} is exported by ${exported.get(name)} and ${file}`);
      exported.set(name, file);
    }
  }
  for (const file of order) {
    const text = read(`src/battle/${file}.js`);
    for (const name of names(text, /^import \{([^}]*)\} from '\.\/index\.js';$/gm)) {
      assert.ok(exported.has(name), `${file}.js imports ${name}, which no file exports`);
      assert.notEqual(exported.get(name), file, `${file}.js imports its own ${name}`);
    }
  }
});
