import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';

const source = name => readFile(new URL('../' + name, import.meta.url), 'utf8');
const [access, eve, eggs, ambience, html] = await Promise.all(
  ['calendar-access.js', 'christmas-eve.js', 'house-eggs.js', 'ambience.js', 'index.html'].map(source)
);
const scripts = ['calendar-access.js', 'christmas-eve.js', 'house-eggs.js', 'ambience.js'];
const order = scripts.map(name => html.indexOf('src="' + name));
assert.ok(order.every((pos, i) => pos >= 0 && (!i || pos > order[i - 1])));

let now = Date.parse('2026-12-23T21:59:59.999Z');
class Clock extends Date { constructor(value = now) { super(value); } }
function environment(hostname) {
  const document = new EventTarget();
  const classes = new Set();
  document.documentElement = {lang: 'fi', classList: {
    toggle: (cls, on) => on ? classes.add(cls) : classes.delete(cls)
  }};
  const context = vm.createContext({document, Date: Clock, URLSearchParams, location: {hostname, search: '?aatto=1'}});
  vm.runInContext(access + '\n' + eve, context);
  return {context, document, classes, active: () => vm.runInContext('christmasEve.active', context)};
}
const local = environment('localhost');
assert.equal(local.active(), true);
assert.equal(vm.runInContext('calendarAccess.available(24)', local.context), false);
assert.equal(environment('www.ohelga.blog').active(), false);
assert.equal(environment('tdufva.github.io').active(), false);
const {context, document, classes, active} = environment('ohelga.blog');
assert.equal(active(), false);

// Drive the real handlers and snow loop, recording only the positions painted.
const nodes = new Map(), frames = new Set();
let y, tiles = 0, scene;
const noop = () => {};
const pen = new Proxy({
  translate: (x, v) => { if (y === undefined) y = v; },
  createRadialGradient: () => ({addColorStop: noop})
}, {get: (obj, key) => obj[key] ?? noop});
function node(id) {
  if (!nodes.has(id)) nodes.set(id, Object.assign(new EventTarget(), {
    id, dataset: {}, style: {setProperty: noop}, setAttribute: noop,
    classList: {add: noop, remove: noop}, getBoundingClientRect: () => ({top: 180}),
    closest: node, append: el => {scene = el;}, remove: () => {scene = undefined;},
    getContext: () => pen
  }));
  return nodes.get(id);
}
node('rose-window').parentElement = node('roof');
node('chimney-egg').parentElement = node('chimney');
Object.assign(document, {getElementById: node, querySelector: node, querySelectorAll: () => [],
  createElement: tag => tag === 'canvas' ? node('tile' + tiles++) : node('scene')});
Object.assign(context, {
  Math: Object.assign(Object.create(Math), {random: () => .5}),
  window: {innerWidth: 390, innerHeight: 844, addEventListener: noop, matchMedia: () => new EventTarget()},
  MutationObserver: class {observe() {}}, Path2D: class {lineTo() {} closePath() {}},
  performance: {now: () => now}, setTimeout: noop, clearTimeout: noop,
  makeBauhausTree: noop, initBookPerformers: noop, scheduleBookChoreography: () => noop,
  createKleeSnowSprites: () => Array(80), drawKleeSnowflake: noop,
  requestAnimationFrame: fn => {frames.add(fn); return fn;}, cancelAnimationFrame: fn => frames.delete(fn)
});
vm.runInContext(eggs + '\n' + ambience, context);
const tap = id => node(id).dispatchEvent(new Event('click'));
const render = () => document.dispatchEvent(new Event('calendar-language'));
const step = () => {
  assert.equal(frames.size, 1);
  const [draw] = frames;
  frames.clear();
  y = undefined;
  draw(now += 16.67);
  return y;
};
tap('chimney-egg');
assert.match(scene.className, /egg-gift/);
now++;
render();
assert.ok(active() && classes.has('christmas-eve'));
assert.equal(tiles, 80);
tap('chimney-egg');
assert.match(scene.className, /eve-boots/);
tap('chimney-egg');
assert.match(scene.className, /egg-gift/);
document.documentElement.lang = 'sv';
render();
tap('sky-star');
assert.match(scene.className, /eve-flight/);
assert.match(node('rose-window-status').textContent, /Hundarna/);
tap('rose-window');
assert.match(scene.className, /eve-clock/);
assert.equal(scene.innerHTML.match(/class="eve-tick"/g).length, 24);
for (let i = 0; i < 100; i++) step();
const ascending = step();
assert.ok(step() < ascending);
for (let i = 0; i < 200; i++) step();
const falling = step();
assert.ok(step() > falling);
assert.equal(tiles, 80, 'Reuse printed snow across frames and language changes');
node('snow-enabled').onchange({target: {checked: false}});
assert.equal(frames.size, 0);
now = Date.parse('2026-12-24T21:59:59.999Z');
render();
assert.equal(active(), true);
tap('sky-star');
assert.match(scene.className, /egg-comet/);
tap('sky-star');
assert.match(scene.className, /eve-flight/);
now++;
render();
assert.ok(!active() && !classes.has('christmas-eve'));
assert.equal(scene, undefined);
assert.equal(frames.size, 0);
tap('chimney-egg');
assert.match(scene.className, /egg-gift/);
console.log('Helsinki Christmas Eve boundaries, local preview, three surprises, regular scenes and snow verified.');
