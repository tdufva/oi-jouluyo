# Luukkukohtainen kommentointi

Tämä toteutus käyttää erillistä Supabase-projektia. Älä käytä muiden sivustojen tietokantaa.
Palvelun tilivalinta ja projektin mahdollinen hinta tarkistetaan ennen luomista.

## Käyttöönotto

1. Luo valittuun organisaatioon Ohelga-kommenttiprojekti EU-alueelle. Odota `ACTIVE_HEALTHY`-tilaa ja tarkista nykyiset taulut.
2. Ota `schema.sql` käyttöön. Sen `private`-taulut ja RPC ovat vain palvelimen käytössä, eivät selaimesta luettavissa.
3. Luo satunnainen vähintään 32 tavun ylläpitoavain. Tallenna vain SHA-256-tiiviste `private.ohelga_comment_admin`-tauluun. Avaimen selväkielinen versio pysyy Macin ohitetussa `.editor-data/comments-admin.json`-tiedostossa.
4. Julkaise `index.ts` ja `handler.mjs` nimellä `ohelga-comments`. Aseta `verify_jwt=false`: käsittelijä tarkistaa julkaistavan avaimen itse. Privilegioidut palvelinavaimet luetaan vain Supabasen ympäristöstä; niitä ei tallenneta lähdekoodiin tai lähetetä selaimeen.
5. Kirjoita julkiseen `comments-config.json`-tiedostoon `enabled: true`, funktion HTTPS-osoite ja projektin **publishable**-avain.
6. Macin yksityinen `comments-admin.json` sisältää saman `endpoint`- ja `publishableKey`-arvon sekä yksityisen `token`-arvon. Suojaa tiedosto vain omistajan luku- ja kirjoitusoikeuksin.
7. Testaa oikeaa palvelua: lähetys jää odottamaan, julkinen luku ei näytä odottavia/hylättyjä, väärä ylläpitoavain ei toimi, tulevat luukut pysyvät lukittuina. Tarkista myös projektin tietoturvahavainnot ennen julkaisua.

## Käyttö

Jokaisella vuoden 2026 luukulla on yksi yhteinen FI/SV-keskustelu. Kommentit näkyvät vasta hyväksynnän jälkeen.
Kaksoisnapsauta Macilla `Avaa kommenttien hyväksyntä.command`. Hyväksy, piilota tai palauta viestejä odottamaan.
Piilottaminen ei poista viestiä pysyvästi. Ylläpitoavain ei kulje selaimeen; paikallisen palvelimen kirjoitukset vaativat myös sen istuntokohtaisen tunnisteen ja paikallisen alkuperän.

Selain lataa keskustelun vasta lähellä kommenttiosiota. Keskeneräinen viesti säilyy selainistunnossa ja kielen vaihtuessa. Kommentteja ei tarkisteta jatkuvalla ajastimella.
Rajoitukset: 3000 merkkiä, yksi lähetys minuutissa ja 20 vuorokaudessa verkkoyhteyden tunnisteelta, koko palvelussa 500 uutta kommenttia vuorokaudessa.
Verkko-osoitteesta tallennetaan vain palvelinavaimella tehty vaihtuva HMAC-tunniste rajoitusta varten; rajoitustaulun vanhat rivit siivotaan lähetyksissä. Supabase käsittelee yhteyden teknisiä tietoja palveluntarjoajana.

Tarkistukset: `node scripts/check-comments.mjs`, `node scripts/check-calendar.mjs`, `node scripts/check-calendar-access.mjs` ja `python3 scripts/check-editor.py`.

Käytössä: TSD / Ohelga comments, `yfsjnumxlharvwfwlsoe`, eu-north-1 (Tukholma), Free-taso. `comments-config.json` sisältää vain julkaistavan avaimen. Ylläpitoavain on vain tällä Macilla.

Suoritettu myös `check.sql` oikeassa tietokannassa: hyväksyntä, hylkäys, palautus, rajat, sivutus, tulevat luukut ja anonyymien käyttöoikeudet. Testirivit palautetaan pois samalla tapahtumalla. Suojaustarkistuksen tieto RLS-tauluista ilman politiikkoja on tarkoituksellinen: rooleille `anon` ja `authenticated` ei myönnetä mitään oikeuksia. Vain palvelimen `service_role` saa käyttää tauluja ja RPC:tä. [Supabasen kuvaus tästä tarkistuksesta](https://supabase.com/docs/guides/database/database-linter?lint=0008_rls_enabled_no_policy). Uuden jonon indeksin käyttämättömyystieto poistuu käytön myötä.
