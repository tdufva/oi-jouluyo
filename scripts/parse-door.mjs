/* Assistant helper: parse a pasted submission without publishing or translating it. */
import {readFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
const names = {
  'luukku':'day', 'otsikko':'otsikko', 'teema':'teema', 'kirjan tekijä':'tekija',
  'kirjan nimi':'kirjanNimi', 'kuvan linkki':'kuva', 'esittäjä':'esittaja',
  'kappaleen nimi':'kappaleenNimi', 'youtube linkki':'youtube', 'youtube-linkki':'youtube',
  'apple music embed iframe koodi':'appleMusic', 'apple music -linkki':'appleMusic', 'apple music linkki':'appleMusic',
  'luukun teksti':'teksti'
};
export function parseSubmission(input) {
  const values = {};
  let current;
  for (const line of input.replace(/\r\n?/g, '\n').split('\n')) {
    if (current === 'teksti') { values[current] += '\n' + line; continue; }
    const match = line.match(/^\s*(?:\*\*)?([^:]+?):(?:\*\*)?\s*(.*)$/);
    const field = match && names[match[1].trim().toLocaleLowerCase('fi')];
    if (field) {
      if (Object.hasOwn(values, field)) throw new Error('Kenttä on kahdesti: ' + match[1]);
      current = field; values[field] = match[2];
    } else if (current) values[current] += '\n' + line;
    else if (line.trim()) throw new Error('Aloita rivillä Luukku: 1 tai Otsikko:.');
  }
  for (const key of Object.keys(values)) values[key] = values[key].trim();
  for (const name of ['kuva', 'youtube', 'appleMusic']) {
    if (!values[name]) continue;
    values[name] = values[name].replace(/\[(https:\/\/[^\]]+)\]\((https:\/\/[^)]+)\)/g, (_, label, url) => url);
    if (name === 'appleMusic') values[name] = values[name].replace(/\\([<>*])/g, '$1');
  }
  if (!values.otsikko || !values.teksti) throw new Error('Otsikko ja luukun teksti tarvitaan.');
  if (values.day && !/^(?:0?[1-9]|1\d|2[0-4])$/.test(values.day)) throw new Error('Luukun numeron pitää olla 1–24.');
  if (values.day) values.day = Number(values.day);
  values.teema = [...new Set((values.teema || '').split(',').map(value => value.trim()).filter(Boolean))].join(', ');
  return values;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  let input = '';
  if (process.argv[2]) input = await readFile(process.argv[2], 'utf8');
  else { process.stdin.setEncoding('utf8'); for await (const chunk of process.stdin) input += chunk; }
  console.log(JSON.stringify(parseSubmission(input), null, 2));
}
