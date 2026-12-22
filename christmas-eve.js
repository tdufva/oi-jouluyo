// The calendar already refreshes at Helsinki midnight, and again on page resume.
const christmasEve = (() => {
  const preview = calendarAccess.localHost(location.hostname) && new URLSearchParams(location.search).get('aatto') === '1';
  let active;
  function sync() {
    active = preview || calendarAccess.dateKey() === 20261224;
    document.documentElement.classList.toggle('christmas-eve', active);
  }
  sync();
  document.addEventListener('calendar-language', sync);

  // Bake the light, offset inks and pencil marks once at the canvas pixel ratio.
  function snowSprites(scale) {
    const inks = ['#fff0da', '#f4c095', '#b6d7c9', '#f4c095', '#fff0da', '#ee2e31'];
    return Array.from({length: 80}, (_, i) => {
      const tile = document.createElement('canvas');
      tile.width = tile.height = Math.ceil(40 * scale);
      const pen = tile.getContext('2d');
      pen.scale(scale, scale);
      pen.translate(20, 20);
      if (i % 5 > 1) {
        drawKleeSnowflake(pen, {x: 0, y: 0, r: 10, rotation: 0, kind: i % 8,
          inkSeed: (i + 1) * 7919, color: inks[Math.floor(i / 5) % inks.length]});
      } else {
        const halo = pen.createRadialGradient(0, 0, 0, 0, 0, 19);
        halo.addColorStop(0, '#ffefc0aa');
        halo.addColorStop(.4, '#f4c09542');
        halo.addColorStop(1, '#f4c09500');
        pen.fillStyle = halo;
        pen.fillRect(-20, -20, 40, 40);
        if (i % 5 === 0) {
          // A tiny printed star, in two slightly misregistered passes.
          const points = i % 2 ? 8 : 4;
          const plate = new Path2D();
          for (let j = 0; j < points * 2; j++) {
            const r = j % 2 ? 2.8 : j % 4 ? 8 : 12;
            const angle = j * Math.PI / points;
            plate.lineTo(Math.cos(angle) * r, Math.sin(angle) * r);
          }
          plate.closePath();
          pen.fillStyle = '#ee2e31';
          pen.translate(1.3, .7);
          pen.fill(plate);
          pen.translate(-1.3, -.7);
          pen.fillStyle = '#ffda99';
          pen.fill(plate);
          pen.fillStyle = '#fff8e4';
          pen.fillRect(-.65, -7, 1.3, 14);
          pen.fillRect(-6, -.65, 12, 1.3);
        } else {
          pen.fillStyle = '#fff4d8';
          pen.beginPath();
          pen.arc(0, 0, 2.6, 0, Math.PI * 2);
          pen.fill();
        }
        pen.fillStyle = '#f4c095';
        pen.fillRect(7, -9, 2, 2);
        pen.fillRect(-10, 4, 1.6, 1.6);
      }
      return tile;
    });
  }

  const spark = '<path fill="#fff0da" stroke="none" d="M0-9 2-2 8 0 2 2 0 9-2 2-8 0-2-2Z"/>';
  function boots() {
    const leg = `<path fill="#ee2e31" d="M-9 1-12-34 7-35 11 0Z"/>
      <path fill="#fff0da" d="M-15-29 10-31 11-22-14-20Z"/>
      <path fill="#071e22" stroke="#f4c095" d="M-11-29-14-37Q-30-33-30-46Q-30-53-20-52L6-49 8-31Z"/>
      <path fill="none" stroke="#fff0da" stroke-width="1.5" d="M-27-48 5-45M-8-41-6-34H0L-1-40Z"/>`;
    return `<svg viewBox="0 0 120 108" stroke="#071e22" stroke-width="2.5" stroke-linejoin="round">
      <g transform="translate(49 87) rotate(-17)"><g class="eve-kick">${leg}</g></g>
      <g transform="translate(70 87) scale(-1 1) rotate(-12)"><g class="eve-kick eve-other-boot">${leg}</g></g>
      <path fill="#ee2e31" d="M35 105Q29 68 58 68T85 105Z"/>
      <path fill="#071e22" d="M34 88 86 83 86 94 34 99Z"/>
      <path fill="none" stroke="#ffda99" stroke-width="4" d="M52 87 66 86 67 96 53 97Z"/>
      <path stroke="#f4c095" d="M35 106H85"/>
      <g class="eve-sparks"><g transform="translate(56 27)">${spark}</g>
        <g transform="translate(9 73) scale(.8)">${spark}</g><g transform="translate(108 56)">${spark}</g>
        <path stroke="#f4c095" d="M10 40 2 34M15 33 11 22M96 23 99 13M104 27 113 20"/></g>
    </svg>`;
  }

  function dog(dark) {
    const fur = dark ? '#132d30' : '#fff0da';
    const ear = dark ? '#071e22' : '#f4c095';
    return `<g stroke="${dark ? '#f4c095' : '#071e22'}" stroke-width="1.8" stroke-linejoin="round">
      <path fill="${fur}" d="M-19 18Q-28 15-22 6Q-29-3-20-8Q-21-19-10-19Q-1-27 6-20Q19-24 20-12Q29-6 23 2Q28 12 18 16Q12 25 4 20Q-5 27-9 20Q-16 24-19 18Z"/>
      <path fill="${ear}" d="M-19-10Q-31-12-31 4T-20 13L-16 0M16-12Q27-13 30-1T22 14Q14 9 16-12Z"/>
      <path fill="#ee2e31" d="M-20-14Q-14-44 21-34L34-27Q16-30 17-11Z"/>
      <circle cx="34" cy="-27" r="5.5" fill="#fff0da"/>
      <path fill="#fff0da" d="M-21-18Q-5-23 20-14L18-8Q-4-16-23-11Z"/>
      <g fill="#071e22" stroke="${dark ? '#fff0da' : '#071e22'}"><circle cx="-13" cy="-2" r="3.3"/><circle cx="5" cy="-2" r="3.3"/></g>
      <ellipse cx="-5" cy="10" rx="12" ry="8" fill="${dark ? '#679289' : '#ffdfb4'}" stroke="none"/>
      <path fill="#071e22" stroke="none" d="M-12 5Q-4 1 0 6L-6 11Z"/>
      <path fill="#ee2e31" stroke="#071e22" d="M-9 12Q-7 24-2 13Z"/>
    </g>`;
  }

  function flight() {
    return `<span class="eve-crossing"><svg viewBox="0 0 230 142" stroke="#071e22" stroke-width="2.5" stroke-linejoin="round">
      <g stroke="#f4c095" fill="none" stroke-width="1.5">
        <path d="M148 81Q212 85 239 56M124 99Q199 111 248 83" stroke-dasharray="14 5 3 5"/>
        <path d="M196 69h29M199 108h14"/>
      </g>
      <g class="eve-sparks"><g transform="translate(201 83)">${spark}</g>
        <g transform="translate(226 45) scale(.65)">${spark}</g><g transform="translate(244 91)">${spark}</g></g>
      <path fill="#1d7874" d="M33 59H167L156 99H44Z"/>
      <g transform="translate(123 65) rotate(9)"><g class="eve-rider">${dog(true)}</g></g>
      <g transform="translate(69 58) rotate(-9)"><g class="eve-rider eve-pilot">${dog(false)}</g></g>
      <path fill="none" stroke="#f4c095" stroke-width="5" d="M54 100 48 121M142 102 148 121M24 111Q7 91 5 108T36 123H173"/>
      <path fill="#ee2e31" d="M12 80 96 94 182 79 168 106Q134 105 96 118Q54 105 27 105Z"/>
      <path fill="#fff0da" d="M19 66Q62 56 96 88Q131 60 175 66L165 96Q130 94 96 108Q65 94 28 96Z"/>
      <path fill="none" stroke="#1d7874" stroke-width="1.6" d="M25 73Q62 68 91 94M32 84Q66 81 90 100M101 94Q132 72 169 73M102 100Q135 82 164 83M96 88V108"/>
      <path fill="#ee2e31" stroke-width="1.5" d="M126 75 136 71 140 106 133 102 127 111Z"/>
      <circle fill="#fff0da" cx="73" cy="70" r="6"/><circle fill="#132d30" stroke="#f4c095" cx="145" cy="66" r="6"/>
    </svg></span>`;
  }

  function clock() {
    const stars = Array.from({length: 24}, (_, i) =>
      `<g transform="rotate(${-i * 15}) translate(0 -79) scale(${i % 6 ? .7 : 1.2})">
        <g class="eve-tick" style="animation-delay:${i * 125}ms">${spark}</g></g>`).join('');
    // Keep the rotating hands in a zero-based viewBox for WebKit.
    return `<svg viewBox="0 0 192 192">
      <g transform="translate(96 96)">
        <circle r="88" fill="#071e22" stroke="#f4c095" stroke-width="2"/>
        <circle r="66" fill="#1d7874" stroke="#fff0da" stroke-width="2"/>
        <path fill="#071e22" d="M0-65A65 65 0 0 1 0 65Z"/>
        <circle r="57" fill="none" stroke="#f4c095" stroke-width="7" stroke-dasharray="2 12.922"/>
        ${stars}
        <path fill="#f4c095" d="M-26-33A18 18 0 1 0-10-7Q-33-9-26-33Z"/>
        <g transform="translate(26 -19)">${spark}</g><g transform="translate(13 -35) scale(.5)">${spark}</g>
      </g>
      <path class="eve-hour" fill="#ee2e31" stroke="#071e22" d="M90 107 91 65 96 54 102 65 102 107Z"/>
      <path class="eve-minute" fill="#fff0da" d="M94 110 94 45 96 35 98 45 98 110Z"/>
      <circle cx="96" cy="96" r="7" fill="#ee2e31" stroke="#f4c095" stroke-width="2"/>
    </svg>`;
  }

  const surprises = {
    'chimney-egg': {name: 'boots', art: boots, duration: 4800,
      message: ['Joulupukki juuttui savupiippuun. Saappaat vain sätkivät!', 'Julgubben fastnade i skorstenen. Bara stövlarna sprattlar!']},
    'sky-star': {name: 'flight', art: flight, duration: 7300,
      message: ['Koirat kiitävät katon yli avoin kirja rekenään!', 'Hundarna susar över taket med en uppslagen bok som släde!']},
    'rose-window': {name: 'clock', art: clock, duration: 5200,
      message: ['Aikaministeriön kello käy takaperin. Onko taas joulukuun ensimmäinen?', 'Tidsministeriets klocka går baklänges. Är det första december igen?']},
  };
  return {get active() { return active; }, snowSprites, surprises};
})();
