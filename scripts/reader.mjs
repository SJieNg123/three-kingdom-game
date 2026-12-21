import { readFile } from 'node:fs/promises';

const read = (path) => readFile(path, 'utf8');
export async function reader() {
  const { sections, other } = JSON.parse(await read('_data/reader.json'));
  const order = JSON.parse(await read('_data/order.json'));
  const files = [];
  let group;
  function add(file, label) {
    files.push({ file, label, group });
  }
  for (const [dir, items] of Object.entries(order)) {
    for (const [name, label] of Object.entries(items)) {
      group = sections[name] ?? group;
      add('src/' + dir + '/' + name + '.js', label);
    }
  }
  for (const [title, items] of Object.entries(other)) {
    group = title;
    for (const [file, label] of Object.entries(items)) add(file, label);
  }
  await Promise.all(
    files.map(async (f) => {
      f.text = await read(f.file);
    }),
  );
  const syntax = await read('lib/highlight.min.js');
  const script = (js) => js.replace(/<\/script/gi, '<\\/script');
  const app = script(await read('reader/view.js'));
  const style = await read('reader/style.css');
  const license = await read('licenses/Highlight.txt');
  return (await read('reader/template.html'))
    .replace('/* READER_STYLE */', () => style)
    .replace('/* READER_APP */', () => app)
    .replace('<!-- SYNTAX_LIB -->', () => '<script>' + script(syntax) + '</script>')
    .replace('SYNTAX_LICENSE', () => license)
    .replace('SOURCE_DATA', () => JSON.stringify(files).replaceAll('<', '\\u003c'));
}
