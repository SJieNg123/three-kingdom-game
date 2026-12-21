import { build } from 'esbuild';
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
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

export async function assemble({ debug = false, test = '', web = false } = {}) {
  let code = program('battle', debug);
  if (test) {
    // Freeze rendering and fix only the battle seed in the isolated test page.
    code = code
      .replaceAll('requestAnimationFrame(frame)', 'void 0')
      .replace(/seed\s*=\s*\(Math\.random\(\)\s*\*\s*4294967296\)\s*>>>\s*0/, 'seed=42002');
    if (!code.includes('seed=42002')) throw Error('Cannot set deterministic test seed');
    code += '\n' + test;
  }
  let battle;
  if (web) {
    // Keep the native module's initialization rules identical to battle.liquid.
    const imported = "import * as T from 'three';";
    battle =
      "import * as T from './lib/three.module.min.js';\nwindow.mountBattle=function(){\n" +
      insert(code, imported, '') +
      '\n}';
  } else {
    mkdirSync(new URL('../dist/', import.meta.url), { recursive: true });
    const entry = test ? 'dist/test-game.js' : debug ? 'dist/debug-game.js' : 'dist/game.js';
    writeFileSync(new URL('../' + entry, import.meta.url), code);
    const result = await build({
      entryPoints: [entry],
      absWorkingDir: root,
      bundle: true,
      minify: !debug,
      write: false,
      outfile: 'bundle.js',
      charset: debug ? 'utf8' : 'ascii',
    });
    battle = 'window.mountBattle=function(){\n' + result.outputFiles[0].text + '\n}';
  }
  const menu = '(()=>{\n' + program('menu', debug) + '})()\n';
  const css = read('src/ui/battle.css') + read('src/ui/screens.css');
  const script = (js) => '<script>' + js.replace(/<\/script/gi, '<\\/script') + '</script>';
  let page = read('src/ui/page.html');
  page = insert(page, 'LIBLICENSE', read('licenses/YujiBoku.txt') + read('licenses/Three.txt'));
  page = insert(page, '/* STYLES */', css);
  page = insert(page, '<!-- MENU -->', read('src/ui/menu.html'));
  if (web) {
    // Keep the same bootstrap order as the standalone build.
    const html = insert(
      page.replace(/<style>[^]*?<\/style>/, '<link rel="stylesheet" href="game.css">'),
      '<!-- SCRIPTS -->',
      '<script type="module" src="battle.js"></script><script type="module" src="menu.js"></script>',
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
