/* A fixed, spatial reading order. The portal stays in its architectural position. */
const calendarDesign = (() => {
  const order = Object.freeze([17, 6, 21, 9, 14, 2, 11, 23, 4, 19, 8, 15, 3, 22, 12, 7, 20, 5, 16, 10, 1, 18, 13, 24]);
  // Related themes share an ink family, with individual mixed tones.
  const themes = [
    ['Anteliaisuus', 'Generositet', '#d99b70'], ['Odotus', 'Väntan', '#789b94'],
    ['Näkeminen', 'Att se', '#b5a77f'], ['Armo', 'Nåd', '#aab39b'],
    ['Uusi alku', 'En ny början', '#85a780'], ['Yhteys', 'Gemenskap', '#408d83'],
    ['Jakaminen', 'Att dela', '#c48766'], ['Lapsen katse', 'Barnets blick', '#d4b984'],
    ['Myötätunto', 'Medkänsla', '#ce8f83'], ['Koti', 'Hem', '#b78766'],
    ['Rohkeus', 'Mod', '#ee2e31'], ['Lahja', 'Gåvan', '#edb07e'],
    ['Ihmettely', 'Förundran', '#97b2ac'], ['Valo pimeässä', 'Ljus i mörkret', '#e8be86'],
    ['Ihmisarvo', 'Människovärde', '#bc6957'], ['Yksinäisyys', 'Ensamhet', '#628786'],
    ['Kohtaaminen', 'Möten', '#5b9d91'], ['Pieni rohkeus', 'Det lilla modet', '#de6a51'],
    ['Talven taittuminen', 'Vintern vänder', '#91a995'], ['Ihme', 'Under', '#b8b38e'],
    ['Vastuu', 'Ansvar', '#477e73'], ['Joulun taika', 'Julens magi', '#df8b6b'],
    ['Rauha', 'Fred', '#679289'], ['Toivo', 'Hopp', '#f4c095'],
    ['Rakkaus', 'Kärlek', '#d88179'], ['Ystävyys', 'Vänskap', '#dca97e'],
    ['Solidaarisuus', 'Solidaritet', '#338780'], ['Vapaus', 'Frihet', '#bdac78'],
    ['Oikeudenmukaisuus', 'Rättvisa', '#c65548'], ['Luonto', 'Natur', '#78986b'],
    ['Usko', 'Tro', '#9da5af'], ['Muistot', 'Minnen', '#b49b87'],
    ['Inhimillisyys', 'Medmänsklighet', '#c77e6b'],
    ['Maailmantuska', 'Världssmärta', '#668489'], ['Paatos', 'Patos', '#cd5b4b'],
    ['Nostalgia', 'Nostalgi', '#bd9678'], ['Nuoruus', 'Ungdom', '#e6aa72'],
    ['Aika', 'Tid', '#678f88'], ['Ikääntyminen', 'Åldrande', '#9296a0'],
    ['Hyväksi havaitun kaavan tuoma turva', 'Tryggheten i ett beprövat koncept', '#88a394'],
    ['Seikkailu', 'Äventyr', '#c79362'], ['Alfa-uros', 'Alfahanne', '#c85644'],
    ['Antiikin Kreikka', 'Antikens Grekland', '#c6bca1'], ['Elokuva', 'Film', '#537c78'],
    ['Romaani', 'Roman', '#bd9678'], ['Ranska', 'Frankrike', '#537c78'],
    ['Hedonismi', 'Hedonism', '#edb07e'], ['Romantiikka', 'Romantik', '#d88179'],
    ['Mustasukkaisuus', 'Svartsjuka', '#477e73'],
    ['Villapaita', 'Ylletröja', '#c6bca1'], ['Dekkari', 'Deckare', '#537c78'],
    ['Suomi', 'Finland', '#97b2ac'], ['Islanti', 'Island', '#628786'],
    ['Murha', 'Mord', '#c65548'],
    ['Saksa', 'Tyskland', '#9296a0'], ['Toinen maailmansota', 'Andra världskriget', '#668489'],
    ['Natsit', 'Nazister', '#c65548'], ['Hollywood', 'Hollywood', '#edb07e'],
    ['Taide', 'Konst', '#d99b70'],
    ['Dystopia', 'Dystopi', '#537c78'], ['Totuusseerumi', 'Sanningsserum', '#97b2ac'],
    ['Ajatusrikos', 'Sinnelagets brottslighet', '#c65548'],
    ['Ekologia', 'Ekologi', '#78986b'], ['Merilehmät', 'Sjökor', '#628786'],
    ['Tiede', 'Vetenskap', '#97b2ac'], ['Ihmisyys', 'Mänsklighet', '#c77e6b'],
    ['Elämäkerta', 'Biografi', '#b49b87'], ['Kuolema', 'Död', '#668489'],
    ['Puoliso', 'Livspartner', '#d88179'], ['Kirjailijat', 'Författare', '#bd9678'],
    ['Kirjailijapariskunta', 'Författarpar', '#dca97e'],
    ['Metafysiikka', 'Metafysik', '#9296a0'], ['Maailma', 'Världen', '#679289'],
    ['Kupla', 'Bubbla', '#dca97e'], ['Teknologia', 'Teknologi', '#537c78'],
    ['Mysteeri', 'Mysterium', '#789b94'], ['Elämä', 'Livet', '#85a780'],
    ['Irlanti', 'Irland', '#78986b'], ['Joulu', 'Jul', '#c65548'],
    ['Novelli', 'Novell', '#bd9678'],
    ['Ilmastonmuutos', 'Klimatförändring', '#477e73'],
    ['Tietämisen rajat', 'Vetandets gränser', '#9296a0'], ['Akatemia', 'Akademi', '#bd9678'],
    ['Ilmalaiva', 'Luftskepp', '#97b2ac'], ['Pohjoisnapa', 'Nordpolen', '#668489'],
    ['Ekoturismi', 'Ekoturism', '#78986b'], ['Suljettu huone', 'Det låsta rummet', '#b49b87'],
    ['Mao', 'Mao', '#cd5b4b'], ['Punainen kirja', 'Den lilla röda', '#ee2e31'],
    ['Vasemmisto', 'Vänstern', '#c77e6b'],
    ['Seksiriippuvuus', 'Sexmissbruk', '#c65548'], ['Uskottomuus', 'Otrohet', '#668489'],
    ['Puheenaihe', 'Snackis', '#e8be86'],
    ['Politiikka', 'Politik', '#edb647'], ['Porvari', 'Borgare', '#537c78'],
    ['Katuviisaus', 'Streetsmart', '#338780'], ['Luksus', 'Lyx', '#edb07e'],
    ['Trilleri', 'Thriller', '#c65548'], ['Manipulointi', 'Manipulation', '#668489'],
    ['Kustannusmaailma', 'Förlagsvärlden', '#bd9678'], ['Idealismi', 'Idealism', '#97b2ac'],
    ['Australia', 'Australien', '#cd7753'], ['Psykologinen romaani', 'Psykologisk roman', '#91a995'],
    ['Goottilainen kirjallisuus', 'Gotisk litteratur', '#537c78'],
    ['Julmys', 'Julmys', '#d65745'], ['Joulukirja', 'Julbok', '#408d83'],
    ['Paras O helga natt', 'Bästa O helga natt', '#edb647'],
    ['Perhe', 'Familjen', '#dca97e'],
    ['Ahvenanmaa', 'Åland', '#679289'], ['Kökar', 'Kökar', '#97b2ac'],
    ['Finlandia', 'Finlandia', '#edb647'],
    ['Uusikaarlepyy', 'Nykarleby', '#bc6957'], ['Vaasa', 'Vasa', '#537c78']
  ];
  const key = value => String(value).normalize('NFC').trim().toLocaleLowerCase('fi');
  const lookup = new Map(themes.flatMap(([fi, sv, color]) => [[key(fi), color], [key(sv), color]]));
  lookup.set('tiden', lookup.get('tid'));
  lookup.set('döden', lookup.get('död'));
  function split(value) {
    const unique = new Map();
    for (const item of (Array.isArray(value) ? value : String(value || '').split(','))) {
      const name = String(item).trim();
      if (name && !unique.has(key(name))) unique.set(key(name), name);
    }
    return [...unique.values()];
  }
  function color(theme = 'Toivo') {
    if (lookup.has(key(theme))) return lookup.get(key(theme));
    let hash = 0;
    for (const character of key(theme)) hash = (hash * 31 + character.codePointAt(0)) >>> 0;
    return themes[hash % themes.length][2];
  }
  function foreground(background) {
    const luminance = hex => {
      const rgb = hex.slice(1).match(/../g).map(value => parseInt(value, 16) / 255)
        .map(value => value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4);
      return rgb[0] * .2126 + rgb[1] * .7152 + rgb[2] * .0722;
    };
    const light = luminance(background), dark = luminance('#071e22'), pale = luminance('#fff0da');
    const contrast = luminance => (Math.max(light, luminance) + .05) / (Math.min(light, luminance) + .05);
    const ink = contrast(dark) >= contrast(pale) ? '#071e22' : '#fff0da';
    if (Math.max(contrast(dark), contrast(pale)) >= 4.5) return ink;
    return contrast(0) >= contrast(1) ? '#000000' : '#ffffff';
  }
  function style(value) {
    const colors = (split(value).length ? split(value) : ['Toivo']).map(color);
    const stops = colors.map((ink, index) => ink + ' ' + index / colors.length * 100 + '% ' + (index + 1) / colors.length * 100 + '%');
    return '--theme-color:' + colors[0] + ';--theme-ink:' + foreground(colors[0]) + ';--theme-bands:linear-gradient(90deg,' + stops.join(',') + ');';
  }
  return {order, themes, split, color, foreground, style};
})();
