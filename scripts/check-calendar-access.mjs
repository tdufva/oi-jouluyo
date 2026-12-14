import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';

const root = new URL('../', import.meta.url);
const accessSource = await readFile(new URL('calendar-access.js', root), 'utf8');
const app = await readFile(new URL('app.js', root), 'utf8');
const accessContext = vm.createContext({Intl, Date});
vm.runInContext(accessSource, accessContext);
const access = vm.runInContext('calendarAccess', accessContext);
const before = new Date('2026-11-30T21:59:59.999Z');
const first = new Date('2026-11-30T22:00:00.000Z');
assert.equal(access.dateKey(before), 20261130);
assert.equal(access.dateKey(first), 20261201);
assert.equal(access.available(1, before), false);
assert.equal(access.available(1, first), true);
assert.equal(access.available(2, first), false);
assert.equal(access.untilMidnight(before), 1);
assert.equal(access.untilMidnight(first), 24 * 60 * 60 * 1000);
assert.equal(access.untilMidnight(new Date('2026-03-29T00:00:00+02:00')), 23 * 60 * 60 * 1000);
assert.equal(access.untilMidnight(new Date('2026-10-25T00:00:00+03:00')), 25 * 60 * 60 * 1000);
for (let today = 1; today <= 24; today++) {
  const date = new Date(`2026-12-${String(today).padStart(2, '0')}T00:00:00+02:00`);
  for (let day = 1; day <= 24; day++) assert.equal(access.available(day, date), day <= today, `${today} December, door ${day}`);
  const beforeOpening = new Date(date.getTime() - 1);
  assert.equal(access.available(today, beforeOpening), false);
  assert.equal(access.untilMidnight(beforeOpening), 1, `Exact midnight for door ${today}`);
}
for (const day of [0, 25, -1, 1.5, NaN, '1', null]) assert.equal(access.available(day, first), false);
assert.equal(access.available(1, new Date('invalid')), false);
assert.equal(access.available(24, new Date('2027-01-01T00:00:00+02:00')), true);
assert.equal(access.available(1, new Date('2025-12-01T00:00:00+02:00')), false);

// Public URLs, including the old preview link, must use the same date gate.
for (const hostname of ['ohelga.blog', 'www.ohelga.blog', 'tdufva.github.io', 'localhost.evil.test', 'localhost', '127.0.0.1', '[::1]']) {
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(hostname);
  assert.equal(access.localHost(hostname), local);
  const nodes = new Map([['preview', {checked: true}], ['preview-control', {hidden: false}]]);
  const context = vm.createContext({calendarAccess: access, doorContent: {total: 24}, URLSearchParams, location: {hostname, search: '?esikatselu=1&luukku=2'}, lang: 'fi', $: id => nodes.get(id)});
  vm.runInContext(app.slice(app.indexOf('const query ='), app.indexOf('const doorRequests =')), context);
  vm.runInContext(app.slice(app.indexOf('function available('), app.indexOf('\nfunction save(')), context);
  assert.equal(nodes.get('preview-control').hidden, !local);
  assert.equal(context.available(2, first), local);
  // Even a stale checked checkbox cannot enable public preview.
  nodes.get('preview').checked = true;
  assert.equal(context.available(2, first), local);
}

const classes = () => ({add() {}, remove() {}});
let fetched = 0, rendered = 0;
const modal = {open: false, dataset: {}, style: {}, classList: classes(), setAttribute() {}, showModal() { this.open = true; }};
const nodes = new Map([['book-modal', modal], ['modal-content', {innerHTML: ''}], ['close-door', {}]]);
const locked = vm.createContext({
  closing: false, current: 1, contentRevision: 0, lang: 'fi', doorContent: {total: 24, number: day => String(day).padStart(2, '0')},
  $: id => nodes.get(id), copy: {fi: {day: 'joulukuuta', locked: 'Tämä luukku avautuu', lockedText: 'Tarina odottaa.'}},
  available: day => access.available(day, first), effectFor: () => 'halo', effectStyle: () => '',
  closeDoorButton: () => '<button id="close-door">Sulje luukku</button>', closeDoor() {}, doorComments: {unmount() {}},
  loadDoor: () => { fetched++; return Promise.resolve({fi: {}, sv: {}}); }, renderDoorEntry: () => rendered++,
});
const showStart = app.indexOf('async function show(');
vm.runInContext(app.slice(showStart, app.indexOf("\ndocument.querySelectorAll('.lang').forEach", showStart)), locked);
await locked.show(2, Promise.resolve({fi: {otsikko: 'Future'}, sv: {}}));
assert.equal(fetched, 0);
assert.equal(rendered, 0);
assert.ok(nodes.get('modal-content').innerHTML.includes('avautuu 2. joulukuuta'));
assert.equal(typeof nodes.get('close-door').onclick, 'function');
const requests = new Map();
locked.doorRequests = requests;
locked.fetch = () => { throw new Error('Locked content must not be fetched'); };
const loadStart = app.indexOf('function loadDoor(');
vm.runInContext(app.slice(loadStart, app.indexOf('\nfunction entranceArt(', loadStart)), locked);
assert.equal(await locked.loadDoor(2), null);
assert.equal(requests.size, 0);

// An empty entry must not show a fallback book, comments or sharing, or stay cached.
const blank = Promise.resolve({fi: {teksti: ''}, sv: {teksti: ''}});
requests.set(1, blank);
await locked.show(1, blank);
assert.equal(rendered, 0);
assert.equal(requests.has(1), false);
assert.ok(nodes.get('modal-content').innerHTML.includes('Tarina odottaa.'));
assert.equal(typeof nodes.get('close-door').onclick, 'function');

// Exit waits for the animation, cancels pending content, stops media and restores the calendar.
for (const reduced of [false, true]) {
  const timers = [];
  const frame = {src: 'https://www.youtube-nocookie.com/embed/example'};
  let cleaned = false, focused = false, scrolled = false, homeUrl = '';
  const door = {classList: classes(), focus() { focused = true; }, scrollIntoView() { scrolled = true; }};
  const closingModal = {open: true, classList: classes(), querySelectorAll: () => [frame], close() { this.open = false; exit.finishDoorClose(); }};
  const exit = vm.createContext({
    closing: false, closeTimer: undefined, contentRevision: 0, current: 1, localPreview: false,
    reducedMotion: {matches: reduced}, location: {href: 'https://ohelga.blog/?esikatselu=1&luukku=1&lang=sv'}, URL,
    history: {replaceState(a, b, url) { homeUrl = url; }}, document: {querySelector: () => door},
    $: id => id === 'book-modal' ? closingModal : {replaceChildren() { cleaned = true; }},
    setTimeout: (fn, delay) => { timers.push({fn, delay}); return timers.length; }, clearTimeout() {}, doorComments: {unmount() {}},
  });
  vm.runInContext(app.slice(app.indexOf('function closeDoor()'), app.indexOf('\nfunction renderDoorEntry(')), exit);
  exit.closeDoor();
  assert.equal(frame.src, 'about:blank');
  assert.ok(exit.contentRevision > 0);
  if (!reduced) {
    assert.equal(closingModal.open, true);
    assert.equal(timers[0].delay, 360);
    exit.closeDoor();
    assert.equal(timers.length, 1);
    timers[0].fn();
  }
  assert.equal(closingModal.open, false);
  assert.equal(exit.closing, false);
  assert.ok(cleaned && focused && scrolled);
  assert.equal(homeUrl, '/?lang=sv');
  if (reduced) assert.equal(timers.length, 0);
}
console.log('All 24 Helsinki opening dates, public preview rejection, locked fetches and animated/reduced-motion return verified.');

// The real app schedules one midnight callback and refreshes a sleeping tab on return.
let clockNow = new Date('2026-12-02T23:59:59.999+02:00');
let clockId = 0, renders = 0, hasStory = false;
const clockTimers = new Map(), docEvents = new Map(), windowEvents = new Map(), shown = [];
const clockModal = {open: true, querySelector: () => hasStory ? {} : null};
const clock = vm.createContext({
  calendarAccess: {dateKey: () => access.dateKey(clockNow), untilMidnight: () => access.untilMidnight(clockNow)},
  current: 3, available: day => access.available(day, clockNow), $: () => clockModal,
  render: () => renders++, show: day => shown.push(day),
  setTimeout: (fn, delay) => {clockTimers.set(++clockId, {fn, delay}); return clockId;},
  clearTimeout: id => clockTimers.delete(id),
  document: {hidden: false, addEventListener: (name, fn) => docEvents.set(name, fn)},
  window: {addEventListener: (name, fn) => windowEvents.set(name, fn)},
});
vm.runInContext(app.slice(app.indexOf('let calendarDate =')), clock);
assert.equal(clockTimers.size, 1);
assert.equal([...clockTimers.values()][0].delay, 1);
const midnight = [...clockTimers.values()][0]; clockTimers.clear();
clockNow = new Date(clockNow.getTime() + 1); midnight.fn();
assert.equal(renders, 1);
assert.deepEqual(shown, [3]);
assert.equal(access.available(4, clockNow), false);
assert.equal(clockTimers.size, 1);
assert.equal([...clockTimers.values()][0].delay, 86400000);
hasStory = true;
clockNow = new Date('2026-12-04T01:00:00+02:00');
docEvents.get('visibilitychange')();
assert.equal(renders, 2);
assert.deepEqual(shown, [3], 'Keep the previous story and media intact when a new day arrives');
windowEvents.get('focus')(); windowEvents.get('pageshow')();
assert.equal(clockTimers.size, 1, 'Resuming must replace the timer instead of duplicating it');
console.log('Exact midnight scheduling, all 24 millisecond boundaries, DST and tab-resume behavior verified.');
