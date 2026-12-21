// Checks that the battle and menu modules stay in step with _data/order.json,
// which the source reader uses, and that each file imports only names that
// another file of its group exports.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL('../../' + path, import.meta.url), 'utf8');
const order = JSON.parse(read('_data/order.json'));
const names = (text, pattern) =>
  [...text.matchAll(pattern)].flatMap((m) =>
    m[1]
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
  );

for (const group of ['battle', 'menu']) {
  const files = Object.keys(order[group]);
  test(`src/${group}/index.js lists every file in the order of order.json`, () => {
    const index = read(`src/${group}/index.js`);
    const listed = [...index.matchAll(/^export \* from '\.\/([a-z0-9-]+)\.js';$/gm)].map(
      (m) => m[1],
    );
    assert.deepEqual(listed, files);
  });

  test(`${group} files import from index.js only names that some file exports`, () => {
    const exported = new Map();
    for (const file of files) {
      for (const name of names(read(`src/${group}/${file}.js`), /^export \{([^}]*)\};$/gm)) {
        assert.ok(!exported.has(name), `${name} is exported by ${exported.get(name)} and ${file}`);
        exported.set(name, file);
      }
    }
    for (const file of files) {
      const text = read(`src/${group}/${file}.js`);
      for (const name of names(text, /^import \{([^}]*)\} from '\.\/index\.js';$/gm)) {
        assert.ok(exported.has(name), `${file}.js imports ${name}, which no file exports`);
        assert.notEqual(exported.get(name), file, `${file}.js imports its own ${name}`);
      }
    }
  });
}
