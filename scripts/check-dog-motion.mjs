import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

let now = 0, sequence = 0, paused = false;
const timers = new Map();
const figure = () => ({ dataset: {}, style: { setProperty() {} }, dispatchEvent() {} });
const jussi = figure(), mariah = figure();
const stage = { dataset: { inView: 'true' }, querySelector: name => name.endsWith('jussi') ? jussi : mariah };
const motion = { matches: false, addEventListener() {} };
const context = vm.createContext({
  performance: { now: () => now }, Event: class { constructor(type) { this.type = type; } },
  setTimeout: (callback, delay) => { const id = ++sequence; timers.set(id, { callback, delay }); return id; },
  clearTimeout: id => timers.delete(id)
});
vm.runInContext(await readFile(new URL('../bauhaus.js', import.meta.url), 'utf8'), context);
const sync = context.scheduleBookChoreography(stage, motion, () => paused);
assert.equal(jussi.dataset.activity, 'sniff');
assert.equal(mariah.dataset.activity, 'sit');
sync();
assert.equal(timers.size, 1, 'Both dogs must share one scheduler timer');
for (const action of ['sit', 'lie', 'sleep', 'run', 'pee', 'howl', 'happy']) {
  context.performDogActivity(jussi, action);
  assert.equal(jussi.dataset.activity, action);
  assert.equal(timers.size, 1);
}
context.performDogActivity(jussi, 'unknown');
assert.equal(jussi.dataset.activity, 'happy');
paused = true; sync();
assert.equal(timers.size, 0, 'No scheduling while the page/modal pauses the scene');
context.performDogActivity(mariah, 'sleep');
assert.equal(mariah.dataset.emotion, 'asleep');
assert.equal(timers.size, 0);
paused = false; motion.matches = true; sync();
context.performDogActivity(jussi, 'sit');
assert.equal(timers.size, 0, 'Reduced motion must permit static poses without background timers');
motion.matches = false; stage.dataset.inView = 'false'; sync();
assert.equal(timers.size, 0, 'No scheduling outside the viewport');
stage.dataset.inView = 'true'; sync();
assert.equal(timers.size, 1);
now = 100_000;
const timer = [...timers.values()][0]; timers.clear(); timer.callback();
assert.equal(timers.size, 1, 'Resuming after a long pause must not create parallel timers');
for (const who of ['jussi', 'mariah']) {
  const svg = context.makeBookPerformer(who);
  for (const part of ['dog-torso', 'dog-head', 'dog-front', 'dog-hind', 'dog-tail', 'dog-dream', 'dog-pee', 'dog-howl-rings']) assert.ok(svg.includes(part));
  assert.equal((svg.match(/class="dog-pupil"/g) || []).length, 2);
  assert.ok(svg.includes('class="dog-hat"'));
  assert.ok((svg.match(/<(?:path|g|ellipse|circle|text)\b/g) || []).length < 100, 'Keep each dog a small SVG rig');
}
assert.notEqual(context.makeBookPerformer('jussi'), context.makeBookPerformer('mariah'));

// Three taps are counted independently, without adding a timer or requiring mouse click detail.
let tapTime = 0;
const creamTap = context.createDogHatGesture(() => tapTime);
const blackTap = context.createDogHatGesture(() => tapTime);
assert.equal(creamTap(), false);
assert.equal(blackTap(), false);
tapTime = 450; assert.equal(creamTap(), false);
tapTime = 900; assert.equal(creamTap(), true);
assert.equal(blackTap(), false);
tapTime = 1200; assert.equal(blackTap(), true);
tapTime = 4000; assert.equal(creamTap(), false);
tapTime = 6000; assert.equal(creamTap(), false, 'Slow separate clicks do not count as a triple tap');
tapTime = 6400; assert.equal(creamTap(), false);
tapTime = 6800; assert.equal(creamTap(), true);

const frames = new Map(), windowEvents = new Map(), documentEvents = new Map(), stageEvents = new Map();
let frameId = 0, scenePaused = false;
const watchingDog = mirrored => {
  const values = new Map();
  return { values, style: {setProperty: (name, value) => values.set(name, value)}, querySelector: () => ({getScreenCTM: () => ({inverse: () => ({mirrored})})}) };
};
const creamEyes = watchingDog(false), blackEyes = watchingDog(true);
const gazeStage = {dataset: {inView: 'true'}, querySelectorAll: () => [creamEyes, blackEyes], addEventListener: (name, fn) => stageEvents.set(name, fn)};
const gazeMotion = {matches: false, addEventListener() {}};
context.window = {addEventListener: (name, fn) => windowEvents.set(name, fn)};
context.document = {hidden: false, documentElement: {classList: {contains: () => scenePaused}}, addEventListener: (name, fn) => documentEvents.set(name, fn)};
context.DOMPoint = class {
  constructor(x, y) { this.x = x; this.y = y; }
  matrixTransform(matrix) { return {x: matrix.mirrored ? 278 - this.x : this.x, y: this.y}; }
};
context.requestAnimationFrame = callback => {frames.set(++frameId, callback); return frameId;};
context.cancelAnimationFrame = id => frames.delete(id);
context.initDogGaze(gazeStage, gazeMotion);
assert.equal(frames.size, 0, 'Gaze does no work until a pointer event');
const move = windowEvents.get('pointermove');
const pointer = {clientX: 300, clientY: 120, pointerType: 'mouse'};
move(pointer); move(pointer); move(pointer);
assert.equal(frames.size, 1, 'Coalesce pointer events into one frame for both dogs');
const draw = [...frames.values()][0]; frames.clear(); draw();
assert.equal(frames.size, 0, 'Gaze must not schedule an idle loop');
assert.ok(parseFloat(creamEyes.values.get('--gaze-x')) > 0);
assert.ok(parseFloat(blackEyes.values.get('--gaze-x')) < 0, 'Convert the pointer into each mirrored head’s own coordinates');
assert.ok(Math.abs(parseFloat(creamEyes.values.get('--gaze-x'))) <= 2.2);
assert.ok(Math.abs(parseFloat(creamEyes.values.get('--gaze-y'))) <= 1.8);
for (const disabled of ['motion', 'offscreen', 'hidden', 'modal']) {
  gazeMotion.matches = disabled === 'motion';
  gazeStage.dataset.inView = disabled === 'offscreen' ? 'false' : 'true';
  context.document.hidden = disabled === 'hidden';
  scenePaused = disabled === 'modal';
  move(pointer);
  assert.equal(frames.size, 0, disabled);
}
gazeMotion.matches = false; gazeStage.dataset.inView = 'true'; context.document.hidden = false; scenePaused = false;
move({...pointer, pointerType: 'touch'});
assert.equal(frames.size, 0, 'Do not follow touch scrolling');
stageEvents.get('pointerdown')({...pointer, pointerType: 'touch'});
assert.equal(frames.size, 1, 'A tap can direct the gaze on a phone');
documentEvents.get('visibilitychange')();
assert.equal(frames.size, 0);
assert.equal(creamEyes.values.get('--gaze-x'), '0px');
console.log('Dog actions, different rigs, single timer, pause/resume, offscreen and reduced-motion behavior verified.');
console.log('Two round eyes per dog, independent triple taps, mirrored gaze, event coalescing and touch behavior verified.');
