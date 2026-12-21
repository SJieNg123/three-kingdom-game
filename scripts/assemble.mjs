import { build } from 'esbuild';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { posix } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = (file) => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const order = JSON.parse(read('_data/order.json'));
const mime = { webp: 'image/webp', jpg: 'image/jpeg', woff: 'font/woff' };

// Both programs intentionally share state between their respective files.
// Keep initialization order explicit. Do not evaluate a fragment on its own.
function program(group, debug) {
  return Object.keys(order[group])
    .map((name) => {
      const file = 'src/' + group + '/' + name + '.js';
      const text = read(file);
      return (
        (debug ? '\n// ---- ' + file + ' ----\n' : '') + text + (text.endsWith('\n') ? '' : '\n')
      );
    })
    .join('');
}

function embedAssets(text) {
  return text.replace(/assets\/[a-z0-9-]+\.(webp|jpg|woff)/g, (file, ext) => {
    const data = readFileSync(new URL('../' + file, import.meta.url)).toString('base64');
    return 'data:' + mime[ext] + ';base64,' + data;
  });
}

// Use callbacks for replacement. JavaScript code can contain $& and $' literals.
function insert(text, token, content) {
  if (text.split(token).length !== 2) throw Error('Missing or repeated template marker ' + token);
  return text.replace(token, () => content);
}

const battleDir = fileURLToPath(new URL('../src/battle/', import.meta.url));
// Where the test server serves three.js for the unbundled strict build.
const THREE = './node_modules/three/build/three.module.min.js';

// esbuild bundles three.js and src/core into one script. Bundling turns top-level
// let and const into var, so reading a name before its declaration runs yields
// undefined instead of throwing.
async function bundle(code, debug) {
  const result = await build({
    stdin: { contents: code, resolveDir: battleDir, sourcefile: 'battle.js', loader: 'js' },
    absWorkingDir: root,
    bundle: true,
    minify: !debug,
    write: false,
    charset: debug ? 'utf8' : 'ascii',
  });
  return 'window.mountBattle=function(){\n' + result.outputFiles[0].text + '\n}';
}

// The strict build runs the battle as an unbundled native module, where an
// out-of-order initialization throws. Tests use it to catch such mistakes.
// Imports move above the mount function and point at files the test server
// serves from the project root.
function native(code) {
  const imports = [];
  const body = code.replace(/^import\b[^;]*?\sfrom\s*'([^']+)';\n?/gm, (all, spec) => {
    const target = spec === 'three' ? THREE : './' + posix.join('src/battle', spec);
    imports.push(all.replace("'" + spec + "'", "'" + target + "'"));
    return '';
  });
  if (/^import\b/m.test(body)) throw Error('Unrecognized import in battle files');
  return imports.join('') + 'window.mountBattle=function(){\n' + body + '\n}';
}

export async function assemble({ debug = false, test = '', web = false, strict = false } = {}) {
  let code = program('battle', debug);
  if (test) {
    // Freeze rendering and fix the battle seed in the isolated test page.
    const frozen = code.replaceAll('requestAnimationFrame(frame)', 'void 0');
    if (frozen === code) throw Error('Cannot freeze the render loop');
    code = frozen + '\nrng.fixed = 42002;\n' + test;
  }
  const battle = strict ? native(code) : await bundle(code, debug);
  const menu = '(()=>{\n' + program('menu', debug) + '})()\n';
  const css = read('src/ui/battle.css') + read('src/ui/screens.css');
  const script = (js) => '<script>' + js.replace(/<\/script/gi, '<\\/script') + '</script>';
  let page = read('src/ui/page.html');
  page = insert(page, 'LIBLICENSE', read('licenses/YujiBoku.txt') + read('licenses/Three.txt'));
  page = insert(page, '/* STYLES */', css);
  page = insert(page, '<!-- MENU -->', read('src/ui/menu.html'));
  if (web || strict) {
    // Keep the same bootstrap order as the standalone build. Query strings with
    // a content hash make browsers fetch changed files after each deploy.
    const v = (text) => '?v=' + createHash('sha256').update(text).digest('hex').slice(0, 12);
    const html = insert(
      page.replace(
        /<style>[^]*?<\/style>/,
        '<link rel="stylesheet" href="game.css' + v(css) + '">',
      ),
      '<!-- SCRIPTS -->',
      // Unbundled modules import three by name, which an import map resolves. The
      // flag makes src/state/game.js throw on values read before they are set.
      (strict
        ? '<script type="importmap">' +
          JSON.stringify({ imports: { three: THREE } }) +
          '</script><script>globalThis.__CHIXIA_STRICT_STATE__ = true</script>'
        : '') +
        '<script type="module" src="battle.js' +
        v(battle) +
        '"></script><script type="module" src="menu.js' +
        v(menu) +
        '"></script>',
    );
    return {
      'index.html': html,
      'game.css': css,
      'battle.js': battle,
      'menu.js': menu,
    };
  }
  page = embedAssets(page);
  return insert(page, '<!-- SCRIPTS -->', script(battle) + script(menu));
}
