const hljs = require('highlight.js/lib/core');
for (const [lang, lib] of [
  ['js', require('highlight.js/lib/languages/javascript')],
  ['css', require('highlight.js/lib/languages/css')],
  ['html', require('highlight.js/lib/languages/xml')],
  ['json', require('highlight.js/lib/languages/json')],
])
  hljs.registerLanguage(lang, lib);
window.syntax = (source, language) =>
  hljs.highlight(source, { language, ignoreIllegals: true }).value;
