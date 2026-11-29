import {readFile, writeFile} from 'node:fs/promises';
import vm from 'node:vm';
const root = new URL('../', import.meta.url);
const context = vm.createContext({});
vm.runInContext(await readFile(new URL('calendar-design.js', root), 'utf8'), context);
const design = vm.runInContext('calendarDesign', context);
const themes = {};
for (let day = 1; day <= 24; day++) {
  const entry = JSON.parse(await readFile(new URL('luukut/' + String(day).padStart(2, '0') + '.json', root), 'utf8'));
  themes[day] = design.split(entry.fi.teema || entry.sv.teema);
}
await writeFile(new URL('luukut/teemat.json', root), JSON.stringify(themes, null, 2) + '\n');
let html = await readFile(new URL('index.html', root), 'utf8');
const opening = '<div id="doors" class="doors">';
const start = html.indexOf(opening) + opening.length;
const end = html.indexOf('</div>', start);
if (start < opening.length || end === -1) throw new Error('Door container missing');
const content = html.slice(start, end);
const buttons = new Map([...content.matchAll(/<button\b[^>]*\bdata-day="(\d+)"[\s\S]*?<\/button>/g)].map(match => [Number(match[1]), match[0]]));
if (buttons.size !== 24) throw new Error('Expected 24 existing doors');
const relief = content.match(/<button\b[^>]*\bid="winter-window"[\s\S]*?<\/button>/)?.[0];
if (!relief) throw new Error('Keep the interactive facade window');
const escape = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ordered = design.order.map((day, slot) => {
  let button = buttons.get(day);
  button = button.replace(/\bdoor-bay\b/g, '').replace(/<span class="bay-rail"[^>]*><\/span>/g, '');
  if (slot === 22) {
    button = button.replace('class="door ', 'class="door door-bay ');
    button = button.replace('</button>', '<span class="bay-rail" aria-hidden="true"></span></button>');
  }
  button = button.replace(/\sdata-themes="[^"]*"/g, '').replace(/\sdata-theme-color="[^"]*"/g, '');
  button = button.replace(' data-day=', ' data-themes="' + escape(themes[day].join(', ')) + '" data-theme-color="' + design.color(themes[day][0] || 'Toivo') + '" data-day=');
  button = button.replace(/style="([^"]*)"/, (_, style) => 'style="' + style.replace(/--theme-[^:;]+:[^;]*;?/g, '').replace(/;+/g, ';').replace(/;$/, '') + ';' + design.style(themes[day]) + '"');
  return button.replace(/class="([^"]*)"/, (_, classes) => 'class="' + classes.trim().split(/\s+/).join(' ') + '"');
}).join('');
html = html.slice(0, start) + ordered + relief + html.slice(end);
await writeFile(new URL('index.html', root), html);
console.log('Synced 24 fixed door positions and theme colours; 24 remains the portal.');
