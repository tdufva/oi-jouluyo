import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';

const root = new URL('../', import.meta.url);
const [languageSource, app, archive] = await Promise.all(
  ['site-language.js', 'app.js', 'archive.js'].map(file => readFile(new URL(file, root), 'utf8')),
);
const cases = [
  {languages: ['fi-FI'], expected: 'fi'},
  {languages: ['sv-SE'], expected: 'sv'},
  {languages: ['sv-FI', 'fi-FI'], expected: 'sv'},
  {languages: ['fi', 'sv'], expected: 'fi'},
  {languages: ['en-GB', 'sv', 'fi'], expected: 'sv'},
  {languages: ['SV-fi'], expected: 'sv'},
  {languages: [], language: 'sv-FI', expected: 'sv'},
  {languages: undefined, language: 'sv', expected: 'sv'},
  {languages: ['en-US'], expected: 'fi'},
  {languages: [], expected: 'fi'},
  {languages: ['sv'], saved: 'fi', expected: 'fi'},
  {languages: ['fi'], saved: 'sv', expected: 'sv'},
  {languages: ['sv'], saved: 'invalid', expected: 'sv'},
  {languages: ['sv'], saved: 'fi', search: '?lang=sv', expected: 'sv'},
  {languages: ['fi'], saved: 'sv', search: '?lang=fi', expected: 'fi'},
  {languages: ['sv'], search: '?lang=en', expected: 'sv'},
  {languages: ['sv'], blocked: true, expected: 'sv'},
];

function makeContext(options = {}, document = {getElementById: () => ({open: false})}) {
  const saved = new Map(options.saved ? [['on-lang', options.saved]] : []);
  let writes = 0;
  const location = {};
  const navigate = value => {
    const url = new URL(value, location.href || 'https://ohelga.blog/');
    Object.assign(location, {href: url.href, search: url.search, origin: url.origin});
  };
  navigate(`https://ohelga.blog/${options.search || ''}${options.hash || ''}`);
  const context = vm.createContext({
    URL, URLSearchParams, location, document,
    navigator: {languages: options.languages, language: options.language},
    localStorage: {
      getItem: key => {if (options.blocked) throw new Error('Storage unavailable'); return saved.get(key) ?? null;},
      setItem: (key, value) => {if (options.blocked) throw new Error('Storage unavailable'); writes++; saved.set(key, value);},
    },
    history: {replaceState: (_state, _title, url) => navigate(url)},
  });
  vm.runInContext(languageSource, context);
  return {context, saved, writes: () => writes};
}

for (const options of cases) {
  const {context, writes} = makeContext(options);
  vm.runInContext(app.slice(app.indexOf('let lang ='), app.indexOf('const localPreview =')), context);
  assert.equal(vm.runInContext('lang', context), options.expected, JSON.stringify(options));
  assert.equal(writes(), 0, 'Detecting a browser language must not overwrite an explicit preference');
}

// Exercise the real calendar buttons, including an existing language in a shared door URL.
for (const blocked of [false, true]) {
  const buttons = ['fi', 'sv'].map(lang => ({dataset: {lang}}));
  const state = makeContext({languages: ['fi'], saved: 'fi', search: '?lang=fi&luukku=1', hash: '#calendar', blocked}, {
    getElementById: () => ({open: false}), querySelectorAll: () => buttons,
  });
  vm.runInContext(app.slice(app.indexOf('let lang ='), app.indexOf('const localPreview =')), state.context);
  vm.runInContext('let renders = 0; function render() { renders++; }', state.context);
  const start = app.indexOf("document.querySelectorAll('.lang').forEach(button => button.onclick");
  vm.runInContext(app.slice(start, app.indexOf("\n$('preview').onchange", start)), state.context);
  buttons[1].onclick();
  assert.equal(vm.runInContext('lang', state.context), 'sv');
  assert.equal(vm.runInContext('renders', state.context), 1);
  assert.equal(state.context.location.href, 'https://ohelga.blog/?lang=sv&luukku=1#calendar');
  assert.equal(vm.runInContext('siteLanguage.initial()', state.context), 'sv');
  if (!blocked) assert.equal(state.saved.get('on-lang'), 'sv');
}

// Exercise the full archive script with browser detection and real button handlers.
const attributes = () => ({setAttribute(name, value) {this[name] = value;}});
const navLabel = {dataset: {i18n: 'calendar'}, textContent: ''};
const buttons = ['fi', 'sv'].map(lang => ({...attributes(), dataset: {lang}, addEventListener(_type, fn) {this.click = fn;}}));
const links = ['https://ohelga.blog/avsnitt/?year=2025', 'https://example.com/', 'https://ohelga.blog/assets/audio.m4a', '#archive-main']
  .map(href => ({href, getAttribute: () => href}));
const document = {
  documentElement: {lang: 'fi'}, getElementById: () => null,
  querySelectorAll: selector => ({'[data-i18n]': [navLabel], '[data-lang]': buttons, 'a[href]': links}[selector] || []),
};
const state = makeContext({languages: ['sv-FI']}, document);
vm.runInContext(archive, state.context);
assert.equal(document.documentElement.lang, 'sv');
assert.equal(navLabel.textContent, 'Julkalender');
assert.equal(buttons[1]['aria-pressed'], 'true');
assert.equal(links[0].href, 'https://ohelga.blog/avsnitt/?year=2025&lang=sv');
assert.equal(links[1].href, 'https://example.com/');
assert.equal(links[2].href, 'https://ohelga.blog/assets/audio.m4a');
assert.equal(links[3].href, '#archive-main');
assert.equal(state.writes(), 0);
buttons[0].click();
assert.equal(document.documentElement.lang, 'fi');
assert.equal(navLabel.textContent, 'Joulukalenteri');
assert.equal(buttons[0]['aria-pressed'], 'true');
assert.equal(state.saved.get('on-lang'), 'fi');
assert.equal(links[0].href, 'https://ohelga.blog/avsnitt/?year=2025&lang=fi');
assert.equal(state.context.location.search, '?lang=fi');
console.log('Browser fi/sv variants, preference order, fallback, unavailable storage, calendar buttons/reload and archive navigation verified.');
