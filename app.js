const copy = {
  fi: {
    heading: '24 kirjaa.<br><em>Yksi jouluyö.</em>',
    description: 'Avaa ovi tarinoiden taloon. Löydä joka päivä kirja, ajatus ja pieni valonpilkahdus Oi jouluyön hengessä.',
    date: 'Luukut avautuvat 1.–24. joulukuuta. Menneisiin luukkuihin voi palata.',
    preview: 'Esikatsele kaikki luukut',
    footer: 'Pieni hetki kirjallisuudelle. Joka päivä.',
    top: 'Takaisin ylös ↑',
    day: 'joulukuuta',
    door: 'Luukku',
    locked: 'Tämä luukku avautuu',
    lockedText: 'Tarina odottaa vielä omaa päiväänsä.',
    link: 'Etsi teos Finnasta ↗',
    listen: 'Etsi laulu Finnasta ↗',
    illustration: 'Luukun kuvitus',
    openImage: 'Katso kuva suurempana',
    loading: 'Avataan luukkua…',
    loadError: 'Luukun sisältöä ei saatu ladattua.',
    retry: 'Yritä uudelleen',
    play: 'Toista YouTube-video',
    watch: 'Avaa YouTubessa ↗',
    music: 'Kuuntele Apple Musicissa ↗',
    book: 'Kirja',
    home: 'Etusivu',
    close: 'Sulje',
    closeDoor: 'Sulje luukku',
    applePlayer: 'Apple Music -soitin',
    musicSection: 'Musiikki',
    share: 'Jaa luukku',
    shareApp: 'Jaa sovelluksessa…',
    shareCopy: 'Kopioi linkki',
    shareEmail: 'Sähköposti',
    shareLinkLabel: 'Luukun osoite',
    shareCopied: 'Luukun linkki kopioitu.',
    shareManual: 'Voit kopioida valitun tekstin.',
    shareUnavailable: 'Valitse alta toinen jakotapa.',
    storyDownload: 'Lataa tarinakuva',
    storyImage: 'Luukun tarinakuva',
    storySave: 'Voit myös tallentaa kuvan pitämällä sitä painettuna.',
    storyEvent: 'Kopioi tapahtumateksti',
    storyEventCopied: 'Tapahtumateksti ja linkki kopioitu.',
    storyHelp: 'Lisää kuva Instagram-tarinaan ja liitä luukun osoite Linkki-tarraan. Voit käyttää tapahtumatekstiä julkaisussa ja lisätä siihen muistutuksen, jos toiminto on tililläsi käytössä.',
  },
  sv: {
    heading: '24 böcker.<br><em>En helig natt.</em>',
    description: 'Öppna dörren till berättelsernas hus. Upptäck en bok, en tanke och en liten ljusglimt varje dag i O helga natts anda.',
    date: 'Luckorna öppnas 1–24 december. Du kan återvända till tidigare luckor.',
    preview: 'Förhandsvisa alla luckor',
    footer: 'En liten stund för litteratur. Varje dag.',
    top: 'Till toppen ↑',
    day: 'december',
    door: 'Lucka',
    locked: 'Den här luckan öppnas',
    lockedText: 'Berättelsen väntar på sin dag.',
    link: 'Sök boken i Finna ↗',
    listen: 'Sök sången i Finna ↗',
    illustration: 'Luckans illustration',
    openImage: 'Visa bilden större',
    loading: 'Öppnar luckan…',
    loadError: 'Luckans innehåll kunde inte laddas.',
    retry: 'Försök igen',
    play: 'Spela YouTube-videon',
    watch: 'Öppna på YouTube ↗',
    music: 'Lyssna på Apple Music ↗',
    book: 'Bok',
    home: 'Startsida',
    close: 'Stäng',
    closeDoor: 'Stäng luckan',
    applePlayer: 'Apple Music-spelare',
    musicSection: 'Musik',
    share: 'Dela luckan',
    shareApp: 'Dela i en app…',
    shareCopy: 'Kopiera länk',
    shareEmail: 'E-post',
    shareLinkLabel: 'Luckans adress',
    shareCopied: 'Länken till luckan har kopierats.',
    shareManual: 'Du kan kopiera den markerade texten.',
    shareUnavailable: 'Välj ett annat delningssätt nedan.',
    storyDownload: 'Ladda ner en storybild',
    storyImage: 'Luckans storybild',
    storySave: 'Du kan också spara bilden genom att hålla fingret på den.',
    storyEvent: 'Kopiera evenemangstext',
    storyEventCopied: 'Evenemangstexten och länken har kopierats.',
    storyHelp: 'Lägg till bilden i en Instagram-story och klistra in luckans adress i länkdekalen. Du kan använda evenemangstexten i ett inlägg och lägga till en påminnelse om funktionen finns på ditt konto.',
  },
};
let lang = siteLanguage.initial(), current = 1;
const $ = id => document.getElementById(id);
let opened = [];
try {
  opened = JSON.parse(localStorage.getItem('on-opened-2026') || '[]');
  if (!Array.isArray(opened)) opened = [];
} catch {}
const query = new URLSearchParams(location.search);
const localPreview = calendarAccess.localHost(location.hostname);
const editorPreview = localPreview && query.get('esikatselu') === '1';
$('preview-control').hidden = !localPreview;
$('preview').checked = editorPreview;
const doorRequests = new Map();
const doorThemes = new Map([...document.querySelectorAll('.door[data-day]')].map(button => [Number(button.dataset.day), calendarDesign.split(button.dataset.themes)]));
function applyTheme(button, themes) {
  const values = calendarDesign.split(themes);
  const color = calendarDesign.color(values[0] || 'Toivo');
  button.dataset.themeColor = color;
  button.dataset.themes = values.join(', ');
  const styles = calendarDesign.style(values);
  for (const property of styles.split(';').filter(Boolean)) {
    const colon = property.indexOf(':');
    button.style.setProperty(property.slice(0, colon), property.slice(colon + 1));
  }
}
fetch('luukut/teemat.json', {cache: 'no-cache'}).then(response => {
  if (!response.ok) throw new Error('Theme index unavailable');
  return response.json();
}).then(index => {
  for (let day = 1; day <= doorContent.total; day++) {
    if (!Array.isArray(index[day])) continue;
    doorThemes.set(day, calendarDesign.split(index[day]));
    const button = document.querySelector('.door[data-day="' + day + '"]');
    if (button) applyTheme(button, index[day]);
  }
}).catch(() => {});

let contentRevision = 0;
const effects = ['starlight', 'aurora', 'snow', 'halo', 'candle', 'comet'];
let opening = false;
let closing = false;
let closeTimer;
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const escapeHTML = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function effectFor(day) { return effects[(day - 1) % effects.length]; }
function effectStyle(day) {
  return `--turn:${((day * 7) % 13) - 6}deg;--glow-hue:${35 + (day * 11) % 24};--effect-speed:${1050 + day * 23}ms;--lift:${9 + day % 5}px;--hover-cycle:${2400 + day * 29}ms;--magic-turn:${day * 17}deg;--reveal-turn:${day % 2 ? -3 : 3}deg;--variant:${day};--rest-turn:${(((day*5)%7)-3)*.55}deg;--rest-shift:${(day*11)%7-3}px`;
}
function coverArt(index, decorative = true) {
  const number = doorContent.number(index + 1);
  const description = decorative ? '' : copy[lang].illustration;
  return `<img class="cover-image textless-cover" src="assets/door-art/${number}.svg" width="160" height="210" alt="${description}" loading="${!decorative || index < 6 ? 'eager' : 'lazy'}" decoding="async" draggable="false">`;
}

function loadDoor(day) {
  if (!available(day)) return Promise.resolve(null);
  if (!doorRequests.has(day)) {
    const request = fetch(doorContent.path(day), { cache: 'no-cache' })
      .then(response => {
        if (!response.ok) throw new Error('Door content unavailable');
        return response.json();
      })
      .then(entry => {
        if (!entry || typeof entry !== 'object' || !entry.fi || !entry.sv) {
          throw new Error('Invalid door content');
        }
        return entry;
      })
      .catch(() => {
        doorRequests.delete(day);
        return null;
      });
    doorRequests.set(day, request);
  }
  return doorRequests.get(day);
}

function entranceArt() {
  return `<span class="entrance-architecture" aria-hidden="true"><span class="entrance-stoneframe"></span><span class="entrance-fanlight"></span><span class="door-surface entrance-surface"><span class="door-leaf door-leaf-left"></span><span class="door-leaf door-leaf-right"></span><span class="door-shimmer"></span></span><span class="door-number entrance-number">24</span><span class="entrance-threshold"></span></span>`;
}
function particles(day) {
  const flake='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2L11.6 22M2 12L22 12.4M5 5L19 19M5 19L19 5M8 4L12 7L16 4M8 20L12 17L16 20" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/></svg>';
  return Array.from({length:18}, (_,j) => {
    const angle = (j * 137.5 + day * 19) * Math.PI / 180;
    const distance = 30 + (day * 7 + j * 13) % 57;
    const hoverDistance = 76 + (day * 11 + j * 17) % 87;
    const isFlake = j % 4 === 0;
    return `<i class="spark ${isFlake?'spark-flake':''}" style="--x:${Math.cos(angle)*distance}px;--y:${Math.sin(angle)*distance - 25}px;--hover-x:${Math.cos(angle)*hoverDistance}px;--hover-y:${Math.sin(angle)*hoverDistance - 32}px;--delay:${j*14}ms;--hover-delay:-${(j*137+day*53)%1800}ms;--size:${isFlake?12+(day+j)%8:5+(day+j)%7}px;--spin:${day*13+j*47}deg">${isFlake?flake:''}</i>`;
  }).join('');
}
function prepareDoor(button) {
  if (button.dataset.magicReady) return;
  button.dataset.magicReady='true';
  button.querySelector('.door-enchantment').innerHTML='<i class="magic-glow"></i><i class="magic-rays"></i><i class="magic-orbit orbit-outer"></i><i class="magic-orbit orbit-inner"></i><i class="magic-star"></i>';
  button.querySelector('.door-sparks').innerHTML=particles(Number(button.dataset.day));
}
function available(day, now = new Date()) {
  if (!Number.isInteger(day) || day < 1 || day > doorContent.total) return false;
  return (localPreview && $('preview').checked) || calendarAccess.available(day, now);
}
function save() {
  try {
    localStorage.setItem('on-opened-2026', JSON.stringify(opened));
  } catch {}
}
function render() {
  const t = copy[lang];
  document.documentElement.lang = lang;
  document.querySelector('header .brand').setAttribute('aria-label', t.home);
  $('close').setAttribute('aria-label', t.close);
  document.title = lang === 'fi' ? 'Oi jouluyö — 24 kirjaa kohti valoa' : 'O helga natt — 24 böcker mot ljuset';
  for (const [id,key] of Object.entries({'heading':'heading','description':'description','date-note':'date','preview-label':'preview','footer-copy':'footer','back-top':'top'})) { const target = $(id); if (target) target.innerHTML = t[key]; }
  const archiveLink = $('archive-link');
  if (archiveLink) {
    archiveLink.textContent = lang === 'sv' ? 'Podcastarkiv' : 'Podcastarkisto';
    archiveLink.href = `avsnitt/?lang=${lang}`;
  }
  document.querySelector('.calendar-section').setAttribute('aria-label', lang === 'fi' ? 'Joulukalenteri' : 'Julkalender');
  document.querySelectorAll('.lang').forEach(b => {
    b.classList.toggle('active', b.dataset.lang === lang);
    b.setAttribute('aria-pressed', String(b.dataset.lang === lang));
    b.setAttribute('aria-label', b.dataset.lang === 'fi' ? 'Suomi' : 'Svenska');
  });
  $('doors').innerHTML = calendarDesign.order.map((day, slot) => {
    const unlocked = available(day), bay = slot === 22;
    const entryLabel = day === 24 ? (lang === 'fi' ? 'Pääsisäänkäynti, pariovet. ' : 'Huvudingång, pardörrar. ') : '';
    const label = `${entryLabel}${day}. ${t.day}${unlocked ? '' : ', '+t.locked+' '+day+'. '+t.day}`;
    return `<button class="door ${day===24?'door-entrance':bay?'door-bay':''} ${opened.includes(day)?'opened':''}" data-day="${day}" data-effect="${effectFor(day)}" aria-label="${escapeHTML(label)}" aria-haspopup="dialog" style="${effectStyle(day)}"><span class="door-enchantment" aria-hidden="true"></span><span class="door-light" aria-hidden="true"></span>${day===24?entranceArt():`<span class="door-surface">${coverArt(day - 1)}<span class="door-shimmer" aria-hidden="true"></span><span class="door-number" aria-hidden="true">${String(day).padStart(2,'0')}</span></span>${bay?'<span class="bay-rail" aria-hidden="true"></span>':''}`}<span class="door-sparks" aria-hidden="true"></span></button>`;
  }).join('') + '<button type="button" class="facade-relief" id="winter-window" aria-label="Jouluikkunan yllätykset"><span aria-hidden="true">✦</span></button>';
  document.querySelectorAll('.door').forEach(button => {
    applyTheme(button, doorThemes.get(Number(button.dataset.day)));
    button.onpointerenter = button.onmouseenter = button.onfocus = () => prepareDoor(button);
    button.onclick = () => {prepareDoor(button);openDoor(+button.dataset.day,button);};
  });
  document.dispatchEvent(new Event('calendar-language'));
}
function startChristmasReveal(day, button) {
  const bounds=button.getBoundingClientRect();
  const x=bounds.left+bounds.width/2,y=bounds.top+bounds.height/2;
  const overlay=document.createElement('div');
  overlay.className='festive-opening';overlay.setAttribute('aria-hidden','true');
  overlay.dataset.effect=effectFor(day);
  overlay.style.cssText=`--origin-x:${x}px;--origin-y:${y}px;--celebration-turn:${day*13}deg`;
  const star='<svg viewBox="0 0 24 24"><path d="M12 1L15 8L23 12L15 15L12 23L9 15L1 12L9 8Z" fill="currentColor"/><path d="M12 5V19M5 12H19" stroke="#f4c095" stroke-width=".7" fill="none"/></svg>';
  const snow='<svg viewBox="0 0 24 24"><path d="M12 2L11.7 22M2 12L22 12.3M5 5L19 19M5 19L19 5M8 4L12 7L16 4M8 20L12 17L16 20" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" fill="none"/></svg>';
  const radius=Math.min(window.innerWidth*.6,window.innerHeight*.48);
  overlay.innerHTML='<div class="festive-field"></div><div class="festive-beam"></div><div class="festive-core"><i class="festive-ring"></i><i class="festive-ring second"></i><i class="festive-compass"></i></div>'+Array.from({length:32},(_,i)=>{
    const angle=(i*137.5+day*17)*Math.PI/180;
    const distance=55+radius*(.4+((i*17+day)%57)/100);
    return `<i class="festive-star ${i%3===0?'drawn-flake':''}" style="--travel-x:${Math.cos(angle)*distance}px;--travel-y:${Math.sin(angle)*distance-55}px;--spark-delay:${i*11}ms;--spark-size:${10+(i*7+day)%17}px;--spark-turn:${i*47+day*11}deg">${i%3===0?snow:star}</i>`;
  }).join('');
  document.body.append(overlay);
  window.setTimeout(()=>overlay.remove(),2450);
}
function openDoor(day, button) {
  if (opening || closing) return;
  if (!available(day) || reducedMotion.matches) { show(day); return; }
  opening = true;
  const content = loadDoor(day);
  button.classList.add('opening');
  button.setAttribute('aria-busy', 'true');
  document.querySelector('.house').classList.add('welcoming');
  startChristmasReveal(day,button);
  setTimeout(() => {
    try { show(day, content); }
    finally {
      button.classList.remove('opening');
      button.removeAttribute('aria-busy');
      document.querySelector('.house').classList.remove('welcoming');
      opening = false;
    }
  }, 360);
}
function makeDoorStory(day, title, art) {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1920;
  const ink = canvas.getContext('2d');
  ink.fillStyle = '#071e22';
  ink.fillRect(0, 0, 1080, 1920);
  ink.fillStyle = '#1d7874';
  ink.fillRect(84, 108, 912, 1704);
  ink.fillStyle = '#071e22';
  ink.fillRect(108, 132, 864, 1656);
  ink.fillStyle = '#ee2e31';
  ink.fillRect(108, 132, 864, 13);
  ink.fillStyle = '#f4c095';
  ink.textAlign = 'center';
  ink.font = 'bold 48px monospace';
  ink.fillText(lang === 'sv' ? 'O HELGA NATT' : 'OI JOULUYÖ', 540, 335, 720);
  ink.font = '40px monospace';
  ink.fillText(`${day}. ${copy[lang].day}`, 540, 417, 720);
  if (art?.complete && art.naturalWidth) {
    ink.drawImage(art, 339, 508, 402, 528);
  } else {
    ink.font = '164px Georgia';
    ink.fillText('✦', 540, 825);
  }
  ink.font = 'bold 82px Georgia';
  const words = title.split(/\s+/);
  const lines = [];
  let line = '';
  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (line && ink.measureText(candidate).width > 730) {
      lines.push(line);
      line = word;
    } else {
      line = candidate;
    }
  }
  lines.push(line);
  const shown = lines.length > 4 ? [...lines.slice(0, 3), `${lines[3]}…`] : lines;
  shown.forEach((text, index) => ink.fillText(text, 540, 1180 + index * 91, 730));
  ink.fillStyle = '#ee2e31';
  ink.fillRect(474, 1610, 132, 8);
  return canvas.toDataURL('image/png');
}

function bindDoorSharing(day, title) {
  const t = copy[lang];
  const calendarTitle = lang === 'sv' ? 'O helga natt' : 'Oi jouluyö';
  const link = new URL('./', location.href);
  link.searchParams.set('luukku', day);
  link.searchParams.set('lang', lang);
  const url = link.href;
  const subject = `${t.door} ${day} – ${title}`;
  const message = `${subject}\n${url}`;
  const event = `${calendarTitle} · ${subject}\n${day}. ${t.day}\n\n${url}`;
  const shareData = { title: subject, url };
  const linkField = $('door-share-url');
  const status = $('door-share-status');
  const shareApp = $('door-share-app');
  linkField.value = url;
  $('door-share-email').href = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message.replace('\n', '\r\n'))}`;
  $('door-share-whatsapp').href = `https://wa.me/?text=${encodeURIComponent(message)}`;
  $('door-share-facebook').href = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`;
  shareApp.hidden = !navigator.share || (navigator.canShare && !navigator.canShare(shareData));
  shareApp.onclick = async () => {
    try {
      await navigator.share(shareData);
    } catch (error) {
      if (error.name !== 'AbortError') status.textContent = t.shareUnavailable;
    }
  };
  async function copyShareText(value, success, fallback) {
    try {
      await navigator.clipboard.writeText(value);
      status.textContent = success;
    } catch {
      fallback.hidden = false;
      fallback.value = value;
      fallback.focus();
      fallback.select();
      status.textContent = t.shareManual;
    }
  }
  $('door-share-copy').onclick = () => copyShareText(url, t.shareCopied, linkField);
  $('door-share-event').onclick = () => copyShareText(event, t.storyEventCopied, $('door-share-event-text'));
  const story = $('door-share-story');
  const preview = $('door-share-story-preview');
  const art = new Image();
  // Reuse the already cached window illustration; create the large share image only on request.
  art.src = `assets/door-art/${doorContent.number(day)}.svg`;
  story.onclick = () => {
    story.href = makeDoorStory(day, title, art);
    story.download = `${lang === 'sv' ? 'lucka' : 'luukku'}-${doorContent.number(day)}.png`;
    preview.querySelector('img').src = story.href;
    preview.hidden = false;
  };
}

function closeDoorButton() {
  return `<div class="door-close-area"><button type="button" class="door-close-bottom" id="close-door">
    <svg class="door-close-symbol" viewBox="0 0 40 40" aria-hidden="true"><path d="M5 4h22v32H5z" fill="#f4c095"/><path d="M11 9l17-5v32l-17-5z" fill="#ee2e31"/><circle cx="23" cy="20" r="1.8" fill="#071e22"/><path d="M34 9v12m-6-6h12" stroke="#f4c095" stroke-width="2"/></svg>
    <span>${copy[lang].closeDoor}</span><span class="door-close-star" aria-hidden="true">✦</span>
  </button></div>`;
}

function closeDoor() {
  const modal = $('book-modal');
  if (!modal.open || closing) return;
  closing = true;
  doorComments.unmount();
  contentRevision++;
  modal.classList.remove('revealing');
  modal.classList.add('closing');
  // Stop playback immediately, keeping the player's dimensions during the exit.
  modal.querySelectorAll('iframe').forEach(frame => { frame.src = 'about:blank'; });
  if (reducedMotion.matches) modal.close();
  else closeTimer = setTimeout(() => { if (modal.open) modal.close(); }, 360);
}

function finishDoorClose() {
  const modal = $('book-modal');
  if (modal.open) return;
  clearTimeout(closeTimer);
  closing = false;
  contentRevision++;
  modal.classList.remove('closing', 'revealing');
  $('modal-content').replaceChildren();
  const home = new URL(location.href);
  home.searchParams.delete('luukku');
  if (!localPreview) home.searchParams.delete('esikatselu');
  home.hash = '';
  history.replaceState(null, '', home.pathname + home.search);
  const door = document.querySelector(`.door[data-day="${current}"]`);
  if (door) {
    door.focus({preventScroll: true});
    door.scrollIntoView({block: 'center', behavior: reducedMotion.matches ? 'instant' : 'smooth'});
    if (!reducedMotion.matches) {
      door.classList.add('homecoming');
      setTimeout(() => door.classList.remove('homecoming'), 900);
    }
  }
}

function renderDoorEntry(day, entry) {
  const t = copy[lang];
  const chosen = entry[lang];
  const other = entry[lang === 'fi' ? 'sv' : 'fi'];
  const field = key => doorContent.text(chosen[key]) || doorContent.text(other[key]);
  const title = field('otsikko') || `${t.door} ${day}`;
  const author = doorContent.text(entry.tekija);
  const bookTitle = doorContent.text(entry.kirjanNimi);
  const performer = doorContent.text(entry.esittaja);
  const trackTitle = doorContent.text(entry.kappaleenNimi);
  const themes = calendarDesign.split(field('teema'));
  const canonicalThemes = calendarDesign.split(entry.fi?.teema || field('teema'));
  const image = doorContent.imageUrl(entry.kuva);
  const wideImage = entry.kuvaLevea === true;
  const video = doorContent.video(entry.youtube, lang);
  const videoPlay = video?.provider === 'NRK' ? (lang === 'sv' ? 'Spela NRK-videon' : 'Toista NRK-video') : t.play;
  const videoWatch = video?.provider === 'NRK' ? (lang === 'sv' ? 'Öppna på NRK' : 'Avaa NRK:ssa') : t.watch;
  const music = doorContent.appleMusic(entry.appleMusic, lang);
  const musicEmbed = doorContent.appleMusicEmbed(entry.appleMusic, lang);
  const paragraphs = field('teksti').split(/\n\s*\n/).filter(Boolean)
    .map(text => `<p class="door-paragraph">${doorContent.formatInline(text)}</p>`).join('');
  const finnaQuery = encodeURIComponent([bookTitle || title, author].filter(Boolean).join(' '));
  const art = image
    ? `${wideImage ? `<a class="door-image-zoom" href="${escapeHTML(image)}" target="_blank" rel="noopener noreferrer" aria-label="${t.openImage}">` : ''}<img class="modal-illustration" src="${escapeHTML(image)}" alt="${escapeHTML(field('kuvateksti'))}" decoding="async">${wideImage ? `<span class="door-image-hint">${t.openImage}</span></a>` : ''}`
    : `<div class="modal-cover">${coverArt(day - 1, false)}<span class="door-number" aria-hidden="true">${doorContent.number(day)}</span></div>`;

  $('modal-content').innerHTML = `
    <div class="modal-grid${wideImage ? ' modal-grid-wide' : ''}">
      <figure class="modal-art">${art}</figure>
      <div class="modal-text">
        <div class="modal-date">${day}${lang === 'sv' ? '' : '.'} ${t.day}</div>
        <h2 id="door-title">${escapeHTML(title)}</h2>
        ${themes.length ? `<div class="door-themes">${themes.map((name, index) => `<span class="door-theme" style="--theme-color:${calendarDesign.color(canonicalThemes[index] || name)};--theme-ink:${calendarDesign.foreground(calendarDesign.color(canonicalThemes[index] || name))}">${escapeHTML(name)}</span>`).join('')}</div>` : ''}
        ${bookTitle ? `<div class="door-book"><span>${t.book}</span><strong>${escapeHTML(bookTitle)}</strong>${author ? `<span class="author">${escapeHTML(author)}</span>` : ''}</div>` : author ? `<div class="author">${escapeHTML(author)}</div>` : ''}
        <div class="door-links">
          <a href="https://www.finna.fi/Search/Results?lookfor=${finnaQuery}&amp;type=AllFields&amp;lng=${lang}" target="_blank" rel="noopener noreferrer">${day === doorContent.total ? t.listen : t.link}</a>
          ${music ? `<a href="${escapeHTML(music)}" target="_blank" rel="noopener noreferrer">${t.music}</a>` : ''}
        </div>
      </div>
    </div>
    <div class="door-body">${paragraphs}</div>
    ${performer || trackTitle || musicEmbed ? `<section class="door-music" aria-label="${t.musicSection}">
      ${trackTitle ? `<h3 class="door-track-title">${escapeHTML(trackTitle)}</h3>` : ''}
      ${performer ? `<p class="door-performer">${escapeHTML(performer)}</p>` : ''}
      ${musicEmbed ? `<iframe class="apple-music-player" src="${escapeHTML(musicEmbed)}" title="${escapeHTML([t.applePlayer, performer, trackTitle].filter(Boolean).join(' · '))}" height="${new URL(musicEmbed).searchParams.has('i') || new URL(musicEmbed).pathname.includes('/song/') ? 175 : 450}" loading="lazy" allow="autoplay *; encrypted-media *; fullscreen *; clipboard-write" referrerpolicy="strict-origin-when-cross-origin"></iframe>` : ''}
    </section>` : ''}
    ${video ? `<section class="door-video">
      <div id="video-player" class="video-player"><button id="play-video" type="button">${videoPlay}</button></div>
      <a href="${escapeHTML(video.url)}" target="_blank" rel="noopener noreferrer">${videoWatch}</a>
    </section>` : ''}
    <section class="door-share" aria-labelledby="door-share-title">
      <h3 id="door-share-title">${t.share}</h3>
      <div class="door-share-panel">
        <div class="door-share-links">
          <div class="door-share-actions">
            <button type="button" id="door-share-copy">${t.shareCopy}</button>
            <button type="button" id="door-share-app" hidden>${t.shareApp}</button>
            <a id="door-share-email">${t.shareEmail}</a>
            <a id="door-share-whatsapp" target="_blank" rel="noopener noreferrer">WhatsApp</a>
            <a id="door-share-facebook" target="_blank" rel="noopener noreferrer">Facebook</a>
          </div>
          <label class="door-share-address" for="door-share-url">${t.shareLinkLabel}</label>
          <input id="door-share-url" type="url" readonly>
        </div>
        <section class="door-share-instagram" aria-labelledby="door-share-instagram-title">
          <h4 id="door-share-instagram-title">Instagram</h4>
          <div class="door-share-actions">
            <a id="door-share-story" href="#" download>${t.storyDownload}</a>
            <button type="button" id="door-share-event">${t.storyEvent}</button>
          </div>
          <p>${t.storyHelp}</p>
          <textarea id="door-share-event-text" rows="4" aria-label="${t.storyEvent}" readonly hidden></textarea>
          <div id="door-share-story-preview" hidden>
            <p>${t.storySave}</p>
            <img alt="${t.storyImage}" width="180" height="320">
          </div>
        </section>
      </div>
      <p id="door-share-status" role="status"></p>
    </section>
    ${doorComments.section(lang)}
    ${closeDoorButton()}`;
  $('close-door').onclick = closeDoor;
  bindDoorSharing(day, title);
  doorComments.mount(day, lang);
  const play = $('play-video');
  if (play) play.onclick = () => {
    const frame = document.createElement('iframe');
    frame.title = `${video.provider} · ${title}`;
    frame.src = video.embed;
    frame.allow = 'autoplay; encrypted-media; picture-in-picture';
    frame.allowFullscreen = true;
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    $('video-player').replaceChildren(frame);
    frame.focus();
  };
}

async function show(day, content) {
  if (closing || !Number.isInteger(day) || day < 1 || day > doorContent.total) return;
  doorComments.unmount();
  current = day;
  const revision = ++contentRevision;
  const t = copy[lang];
  const modal = $('book-modal');
  const target = $('modal-content');
  const unlocked = available(day);
  modal.dataset.effect = effectFor(day);
  modal.style.cssText = effectStyle(day);
  modal.classList.remove('revealing');
  target.innerHTML = unlocked
    ? `<p class="modal-date">${doorContent.number(day)} / ${doorContent.total}</p><p role="status">${t.loading}</p>`
    : `<p class="modal-date">${doorContent.number(day)} / ${doorContent.total}</p><h2 id="door-title">${t.locked} ${day}${lang === 'sv' ? '' : '.'} ${t.day}</h2><p>${t.lockedText}</p>${closeDoorButton()}`;
  if (unlocked) modal.setAttribute('aria-label', `${t.door} ${day}`);
  else modal.setAttribute('aria-label', `${t.locked} ${day}${lang === 'sv' ? '' : '.'} ${t.day}`);
  if (!modal.open) modal.showModal();
  if (!unlocked) { $('close-door').onclick = closeDoor; return; }

  const entry = await (content || loadDoor(day));
  if (revision !== contentRevision || !modal.open) return;
  if (!available(day)) { show(day); return; }
  if (!entry) {
    target.innerHTML = `<p role="status">${t.loadError}</p><button type="button" id="retry-door" class="door-retry">${t.retry}</button>${closeDoorButton()}`;
    $('retry-door').onclick = () => show(day);
    $('close-door').onclick = closeDoor;
    return;
  }
  if (!entry.fi.teksti?.trim() && !entry.sv.teksti?.trim()) {
    // Let a later click pick up the story as soon as it has been published.
    doorRequests.delete(day);
    target.innerHTML = `<p class="modal-date">${doorContent.number(day)} / ${doorContent.total}</p><p role="status">${t.lockedText}</p>${closeDoorButton()}`;
    $('close-door').onclick = closeDoor;
    return;
  }
  if (!opened.includes(day)) {
    opened.push(day);
    save();
    document.querySelector(`.door[data-day="${day}"]`)?.classList.add('opened');
  }
  renderDoorEntry(day, entry);
  modal.setAttribute('aria-label', $('door-title').textContent);
  requestAnimationFrame(() => {
    if (revision === contentRevision && modal.open) modal.classList.add('revealing');
  });
}
document.querySelectorAll('.lang').forEach(button => button.onclick = () => {
  lang = button.dataset.lang; siteLanguage.choose(lang); render();
  if ($('book-modal').open) show(current);
});
$('preview').onchange = () => { render(); if ($('book-modal').open) show(current); };
$('close').onclick = closeDoor;
$('book-modal').addEventListener('cancel', event => { event.preventDefault(); closeDoor(); });
$('book-modal').addEventListener('close', finishDoorClose);
$('book-modal').addEventListener('click', e => {
  if (e.target !== $('book-modal')) return;
  const r = e.target.getBoundingClientRect();
  if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) closeDoor();
});
render();
const linkedDay = Number(query.get('luukku'));
if (Number.isInteger(linkedDay) && linkedDay >= 1 && linkedDay <= doorContent.total) show(linkedDay);
let calendarDate = calendarAccess.dateKey();
let midnightTimer;
function refreshCalendarDate() {
  const nextDate = calendarAccess.dateKey();
  if (nextDate !== calendarDate) {
    calendarDate = nextDate;
    render();
    const modal = $('book-modal');
    if (modal.open && (!available(current) || !modal.querySelector('.door-body'))) show(current);
  }
}
function scheduleCalendarMidnight() {
  clearTimeout(midnightTimer);
  midnightTimer = setTimeout(() => {
    refreshCalendarDate();
    scheduleCalendarMidnight();
  }, calendarAccess.untilMidnight());
}
function resumeCalendarDate() {
  refreshCalendarDate();
  scheduleCalendarMidnight();
}
scheduleCalendarMidnight();
document.addEventListener('visibilitychange', () => { if (!document.hidden) resumeCalendarDate(); });
window.addEventListener('focus', resumeCalendarDate);
window.addEventListener('pageshow', resumeCalendarDate);
