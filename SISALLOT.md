# Luukkujen sisällöt keskustelussa

Liitä täytetty teksti tähän Codex-keskusteluun. Lisää ensimmäiseksi luukun numero. Voit kirjoittaa suomeksi tai ruotsiksi ja liittää kirjankannen kuvana samaan viestiin.

```text
Luukku: 1
Otsikko:
Teema:

Kirjan tekijä:
Kirjan nimi:
Kuvan linkki:

Esittäjä:
Kappaleen nimi:
Youtube linkki:
Apple Music embed iframe koodi:

Luukun teksti:
```

- Erota teemat pilkulla. Ensimmäinen on pääteema ja määrää luukun värin. Muut teemat näkyvät väriraitana ja avatussa luukussa nimettyinä merkkeinä.
- Kirjoita varsinainen teksti viimeiseksi. Tyhjät rivit erottavat kappaleet. Otsikko, kirjan nimi ja kappaleen nimi ovat eri tietoja.
- Apple Music -kenttään käy Applen iframe-koodi tai tavallinen kappaleen, albumin tai soittolistan linkki. Toteutus poimii vain Applen soittimen osoitteen; muita HTML-attribuutteja tai koodia ei suoriteta.
- Kuva, video ja Apple Music ovat valinnaisia. YouTube-linkki-kenttään käy myös NRK:n videolinkki. Soitin latautuu vasta toistopainikkeesta, ja videon voi avata myös suoraan palvelun omalla sivulla. Liitetty kirjankansi tallennetaan `assets/luukut/`-kansioon. Suoraa HTTPS-kuvaosoitetta voi myös käyttää.
- Avustaja tunnistaa kirjoituskielen, tekee toisen kieliversion ja säilyttää kirjailijan, kirjan ja esityksen tiedot alkuperäisinä, ellei muuta pyydetä. Kuvat saavat kuvauksen molemmilla kielillä.
- Jos teksti on vasta luonnos, kerro se viestissä. Muuten valmis sisältö viedään valitsemaasi luukkuun ja julkaistaan GitHub Pagesiin.

## Toteutus ja jatkomuutokset

Kukin luukku on `luukut/01.json`–`luukut/24.json`. `fi` ja `sv` sisältävät otsikon, teeman, tekstin ja kuvan kuvauksen. Yhteiset kentät ovat `tekija` (kirjan tekijä), `kirjanNimi`, `kuva`, `esittaja`, `kappaleenNimi`, `youtube` ja `appleMusic`. Vanhat tiedostot toimivat ilman uusia valinnaisia kenttiä.

Keskustelussa annetun tekstin jäsentämistä voi tarkistaa komennolla `node scripts/parse-door.mjs /polku/teksti.txt`. Tämä apuohjelma ei käännä eikä julkaise mitään. Avustaja täydentää molemmat kieliversiot ennen JSON-tiedoston tallentamista.

JSON-muutosten jälkeen aja `node scripts/sync-calendar.mjs`. Se päivittää etusivun staattisen luukkujärjestyksen ja värit sekä kevyen `luukut/teemat.json`-hakemiston. Etusivu lataa vain teematiedot; varsinaiset luukkutarinat ladataan luukkua avattaessa. Myös aiempi Mac-muokkain päivittää teemahakemiston julkaisun yhteydessä.

Luukkujen pysyvä järjestys ja teemojen värit ovat `calendar-design.js`-tiedostossa. Luukku 24 pysyy pariovena, ja erikoismuotoisen erkkeriluukun paikka pysyy alhaalla vasemmalla. Järjestys säilyy samana molemmilla kielillä, mobiilissa, sivua ladattaessa ja luukkuja jakaessa. Päivämäärälukitus ja jaettava linkki viittaavat aina luukun numeroon, eivät sen paikkaan.

Nykyiset teemavärit ovat talon punaisen, persikan, vihreän ja petroolin sävyjä: esimerkiksi rohkeus on punainen, rauha salvianvihreä ja toivo persikkainen. Uusi teema saa automaattisesti pysyvän värin, kunnes sille määritetään oma sävy. Saman teeman suomalainen ja ruotsalainen nimi yhdistetään samaan väriin; uusien teemojen käännökset pidetään samassa järjestyksessä.

Laajalle kollaasille voi asettaa `kuvaLevea: true`, jolloin kuva täyttää luukun leveyden ja sen voi avata suurempana. Luukun 3 kansikollaasi sisältää 17 alkuperäistä ruotsinkielistä kantta lukujärjestyksessä; lähdetiedot ovat `assets/luukut/03-gamache-cover-sources.json`-tiedostossa.

Tarkistukset: `node scripts/check-calendar.mjs`, `node scripts/check-calendar-access.mjs` ja `python3 scripts/check-editor.py`.
