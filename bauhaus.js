function makeBookPerformer(who) {
  const cream = who === 'jussi';
  const coat = cream ? '#fff0da' : '#202727';
  const shade = cream ? '#e8c9a4' : '#3a4542';
  const earInk = cream ? '#dcae83' : '#141c1d';
  const body = cream
    ? '<path d="M42 96q-3-10 8-14 5-9 15-5 8-7 17-2 10-4 18 2 11-2 15 8 10 2 9 13 5 9-3 16-4 10-16 8-9 6-18 1-10 4-19-1-11 3-17-5-12-1-9-21Z" fill="#fff0da"/><path d="m48 94 22-12 12 36-21-2Z" fill="#e8c9a4" stroke="none"/><path d="m87 87 19 5-9 19Z" fill="#f4dfbf" stroke="none"/><path d="M50 102q-4-6 2-8t6 3m25 11q-5-6 1-8t6 2m11-12q-3-5 3-5" class="dog-fur"/>'
    : '<path d="M41 97q-5-9 5-14 3-10 14-8 6-8 17-4 9-6 18 1 11-3 17 5 12 1 12 12 7 8 1 16 1 12-11 15-7 9-18 5-12 6-20 0-11 5-18-4-12 1-15-9-8-3-2-15Z" fill="#202727"/><path d="m49 90 22-10 8 40-21-5Z" fill="#3a4542" stroke="none"/><path d="m91 85 20 10-12 18Z" fill="#2b3835" stroke="none"/><path d="M53 94q-5-5 0-8t7 4m24 23q-5-6 1-9t6 3m15-11q5-4 7 1" class="dog-fur"/>';
  const head = cream
    ? '<path d="M105 68q-8-6-4-15-6-8 1-15-1-10 10-12 3-10 13-7 7-10 16-4 10-5 16 4 11-1 14 9 10 4 8 14 8 7 2 16 5 10-4 15-1 11-13 12-8 8-18 3-10 5-19-2-13 0-17-10-8 0-5-8Z" fill="#fff0da"/><path d="M118 67q6-12 19-7 8-8 18 0 12-3 15 9 0 14-15 16-15 6-25-2-12 0-12-16Z" fill="#f4dfbf" stroke="none"/><path d="M116 30q-4-6 1-8t8 3m10-2q0-6 5-5t4 6m11 8q7-2 7 4m-49 29q-3 5 3 7" class="dog-fur"/>'
    : '<path d="M102 63q-7-8-1-15-5-9 3-15 1-11 12-11 5-9 15-5 7-7 16-1 12-2 16 8 11 2 12 13 9 5 5 15 6 10-1 18 0 11-12 13-9 9-20 4-10 7-19 0-12 1-17-10-10-3-9-14Z" fill="#202727"/><path d="m113 35 19-10 14 16-21 9Z" fill="#35423e" stroke="none"/><path d="M122 66q9-10 19-4 11-7 21 3 10 13-5 19-17 5-30-2-9-5-5-16Z" fill="#55605a" stroke="none"/><path d="M116 30q-5-5 1-7t8 4m12-7q6-4 8 3m14 11q7-2 7 4m-52 34q-4 4 2 6" class="dog-fur"/>';
  const ears = `<g class="dog-part dog-ear"><path d="${cream ? 'M109 36q-13-5-18 6-6 7-1 16-5 8 1 15 0 10 11 11 10 2 14-9 7-4 5-14 6-10-1-16-1-8-11-9Z' : 'M110 34q-12-5-18 5-7 6-3 14-6 8 0 16-2 10 9 13 10 4 15-6 7-4 4-15 5-9-1-14 2-9-6-13Z'}" fill="${earInk}"/><path d="M98 46q-6 5-2 10m8 7q-5 6 1 10" class="dog-fur"/></g><g class="dog-part dog-ear-far"><path d="${cream ? 'M163 33q11-4 15 8 7 5 3 14 5 8-1 15-1 11-11 9-10-1-10-12-6-7-1-16-3-11 5-18Z' : 'M165 33q10-3 13 8 8 6 2 15 4 10-3 15-2 10-12 6-9-4-6-14-6-9 0-16-2-10 6-14Z'}" fill="${cream ? '#e2b991' : '#172122'}"/><path d="m171 44 2 7-3 8" class="dog-fur"/></g>`;
  const tail = `<path d="M45 99Q27 94 24 80q-12-3-9-13-6-8 2-14 0-10 11-9 7-7 14 0 11 1 10 12 5 8-2 14-5 9-15 6-1 12 10 17" fill="${coat}"/><path d="M23 60q7-7 13 0m-11 9 8 0" class="dog-fur"/>`;
  const front = 'M108 108q6-4 13 0l-2 29q12 3 10 10-7 4-22 1l-3-9Z';
  const hind = 'M47 109q8-6 16 1l-2 27q13 2 11 10-8 4-25 1l-5-10Z';
  const eyes = [126, 151].map((x, index) => `<g class="dog-eye" style="--eye-cx:${x}px;--eye-cy:${index ? 55 : 54}px"><circle cx="${x}" cy="${index ? 55 : 54}" r="7" fill="${cream ? '#efd4b4' : '#8b9587'}" stroke="none" opacity="${cream ? '.7' : '.62'}"/><g class="dog-gaze"><g class="dog-iris"><circle class="dog-pupil" cx="${x}" cy="${index ? 55 : 54}" r="4.6" fill="#070d0e" stroke="none"/><circle cx="${x - 1.2}" cy="${index ? 53.4 : 52.4}" r=".85" fill="#fff0da" stroke="none"/></g></g></g>`).join('');
  return `<button type="button" class="book-figure book-figure-${who}" data-coat="${cream ? 'cream' : 'black'}" data-activity="idle" data-emotion="curious">
    <svg class="book-figure-print" viewBox="0 0 190 164" aria-hidden="true" stroke="${cream ? '#5c5545' : '#b8b39c'}" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round">
      <path class="dog-ground" d="M23 152q59-3 134 0" fill="none" stroke="#679289" stroke-width="1.2"/>
      <g class="dog-locomotion dog-motion"><g ${cream ? '' : 'transform="translate(190 0) scale(-1 1)"'}>
        <g class="dog-part dog-hind dog-hind-far"><path d="m63 111-1 29 9 7H54l-2-9 3-27Z" fill="${shade}"/></g><g class="dog-part dog-front dog-front-far"><path d="m112 111 2 28 11 8h-19l-4-36Z" fill="${shade}"/></g>
        <g class="dog-part dog-tail-anchor"><g class="dog-motion dog-tail">${tail}</g></g>
        <g class="dog-part dog-torso"><g class="dog-motion dog-breath">${body}</g></g>
        <g class="dog-part dog-hind dog-hind-near"><path d="${hind}" fill="${coat}"/><path d="m52 144 5 1m5 0 4 1" class="dog-fur"/></g>
        <g class="dog-part dog-front dog-front-near"><path d="${front}" fill="${coat}"/><path d="m111 145 5 1m5 0 4 1" class="dog-fur"/></g>
        <g class="dog-part dog-head"><g class="dog-motion dog-head-life">${head}${ears}
          <path d="m120 86 28 1-3 7-24-1Z" fill="${cream ? '#ee2e31' : '#1d7874'}"/>
          <path d="m131 94 7-1 2 7-7 1Z" fill="#f4c095" stroke-width=".8"/>
          <path class="dog-brow dog-part" d="M121 45q4-3 9-1m17 1q5-3 9 1" fill="none"/>
          <g class="dog-eyes-open dog-motion">${eyes}</g>
          <path class="dog-eyes-closed" d="m122 55 4 2 5-2m16 1 4 2 5-3" fill="none" stroke-width="1.8"/>
          <path d="M133 69q7-4 14 0l-2 7-5 2-6-3Z" fill="#070d0e" stroke="none"/>
          <path class="dog-mouth-smile" d="M140 77v4m-8 0q4 5 8 0 5 5 9-1" fill="none" stroke="${cream ? '#5c5545' : '#d0c4a9'}" stroke-width="1.2"/>
          <ellipse class="dog-mouth-howl" cx="141" cy="82" rx="4.2" ry="5.2" fill="#070d0e" stroke="none"/>
          <path class="dog-tongue" d="M138 82v5q3 4 6-1l-1-4Z" fill="#ee6c62" stroke-width=".8"/>
          <g class="dog-hat"><path d="M108 29q8-22 25-32l25 5 13 14-12 5-9-10-7 17Z" fill="#ee2e31" stroke="#071e22" stroke-width="1.5"/><path d="m130 4 4 20 10-1 8-14Z" fill="#bc3e32" stroke="none"/><path d="m105 27 51-3 3 9-52 5Z" fill="#fff0da" stroke="#071e22"/><path d="m111 31 13-1m7 0 14-1" fill="none" stroke="#cbb999" stroke-width=".8"/><circle cx="171" cy="19" r="6" fill="#f4dfbf" stroke="#071e22"/></g>
        </g></g>
        <g class="dog-pee"><path d="M61 120q-23 4-34 27" fill="none" stroke="#f4c095" stroke-width="1.8" stroke-dasharray="2 6" class="dog-motion dog-stream"/><path d="m21 150 13 1m-9 3 5 0" stroke="#f4c095" stroke-width="1"/></g>
      </g></g>
      <g class="dog-dream"><text x="113" y="48" class="dog-motion">z</text><text x="131" y="30" class="dog-motion">z</text><path class="dog-motion" d="m151 12 2 5 5 2-5 2-2 5-2-5-5-2 5-2Z" fill="#f4c095" stroke="none"/></g>
      <g class="dog-howl-rings" fill="none" stroke="#f4c095"><path class="dog-motion" d="M143 19q9-9 20 0"/><path class="dog-motion" d="M138 11q15-13 31 0"/></g>
    </svg><span class="book-reaction" aria-hidden="true"></span>
  </button>`;
}

// Event-driven gaze: at most one frame for both dogs, with no idle animation loop.
function initDogGaze(stage, motion) {
  const faces = [...stage.querySelectorAll('.book-figure')].map(button => ({button, face: button.querySelector('.dog-head-life')}));
  let frame = 0, point;
  const canTrack = () => !motion.matches && !document.hidden && stage.dataset.inView !== 'false' && !document.documentElement.classList.contains('scene-paused');
  function draw() {
    frame = 0;
    if (!point || !canTrack()) return;
    // Read both head transforms before changing either dog's eye styles.
    for (const target of faces) {
      const matrix = target.face.getScreenCTM();
      target.local = matrix ? new DOMPoint(point.x, point.y).matrixTransform(matrix.inverse()) : null;
    }
    for (const {button, local} of faces) {
      if (!local) continue;
      const x = local.x - 139, y = local.y - 55;
      button.style.setProperty('--gaze-x', `${(Math.tanh(x / 75) * 2.2).toFixed(2)}px`);
      button.style.setProperty('--gaze-y', `${(Math.tanh(y / 75) * 1.8).toFixed(2)}px`);
      button.style.setProperty('--eye-response', (.98 + .16 * Math.max(0, 1 - Math.hypot(x, y) / 260)).toFixed(3));
    }
  }
  function queue(event) {
    if (!canTrack()) return;
    point = {x: event.clientX, y: event.clientY};
    if (!frame) frame = requestAnimationFrame(draw);
  }
  function reset() {
    cancelAnimationFrame(frame); frame = 0; point = undefined;
    for (const {button} of faces) {
      button.style.setProperty('--gaze-x', '0px');
      button.style.setProperty('--gaze-y', '0px');
      button.style.setProperty('--eye-response', '1');
    }
  }
  window.addEventListener('pointermove', event => { if (event.pointerType !== 'touch') queue(event); }, {passive: true});
  stage.addEventListener('pointerdown', queue, {passive: true});
  window.addEventListener('blur', reset);
  document.addEventListener('visibilitychange', reset);
  motion.addEventListener('change', reset);
}

function createDogHatGesture(now = () => performance.now()) {
  let taps = 0, first = 0;
  return () => {
    const time = now();
    if (!taps || time - first > 1600) { taps = 0; first = time; }
    taps++;
    if (taps < 3) return false;
    taps = 0;
    return true;
  };
}

const dogActivityControllers = new WeakMap();
function performDogActivity(figure, activity, interaction = 'click') {
  dogActivityControllers.get(figure)?.act(figure, activity, interaction);
}

function drawBookConstellation(stage, points, duration, starScale = 1) {
  const { width, height } = stage.getBoundingClientRect();
  const stars = points.map(([x, y], index) => {
    const accent = index === 4;
    const size = (accent ? 19 : index % 2 ? 5 : 8) * starScale;
    const halo = accent ? `<circle r="${29 * starScale}" fill="none" stroke="#679289" stroke-width="1" stroke-dasharray="3 5"/><circle r="${23 * starScale}" fill="none" stroke="#ee2e31" stroke-width="1.5"/>` : '';
    return `<g transform="translate(${x} ${y})">
      <g class="book-constellation-star${accent ? ' book-constellation-center' : ''}" style="--star-in:${index * 135}ms">
        ${halo}
        <path d="M0 ${-size} ${size / 4} ${-size / 4} ${size} 0 ${size / 4} ${size / 4} 0 ${size} ${-size / 4} ${size / 4} ${-size} 0 ${-size / 4} ${-size / 4}Z"/>
      </g>
    </g>`;
  }).join('');
  const mainLine = points.map(point => point.join(',')).join(' ');
  const branch = [points[2], points[4], points[6]].map(point => point.join(',')).join(' ');
  stage.insertAdjacentHTML('afterbegin', `<svg class="book-constellation" viewBox="0 0 ${width} ${height}" aria-hidden="true" style="--constellation-duration:${duration}ms">
    <polyline class="book-constellation-branch" points="${branch}"/>
    <polyline class="book-constellation-trace" points="${mainLine}" pathLength="1"/>
    <polyline class="book-constellation-line" points="${mainLine}" pathLength="1"/>
    ${stars}
  </svg>`);
  return stage.firstElementChild;
}

function scheduleBookChoreography(stage, motion, backgroundPaused) {
  const duration = { idle: 6800, sniff: 5800, sit: 9500, lie: 10500, sleep: 16000, stretch: 4300, run: 4400, pee: 4900, howl: 5600, happy: 3200 };
  const emotions = { idle: 'curious', sniff: 'curious', sit: 'content', lie: 'drowsy', sleep: 'asleep', stretch: 'drowsy', run: 'excited', pee: 'concentrating', howl: 'proud', happy: 'happy' };
  const dogs = [
    { figure: stage.querySelector('.book-figure-jussi'), bag: ['sniff', 'idle', 'run', 'sit', 'sniff', 'howl', 'lie', 'pee'], initial: 'sniff' },
    { figure: stage.querySelector('.book-figure-mariah'), bag: ['sit', 'lie', 'sleep', 'happy', 'idle', 'sniff', 'run', 'howl', 'sit', 'pee'], initial: 'sit' }
  ];
  let timer = 0;
  const canRun = () => !motion.matches && !backgroundPaused() && stage.dataset.inView !== 'false';
  function apply(dog, activity, interactive = false) {
    const rests = { sit: 24000, lie: 32000, sleep: 65000 };
    const span = interactive && rests[activity] ? rests[activity] : duration[activity] + (interactive ? 0 : Math.round(Math.random() * 1600));
    dog.figure.dataset.activity = activity;
    dog.figure.dataset.emotion = emotions[activity];
    dog.figure.style.setProperty('--dog-activity-duration', `${span}ms`);
    dog.until = performance.now() + span;
    dog.last = activity;
    dog.figure.dispatchEvent(new Event('dog-activity'));
  }
  function next(dog) {
    if (dog.last === 'sleep') return 'stretch';
    if (dog.last === 'run' || dog.last === 'pee') return 'sniff';
    if (dog.last === 'howl') return 'sit';
    if (dog.last === 'lie' && Math.random() < .72) return 'sleep';
    const choices = dog.bag.filter(action => action !== dog.last);
    return choices[Math.floor(Math.random() * choices.length)];
  }
  function tick() {
    timer = 0;
    if (!canRun()) return;
    const now = performance.now();
    for (const dog of dogs) if (dog.until <= now) apply(dog, next(dog));
    timer = setTimeout(tick, Math.max(100, Math.min(...dogs.map(dog => dog.until - performance.now()))));
  }
  const controller = {
    act(figure, activity, interaction) {
      const dog = dogs.find(item => item.figure === figure);
      if (!dog || !Object.hasOwn(duration, activity)) return;
      if (interaction === 'hover' && dog.until - performance.now() > duration[dog.last] - 900) return;
      apply(dog, activity, true);
      clearTimeout(timer);
      timer = 0;
      if (canRun()) tick();
    }
  };
  for (const dog of dogs) {
    dogActivityControllers.set(dog.figure, controller);
    apply(dog, dog.initial);
  }
  function sync() {
    if (canRun()) {
      if (!timer) tick();
    } else {
      clearTimeout(timer);
      timer = 0;
    }
  }
  motion.addEventListener('change', sync);
  return sync;
}

function initBookPerformers(stage, motion) {
  const sparks = {
    star: '<path d="M12 0 15 9 24 12 15 15 12 24 9 15 0 12 9 9Z" fill="currentColor"/>',
    diamond: '<path d="m12 1 9 11-9 11L3 12Z" fill="currentColor"/>',
    page: '<path d="m2 4 10 3 10-4-2 16-8 3-9-4z" fill="currentColor"/><path d="M12 7v15M5 10l4 1m6 0 4-2m-4 5 3-1" fill="none" stroke="#071e22" stroke-width="1.4"/>',
    ring: '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/>',
    dot: '<circle cx="12" cy="12" r="5" fill="currentColor"/>',
    prism: '<path d="M3 21 11 2l11 19Z" fill="currentColor"/><path d="M11 2v19H3Z" fill="#071e22" opacity=".48"/>',
    paw: '<path d="M5 17q0-2 3-4l4-4 4 4q4 2 4 5 0 5-8 3-7 2-7-4Z" fill="currentColor"/><g fill="currentColor"><circle cx="4" cy="9" r="2.3"/><circle cx="9" cy="5" r="2.5"/><circle cx="15" cy="5" r="2.5"/><circle cx="20" cy="9" r="2.3"/></g>',
    biscuit: '<path d="M5 9a4 4 0 1 1 3-6l8 8a4 4 0 1 1 5 5 4 4 0 1 1-5 5L7 12a4 4 0 0 1-2-3Z" fill="currentColor"/>',
  };
  const recipes = {
    stars: { shapes: ['star', 'diamond', 'dot'], spread: 112, lift: 28, turn: .23, symbol: 'star' },
    pages: { shapes: ['page', 'page', 'diamond'], spread: 72, lift: 116, turn: -.4, symbol: 'page' },
    echoes: { shapes: ['ring', 'dot', 'ring'], spread: 107, lift: 15, turn: .16, symbol: 'ring' },
    orbit: { shapes: ['dot', 'star', 'ring'], spread: 102, lift: 19, turn: 1.35, symbol: 'ring' },
    prisms: { shapes: ['prism', 'diamond', 'prism'], spread: 84, lift: 57, turn: -.8, symbol: 'prism' },
    rain: { shapes: ['star', 'star', 'diamond'], spread: 88, lift: -62, turn: .58, symbol: 'star' },
    paw: { shapes: ['paw', 'dot', 'star'], spread: 86, lift: 18, turn: .22, symbol: 'paw' },
    biscuit: { shapes: ['biscuit', 'diamond', 'dot'], spread: 70, lift: 35, turn: -.4, symbol: 'biscuit' },
    bow: { shapes: ['star', 'paw', 'prism'], spread: 92, lift: 70, turn: .65, symbol: 'star' },
  };
  const palettes = {
    jussi: ['#f4c095', '#fff0da', '#8cb4a9', '#ee2e31'],
    mariah: ['#fff0da', '#ee2e31', '#f4c095', '#8cb4a9'],
  };
  const figures = [
    { who: 'jussi', names: ['Kirjakoira Jussi', 'Bokhunden Jussi'], glints: ['stars', 'paw'], shows: ['paw', 'pages', 'biscuit', 'echoes'] },
    { who: 'mariah', names: ['Kirjakoira Mariah', 'Bokhunden Mariah'], glints: ['orbit', 'biscuit'], shows: ['bow', 'orbit', 'prisms', 'rain'] },
  ];
  stage.innerHTML = figures.map(({ who }) => makeBookPerformer(who)).join('') +
    '<span id="book-duet-status" class="book-assistive" role="status"></span>';
  const status = stage.querySelector('#book-duet-status');
  const duetWindow = 8000;
  const duetDuration = 4400;
  let previousFigure;
  let duetTimer;
  let constellation;

  function resetDuet() {
    clearTimeout(duetTimer);
    previousFigure = undefined;
    constellation?.remove();
    constellation = undefined;
    delete stage.dataset.duet;
    status.textContent = '';
  }

  function activateDuet(button) {
    const first = previousFigure;
    resetDuet();
    if (first && first !== button) {
      const stageBounds = stage.getBoundingClientRect();
      const origin = figure => {
        const bounds = figure.querySelector('.book-reaction').getBoundingClientRect();
        return { x: bounds.left - stageBounds.left, y: bounds.top - stageBounds.top };
      };
      const start = origin(first);
      const end = origin(button);
      const riseScale = Math.min(1, stageBounds.width / 470);
      const points = [[0, 0], [.12, 42], [.26, 101], [.37, 62], [.5, 142], [.64, 92], [.75, 118], [.89, 45], [1, 0]]
        .map(([fraction, rise]) => [
          Math.round(start.x + (end.x - start.x) * fraction),
          Math.round(start.y + (end.y - start.y) * fraction - rise * riseScale),
        ]);
      constellation = drawBookConstellation(stage, points, duetDuration, Math.max(.56, riseScale));
      stage.dataset.duet = 'together';
      status.textContent = document.documentElement.lang === 'sv' ? 'En stjärnbild tändes mellan bokhundarna.' : 'Kirjakoirien väliin syttyi tähtikuvio.';
      duetTimer = setTimeout(resetDuet, duetDuration);
      return;
    }
    previousFigure = button;
    stage.dataset.duet = button.classList.contains('book-figure-jussi') ? 'left' : 'right';
    duetTimer = setTimeout(resetDuet, duetWindow);
  }

  window.addEventListener('resize', resetDuet);
  document.addEventListener('visibilitychange', resetDuet);

  for (const { who, names, glints, shows } of figures) {
    const button = stage.querySelector('.book-figure-' + who);
    const layer = button.querySelector('.book-reaction');
    let glint = 0;
    let show = 0;
    let activityStep = 0;
    const hatGesture = createDogHatGesture();
    const activities = who === 'jussi' ? ['sit', 'lie', 'sleep', 'run', 'pee', 'howl', 'happy'] : ['lie', 'sleep', 'stretch', 'howl', 'run', 'pee', 'sit', 'happy'];
    let cleanup;
    function react(mode, full) {
      clearTimeout(cleanup);
      const recipe = recipes[mode];
      const still = motion.matches;
      const count = full ? 16 : 7;
      const scale = full ? 1 : .52;
      const colors = palettes[who];
      const symbol = `<svg class="book-reaction-mark" viewBox="0 0 24 24">${sparks[recipe.symbol]}</svg>`;
      const pieces = still ? '' : Array.from({ length: count }, (_, index) => {
        const phase = index / count * Math.PI * 2 + show * .36;
        const distance = (0.56 + Math.random() * .42) * scale;
        const x = Math.cos(phase) * recipe.spread * distance;
        const y = Math.sin(phase) * recipe.spread * distance * .8 - recipe.lift * scale;
        const midX = Math.cos(phase - recipe.turn) * recipe.spread * distance * .63;
        const midY = Math.sin(phase - recipe.turn) * recipe.spread * distance * .54 - (mode === 'rain' ? 66 : recipe.lift * .74) * scale;
        const shape = recipe.shapes[index % recipe.shapes.length];
        const size = (shape === 'ring' ? 20 : 10) + Math.round(Math.random() * (full ? 18 : 9));
        const color = colors[index % colors.length];
        const delay = index * (mode === 'rain' ? 28 : 11);
        const duration = (full ? 980 : 750) + Math.round(Math.random() * 245);
        const spin = (index % 2 ? 1 : -1) * (mode === 'pages' ? 175 : 94);
        return `<svg class="book-reaction-piece" viewBox="0 0 24 24" style="--dx:${x.toFixed(1)}px;--dy:${y.toFixed(1)}px;--mx:${midX.toFixed(1)}px;--my:${midY.toFixed(1)}px;--spin:${spin}deg;--size:${size}px;--ink:${color};--delay:${delay}ms;--duration:${duration}ms">${sparks[shape]}</svg>`;
      }).join('');
      layer.innerHTML = symbol + pieces;
      button.dataset.reaction = mode;
      button.dataset.force = full ? 'full' : 'glint';
      cleanup = setTimeout(() => {
        layer.replaceChildren();
        delete button.dataset.reaction;
        delete button.dataset.force;
      }, still ? 850 : 1850);
    }
    function peek() {
      if (button.dataset.force === 'full') return;
      performDogActivity(button, 'happy', 'hover');
      react(glints[glint++ % glints.length], false);
    }
    function localize() {
      const swedish = document.documentElement.lang === 'sv';
      const name = names[swedish ? 1 : 0];
      const descriptions = swedish
        ? { idle: 'spanar', sniff: 'nosar', sit: 'sitter', lie: 'ligger', sleep: 'sover', stretch: 'sträcker på sig', run: 'springer', pee: 'kissar', howl: 'ylar', happy: 'viftar på svansen' }
        : { idle: 'katselee ympärilleen', sniff: 'nuuskii', sit: 'istuu', lie: 'makaa', sleep: 'nukkuu', stretch: 'venyttelee', run: 'juoksee', pee: 'pissaa', howl: 'ulvoo', happy: 'heiluttaa häntäänsä' };
      const activity = descriptions[button.dataset.activity] || descriptions.idle;
      const action = swedish ? 'Tryck för en ny rörelse och en överraskning' : 'Paina: uusi liike ja yllätys';
      const hat = button.dataset.hat === 'on' ? (swedish ? ' Tomteluva på huvudet.' : ' Tonttulakki päässä.') : '';
      button.setAttribute('aria-label', `${name} ${activity}.${hat} ${action}.`);
    }
    button.addEventListener('pointerenter', event => {
      if (event.pointerType !== 'touch') peek();
    });
    button.addEventListener('focus', () => {
      if (button.matches(':focus-visible')) peek();
    });
    button.addEventListener('click', () => {
      const revealHat = hatGesture() && button.dataset.hat !== 'on';
      if (revealHat) button.dataset.hat = 'on';
      performDogActivity(button, revealHat ? 'happy' : activities[activityStep++ % activities.length]);
      react(revealHat ? 'stars' : shows[show++ % shows.length], true);
      activateDuet(button);
      if (revealHat) {
        status.textContent = document.documentElement.lang === 'sv' ? 'Tre tryck: bokhunden fick en tomteluva!' : 'Kolme napautusta: kirjakoira sai tonttulakin!';
        localize();
      }
    });
    document.addEventListener('calendar-language', localize);
    button.addEventListener('dog-activity', localize);
    localize();
  }
  initDogGaze(stage, motion);
}

function makeBauhausTree(seed,x,width,bottom,depth){
  return `<div class="book-tree landscape-tree geometric-tree nocturne-tree" data-tree-id="${seed}" style="--tree-x:${x}%;--tree-width:${width}px;--tree-bottom:${bottom}%;--tree-depth:${depth};--tree-delay:-${seed*1.7}s;--tree-tilt:${(seed%7-3)*.6}deg"><img src="assets/trees/${seed}.svg" alt="" width="120" height="195" decoding="async" draggable="false"></div>`;
}

function makeTreeIllustration(seed,x,width,bottom,depth){
  const palette=['#071e22','#1d7874','#071e22','#679289','#1d7874','#071e22'];
  const a=palette[seed%6],b=palette[(seed+2)%6],c=palette[(seed+4)%6];
  const ink='#071e22',edge='#679289',gold='#f4c095';
  let state=seed*104729;
  const rnd=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296;};
  const axis=42+seed%31,variant=seed%6;
  const silhouettes=[
    `M${axis} 10L103 78L89 91L116 158H5L27 97L14 78Z`,
    `M${axis} 11A37 37 0 0 1 101 70L83 87L114 160H6L36 91L18 67A37 37 0 0 1 ${axis} 11Z`,
    `M${axis-13} 14H${axis+17}V48H87V84H101V119H114V160H7V120H19V87H29V51H${axis-13}Z`,
    `M${axis} 12L99 51L84 88L115 135L97 162H8L26 118L14 86L34 64L22 41Z`,
    `M${axis} 8L111 87H83L115 161H6L28 102H8Z`,
    `M${axis} 10L103 57L88 89L116 157H5L36 105L19 64Z`
  ];
  const silhouette=silhouettes[variant];
  const books=Array.from({length:12+seed%9},(_,i)=>{
    const px=4+rnd()*86,py=28+rnd()*131,bw=15+rnd()*39,bh=8+rnd()*24,angle=-22+rnd()*44;
    const fill=[a,b,c][i%3];
    return `<g transform="rotate(${angle.toFixed(2)} ${px.toFixed(2)} ${py.toFixed(2)})"><rect x="${px.toFixed(2)}" y="${py.toFixed(2)}" width="${bw.toFixed(2)}" height="${bh.toFixed(2)}" fill="${fill}" stroke="${edge}" stroke-opacity=".42" stroke-width=".7"/><path d="M${(px+4).toFixed(2)} ${py.toFixed(2)}v${bh.toFixed(2)}M${(px+8).toFixed(2)} ${(py+3).toFixed(2)}h${(bw-11).toFixed(2)}m-${(bw-11).toFixed(2)} 3h${(bw-11).toFixed(2)}" fill="none" stroke="${i%4===0?gold:edge}" stroke-opacity=".57" stroke-width=".65"/></g>`;
  }).join('');
  const rings=Array.from({length:2+seed%3},(_,i)=>`<circle cx="${25+(seed*7+i*29)%67}" cy="${37+(seed*13+i*31)%100}" r="${8+(seed+i*7)%19}" fill="${i%2?b:c}" stroke="${gold}" stroke-opacity=".3" stroke-width=".8"/>`).join('');
  return `<div class="book-tree landscape-tree geometric-tree nocturne-tree" data-tree-id="${seed}" style="--tree-x:${x}%;--tree-width:${width}px;--tree-bottom:${bottom}%;--tree-depth:${depth};--tree-delay:-${seed*1.7}s;--tree-tilt:${(seed%7-3)*.6}deg"><svg viewBox="0 0 120 195" aria-hidden="true"><defs><clipPath id="canopy-${seed}"><path d="${silhouette}"/></clipPath></defs><path d="M${axis} 112L${axis-3} 187M${axis-3} 154L27 125M${axis-2} 145L90 104" fill="none" stroke="${ink}" stroke-width="4"/><path d="${silhouette}" fill="${a}" stroke="${edge}" stroke-opacity=".45" stroke-width="1"/><g clip-path="url(#canopy-${seed})"><path d="M0 40L120 5V162H62Z" fill="${b}"/>${books}${rings}<path d="${silhouette}" fill="url(#riso-dots)" opacity=".5"/><path d="M${axis} 5V174" stroke="${gold}" stroke-opacity=".45" stroke-width="1.1"/><path d="M9 155H113" stroke="${ink}" stroke-width="7"/></g><path d="M${axis-3} 158V187M${23+seed%11} 187H${98-seed%12}" stroke="${gold}" stroke-opacity=".55" stroke-width="1.2"/>${seed%4===0?'<path d="M58 2L61 9L68 12L61 15L58 22L55 15L48 12L55 9Z" fill="#f4c095"/>':''}</svg></div>`;
}

function drawKleeSnowflake(ctx,flake){
  const r=flake.r;
  ctx.save();ctx.translate(flake.x,flake.y);ctx.rotate(flake.rotation);
  ctx.strokeStyle=flake.color;ctx.fillStyle=flake.color;ctx.lineWidth=.85;ctx.lineCap='round';ctx.lineJoin='round';
  // Stable per-flake pencil noise: it does not flicker between animation frames.
  let pencilSeed=flake.inkSeed || (flake.kind+1)*18527+Math.round(r*103);
  const random=()=>{pencilSeed=(Math.imul(pencilSeed,1664525)+1013904223)>>>0;return pencilSeed/4294967296;};
  const line=(points)=>{
    const strokeWidth=.78+random()*.5;
    for(let pass=0;pass<2;pass++){
      ctx.save();ctx.globalAlpha=pass?.27:.94;ctx.lineWidth=pass?strokeWidth*.55:strokeWidth;
      ctx.beginPath();
      let previous=[points[0][0]*r+(random()-.5)*.7,points[0][1]*r+(random()-.5)*.7];
      ctx.moveTo(...previous);
      for(let i=1;i<points.length;i++){
        const start=points[i-1],end=points[i],distance=Math.hypot(end[0]-start[0],end[1]-start[1])*r;
        const steps=Math.max(2,Math.ceil(distance/3));
        for(let j=1;j<=steps;j++){
          const t=j/steps,wiggle=(random()-.5)*.78;
          const x=(start[0]+(end[0]-start[0])*t)*r+wiggle;
          const y=(start[1]+(end[1]-start[1])*t)*r+(random()-.5)*.7;
          ctx.quadraticCurveTo((previous[0]+x)/2+(random()-.5)*.65,(previous[1]+y)/2+(random()-.5)*.65,x,y);
          previous=[x,y];
        }
      }
      ctx.stroke();ctx.restore();
    }
  };
  if(flake.kind===0){
    for(let j=0;j<6;j++){ctx.save();ctx.rotate(j*Math.PI/3);line([[0,0],[.08,-.45],[0,-1]]);line([[-.25,-.53],[.05,-.7],[.3,-.5]]);ctx.restore();}
  }else if(flake.kind===1){
    line([[-.1,-1],[.6,-.1],[.1,1],[-.65,.05],[-.1,-1]]);line([[0,-.63],[0,.65]]);line([[-.44,0],[.4,.05]]);
  }else if(flake.kind===2){
    line([[-.9,0],[1,.08]]);line([[0,-1],[.05,1]]);line([[-.65,-.7],[.65,.7]]);line([[-.6,.7],[.7,-.62]]);line([[-.9,-.2],[-.9,.25]]);line([[.78,-.25],[1,.05],[.76,.3]]);
  }else if(flake.kind===3){
    line([[0,-1],[.26,-.3],[.92,-.2],[.35,.2],[.6,.88],[0,.48],[-.55,.9],[-.35,.2],[-.92,-.2],[-.25,-.3],[0,-1]]);
    ctx.fillRect(-.08*r,-.05*r,.18*r,.18*r);
  }else if(flake.kind===4){
    line([[-.8,-.8],[0,-.8],[0,0],[.8,0],[.8,.8]]);line([[-.8,.8],[-.8,0],[0,0],[0,-.8],[.8,-.8]]);line([[0,0],[0,.9]]);
  }else if(flake.kind===5){
    line([[0,-1],[.6,0],[0,1],[-.6,0],[0,-1]]);line([[-1,0],[1,0]]);line([[-.7,-.7],[.7,.7]]);line([[-.7,.7],[.7,-.7]]);
  }else if(flake.kind===6){
    line([[-.7,-.7],[.1,-.9],[.7,-.2],[.4,.6],[-.3,.9],[-.8,.2],[-.7,-.7]]);line([[-.7,-.7],[.4,.6]]);line([[.1,-.9],[-.3,.9]]);line([[-.8,.2],[.7,-.2]]);
  }else{
    for(let j=0;j<4;j++){ctx.save();ctx.rotate(j*Math.PI/2);line([[0,0],[.03,-.95]]);line([[-.33,-.5],[.03,-.75],[.3,-.55]]);ctx.restore();}
  }
  ctx.restore();
}

// Draw the pencil strokes once. Animation only rotates and composites these small bitmaps.
function createKleeSnowSprites(scale = 1) {
  const colors=['rgba(244,192,149,.85)','rgba(103,146,137,.9)','rgba(244,192,149,.8)','rgba(238,46,49,.64)','rgba(103,146,137,.72)'];
  return Array.from({length:80},(_,index)=>{
    const sprite=document.createElement('canvas');
    sprite.width=sprite.height=Math.ceil(32*scale);
    const pen=sprite.getContext('2d');
    pen.scale(scale,scale);
    drawKleeSnowflake(pen,{x:16,y:16,r:10,rotation:0,kind:index%8,inkSeed:(index+1)*7919,color:colors[Math.floor(index/8)%5]});
    return sprite;
  });
}
