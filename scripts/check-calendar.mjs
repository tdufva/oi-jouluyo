import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
import {parseSubmission} from './parse-door.mjs';
const root = new URL('../', import.meta.url);
const context = vm.createContext({URL, document:{baseURI:'https://ohelga.blog/'}});
for (const file of ['calendar-design.js','door-content.js']) vm.runInContext(await readFile(new URL(file, root), 'utf8'), context);
const design = vm.runInContext('calendarDesign', context);
const content = vm.runInContext('doorContent', context);
assert.equal(design.order.length,24);
assert.equal(new Set(design.order).size,24);
assert.deepEqual([...design.order].sort((a,b)=>a-b),Array.from({length:24},(_,i)=>i+1));
assert.equal(design.order.at(-1),24);
assert.ok(design.order.slice(0,23).every((day, index)=>day!==index+1));
for (const [fi, sv] of design.themes) assert.equal(design.color(fi),design.color(sv));
assert.equal(design.color('  RAUHA '),design.color('Rauha'));
assert.equal(design.color('Uusi tuntematon teema'),design.color('Uusi tuntematon teema'));
assert.deepEqual([...design.split('Toivo, Rauha, toivo, , Rakkaus')],['Toivo','Rauha','Rakkaus']);
const html = await readFile(new URL('index.html',root),'utf8');
const container = html.slice(html.indexOf('<div id="doors" class="doors">')).split('</div>')[0];
const rendered = [...container.matchAll(/<button\b[^>]*data-day="(\d+)"/g)];
assert.deepEqual(rendered.map(match=>Number(match[1])),[...design.order]);
assert.match(rendered.at(-1)[0],/class="[^"]*door-entrance/);
assert.match(rendered[22][0],/class="[^"]*door-bay/);
assert.equal((container.match(/class="bay-rail"/g)||[]).length,1);
const themes = JSON.parse(await readFile(new URL('luukut/teemat.json',root),'utf8'));
for (let day=1;day<=24;day++) {
 const entry=JSON.parse(await readFile(new URL('luukut/'+String(day).padStart(2,'0')+'.json',root),'utf8'));
 assert.deepEqual(themes[day],[...design.split(entry.fi.teema)]);
 assert.ok(rendered.find(match=>Number(match[1])===day)[0].includes('data-theme-color="'+design.color(themes[day][0])+'"'));
}
const url='https://music.apple.com/fi/album/o-helga-natt/123456789?i=987654321';
const iframe='<iframe allow="autoplay *; encrypted-media *" style="height:175px" src="https://embed.music.apple.com/fi/album/o-helga-natt/123456789?i=987654321&amp;autoplay=1" onload="alert(1)"></iframe>';
assert.equal(content.appleMusic(iframe),url);
assert.equal(content.appleMusicEmbed(url),url.replace('music.apple.com','embed.music.apple.com'));
assert.ok(!content.appleMusicEmbed(iframe).includes('autoplay'));
for (const value of ['javascript:alert(1)','https://music.apple.com.evil.test/fi/song/a/1','https://user:pass@music.apple.com/fi/song/a/1','https://music.apple.com:8443/fi/song/a/1','<script>alert(1)</script>','<iframe src="https://evil.test/"></iframe>','https://music.apple.com/fi/artist/someone/1']) {
 assert.equal(content.appleMusic(value),'',value);
 assert.equal(content.appleMusicEmbed(value),'',value);
}
const submission=parseSubmission('Luukku: 7\nOtsikko: Pieni valo\nTeema: Toivo, Rauha\n\nKirjan tekijä: Kirjailija\nKirjan nimi: Kirjan nimi\nKuvan linkki: https://example.com/book.jpg\n\nEsittäjä: Esittäjä\nKappaleen nimi: O helga natt\nYoutube linkki: https://youtu.be/abcdefghijk\nApple Music embed iframe koodi:\n'+iframe+'\n\nLuukun teksti:\nEnsimmäinen kappale.\n\nOtsikko: tämäkin kuuluu tekstiin.');
assert.equal(submission.day,7);
assert.equal(submission.kirjanNimi,'Kirjan nimi');
assert.equal(submission.teema,'Toivo, Rauha');
assert.equal(submission.appleMusic,iframe);
assert.equal(submission.teksti,'Ensimmäinen kappale.\n\nOtsikko: tämäkin kuuluu tekstiin.');
assert.throws(()=>parseSubmission('Luukku: 25\nOtsikko: X\nLuukun teksti: Y'));
assert.throws(()=>parseSubmission('Otsikko: X\nOtsikko: Y\nLuukun teksti: Z'));
console.log('Door identity/order, portal and bay positions, theme colours, safe Apple embeds and pasted content verified.');
// Render the real modal function with independent book/song metadata and untrusted iframe attributes.
const nodes=new Map();
context.$=id=>{if(!nodes.has(id))nodes.set(id,{innerHTML:'',onclick:null});return nodes.get(id);};
context.lang='fi';
context.copy={fi:{door:'Luukku',day:'joulukuuta',book:'Kirja',applePlayer:'Apple Music -soitin',musicSection:'Musiikki'}};
context.escapeHTML=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
context.coverArt=()=>'<img alt="">'; context.bindDoorSharing=()=>{};
const app=await readFile(new URL('app.js',root),'utf8');
vm.runInContext(app.slice(app.indexOf('function renderDoorEntry('),app.indexOf('\nasync function show(')),context);
context.renderDoorEntry(1,{
 fi:{otsikko:'Luukun otsikko',teema:'Toivo, Rauha',teksti:'Kappale yksi.\n\nKappale kaksi.',kuvateksti:''},sv:{},
 tekija:'Kirjailija',kirjanNimi:'Kirjan nimi <script>',esittaja:'Laulaja',kappaleenNimi:'O helga natt',appleMusic:iframe,kuva:'',youtube:''
});
const modal=nodes.get('modal-content').innerHTML;
assert.ok(modal.includes('Kirjan nimi &lt;script&gt;'));
assert.ok(modal.includes('Laulaja')&&modal.includes('O helga natt'));
assert.equal((modal.match(/class="door-theme"/g)||[]).length,2);
assert.ok(modal.includes('class="apple-music-player"'));
assert.ok(!modal.includes('onload='));
assert.ok(modal.includes('height="175"'));
assert.equal((modal.match(/class="door-paragraph"/g)||[]).length,2);
console.log('Book/song metadata, theme tags, paragraphs and sanitized inline Apple Music player verified.');
