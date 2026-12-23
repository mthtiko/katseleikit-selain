<h1 align="center">Katseleikit</h1>

<p align="center"><b>Suomenkielinen katseohjauksen harjoitusohjelma Windowsille</b><br>
38 leikkiä, joita pelataan pelkällä katseella</p>

<p align="center"><img src="kuvakaappaukset/readme/aloitus.jpg" alt="Katseleikkien aloitussivu" width="760"></p>

Katseleikit on tarkoitettu katseohjauksen harjoitteluun. Leikit toimivat osoittimen liikkeellä: kun katse pysyy kohteessa hetken, kohde täyttyy ja se valitaan. Klikkausta ei tarvita. Ohjelma sopii katsehiirille, jotka liikuttavat hiiren osoitinta, kuten Tobii Dynavox PCEye 5.

**Sisältö:** [Ominaisuudet](#ominaisuudet) · [Käyttöönotto](#käyttöönotto) · [Leikit](#leikit) · [Ohjeet avustajalle](#ohjeet-avustajalle) · [Jos jokin ei toimi](#jos-jokin-ei-toimi) · [Kehittäjälle](#kehittäjälle) · [Äänet ja fontti](#äänet-ja-fontti)

## Ominaisuudet

- **Neljä tasoa** kokeilemisesta valintojen tekemiseen
- **Ei lukemista:** kuvat, äänet ja puhutut ohjeet riittävät leikkimiseen
- **Säädettävä:** viiveaika 0,3–5 s, kohteiden ja valinta-alueiden koko sekä vaihtoehtojen määrä
- **Aikuisen lukitus:** katse ei pääse vahingossa asetuksiin
- **Vihjeet:** jos mitään ei tapahdu, ohje toistetaan, ja osassa leikeistä oikea kohde liikkuu tai ääntelee
- **Pehmeät äänet:** äänet on tasattu lähelle samaa voimakkuutta
- **Tulokset ja katsetesti:** viikon leikit, valinnat ja ruudun osumakartta, myös CSV-tiedostona
- **Yksityinen:** tulokset pysyvät omalla koneella, eikä leikkiminen vaadi verkkoyhteyttä

<table>
<tr>
<td width="50%" valign="top"><img src="kuvakaappaukset/readme/paavalikko.jpg" alt="Päävalikko" width="100%"><br><b>Päävalikko:</b> neljä tasoa</td>
<td width="50%" valign="top"><img src="kuvakaappaukset/readme/taso-4.jpg" alt="Valitse-taso" width="100%"><br><b>Tasovalikko:</b> leikit suurina kuvina</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="kuvakaappaukset/readme/asetukset.jpg" alt="Asetukset" width="100%"><br><b>Asetukset</b> avustajalle</td>
<td width="50%" valign="top"><img src="kuvakaappaukset/readme/tauko.jpg" alt="Taukonäkymä" width="100%"><br><b>Tauko:</b> jatka katsomalla aurinkoa</td>
</tr>
</table>

## Käyttöönotto

### Pelaa selaimessa

1. Avaa **[mthtiko.github.io/katseleikit-selain](https://mthtiko.github.io/katseleikit-selain/)** Edgessä tai Chromessa.
2. Aloita klikkaamalla. Selain avaa äänet ja koko näytön vasta klikkauksesta.
3. Sen jälkeen katse riittää. Ilman katsehiirtä voit kokeilla liikuttamalla hiirtä.

Selaimessa <kbd>F</kbd> avaa ja sulkee koko näytön, ja **Lopeta** palaa aloitussivulle. Asetukset ja tulokset tallentuvat vain siihen selaimeen, jolla leikitään.

### Windows-ohjelma

Valmis Windows-paketti ei ole tässä repossa, koska se on GitHubiin liian suuri. Paketin voi tehdä itse, ks. [Paketointi](#paketointi-windowsille).

1. Pura paketti esimerkiksi kansioon `C:\Katseleikit`.
2. Kaksoisklikkaa `Katseleikit.exe`. Ohjelma aukeaa koko näytölle.
3. Jos Windows varoittaa tuntemattomasta ohjelmasta, valitse **Lisätietoja → Suorita silti**. Varoitus tulee, koska ohjelmaa ei ole allekirjoitettu.

### Katsehiiren asetukset

1. Laita katsehiiren ohjelmistossa päälle tila, jossa **katse liikuttaa hiiren osoitinta**.
2. Ota katsehiiren **oma katseklikkaus pois päältä**. Muuten valintoja voi tulla vahingossa ja kahteen kertaan.
3. Kalibroi katsehiiri ja kokeile ensin tason 1 leikkejä.

### Suomenkielinen puhe

Ohjeet puhutaan Windowsin suomenkielisellä äänellä. Jos puhetta ei kuulu, lisää ääni kohdassa **Asetukset → Aika ja kieli → Puhe → Lisää ääniä → Suomi** ja käynnistä Katseleikit uudelleen.

## Leikit

### 1. Katso ja kokeile

Syy ja seuraus: katse saa heti jotain aikaan. Hyvä paikka aloittaa. 9 leikkiä.

<details open>
<summary>Näytä leikit</summary>

<table>
<tr>
<td width="33%" valign="top"><img src="kuvakaappaukset/readme/tahtisade.jpg" alt="Tähtisade" width="100%"><br><b>Tähtisade</b><br>Katse jättää jälkeensä tähtiä.</td>
<td width="33%" valign="top"><img src="kuvakaappaukset/readme/varisivellin.jpg" alt="Värisivellin" width="100%"><br><b>Värisivellin</b><br>Maalaa katseella.</td>
<td width="33%" valign="top"><img src="kuvakaappaukset/readme/herata-elain.jpg" alt="Herätä eläin" width="100%"><br><b>Herätä eläin</b><br>Katso nukkuvaa eläintä, niin se herää.</td>
</tr>
<tr>
<td width="33%" valign="top"><img src="kuvakaappaukset/readme/ilmapallo.jpg" alt="Ilmapallo" width="100%"><br><b>Ilmapallo</b><br>Pallo kasvaa, kun sitä katsoo.</td>
<td width="33%" valign="top"><img src="kuvakaappaukset/readme/seuraa-perhosta.jpg" alt="Seuraa perhosta" width="100%"><br><b>Seuraa perhosta</b><br>Perhonen lentää, kun sitä katsoo, ja kukat aukeavat.</td>
<td width="33%" valign="top"><img src="kuvakaappaukset/readme/katsekaveri.jpg" alt="Katsekaveri" width="100%"><br><b>Katsekaveri</b><br>Kaveri katsoo sinua takaisin.</td>
</tr>
<tr>
<td width="33%" valign="top"><img src="kuvakaappaukset/readme/sadepilvi.jpg" alt="Sadepilvi" width="100%"><br><b>Sadepilvi</b><br>Pilvi seuraa katsetta, ja kukat kasvavat sateessa.</td>
<td width="33%" valign="top"><img src="kuvakaappaukset/readme/piano.jpg" alt="Piano" width="100%"><br><b>Piano</b><br>Soita värikkäitä koskettimia.</td>
<td width="33%" valign="top"><img src="kuvakaappaukset/readme/bandi.jpg" alt="Bändi" width="100%"><br><b>Bändi</b><br>Herätä soittajat, niin kappale alkaa soida.</td>
</tr>
</table>

</details>

### 2. Tutki ja löydä

Ruudun tutkiminen: jotain on piilossa, ja katse löytää sen. 6 leikkiä.

<details>
<summary>Näytä leikit</summary>

<table>
<tr>
<td width="33%" valign="top"><img src="kuvakaappaukset/readme/taskulamppu.jpg" alt="Taskulamppu" width="100%"><br><b>Taskulamppu</b><br>Etsi eläimet pimeästä metsästä.</td>
<td width="33%" valign="top"><img src="kuvakaappaukset/readme/raaputus.jpg" alt="Raaputus" width="100%"><br><b>Raaputus</b><br>Raaputa kuva esiin. Hiljainen leikki: vain kilahdus, kun kuva on valmis.</td>
<td width="33%" valign="top"><img src="kuvakaappaukset/readme/ikkunat.jpg" alt="Ikkunat" width="100%"><br><b>Ikkunat</b><br>Avaa ikkunat ja katso, kuka kurkistaa.</td>
</tr>
<tr>
<td width="33%" valign="top"><img src="kuvakaappaukset/readme/kukkaniitty.jpg" alt="Kukkaniitty" width="100%"><br><b>Kukkaniitty</b><br>Katso nuput kukkaan.</td>
<td width="33%" valign="top"><img src="kuvakaappaukset/readme/tahtitaivas.jpg" alt="Tähtitaivas" width="100%"><br><b>Tähtitaivas</b><br>Sytytä tähdet, niin niistä syntyy kuvio.</td>
<td width="33%" valign="top"><img src="kuvakaappaukset/readme/lehtikasa.jpg" alt="Lehtikasa" width="100%"><br><b>Lehtikasa</b><br>Puhalla lehdet pois ja löydä eläin.</td>
</tr>
</table>

</details>

### 3. Osu kohteeseen

Kohdistaminen: katse pidetään kohteessa hetki. 12 leikkiä.

<details>
<summary>Näytä leikit</summary>

<table>
<tr>
<td width="33%" valign="top"><img src="kuvakaappaukset/readme/kuplat.jpg" alt="Kuplat" width="100%"><br><b>Kuplat</b><br>Poksauta kuplat.</td>
<td width="33%" valign="top"><img src="kuvakaappaukset/readme/kurkistaja.jpg" alt="Kurkistaja" width="100%"><br><b>Kurkistaja</b><br>Kuka piileskelee pensaassa?</td>
<td width="33%" valign="top"><img src="kuvakaappaukset/readme/hiiret.jpg" alt="Hiiret" width="100%"><br><b>Hiiret</b><br>Katso hiirtä, kun se nousee kolosta.</td>
</tr>
<tr>
<td width="33%" valign="top"><img src="kuvakaappaukset/readme/yhdista-pisteet.jpg" alt="Yhdistä pisteet" width="100%"><br><b>Yhdistä pisteet</b><br>Katso pisteitä järjestyksessä, niin kuva valmistuu.</td>
<td width="33%" valign="top"><img src="kuvakaappaukset/readme/omenapuu.jpg" alt="Omenapuu" width="100%"><br><b>Omenapuu</b><br>Poimi omenat koriin.</td>
<td width="33%" valign="top"><img src="kuvakaappaukset/readme/tulikarpaset.jpg" alt="Tulikärpäset" width="100%"><br><b>Tulikärpäset</b><br>Kerää valot purkkiin.</td>
</tr>
<tr>
<td width="33%" valign="top"><img src="kuvakaappaukset/readme/pullot-aidalla.jpg" alt="Pullot aidalla" width="100%"><br><b>Pullot aidalla</b><br>Riko pullot pallolla.</td>
<td width="33%" valign="top"><img src="kuvakaappaukset/readme/tikanheitto.jpg" alt="Tikanheitto" width="100%"><br><b>Tikanheitto</b><br>Heitä tikka tauluun.</td>
<td width="33%" valign="top"><img src="kuvakaappaukset/readme/keilailu.jpg" alt="Keilailu" width="100%"><br><b>Keilailu</b><br>Kaada keilat.</td>
</tr>
<tr>
<td width="33%" valign="top"><img src="kuvakaappaukset/readme/palikkatorni.jpg" alt="Palikkatorni" width="100%"><br><b>Palikkatorni</b><br>Rakenna torni ja kaada se.</td>
<td width="33%" valign="top"><img src="kuvakaappaukset/readme/lumipallot.jpg" alt="Lumipallot" width="100%"><br><b>Lumipallot</b><br>Heitä lumiukon hattu pois.</td>
<td width="33%" valign="top"><img src="kuvakaappaukset/readme/purkkitorni.jpg" alt="Purkkitorni" width="100%"><br><b>Purkkitorni</b><br>Kaada purkit pallolla.</td>
</tr>
</table>

</details>

### 4. Valitse

Valintojen tekeminen: 2, 3, 4 tai 6 vaihtoehtoa, ja jokaisella valinnalla on näkyvä seuraus. 11 leikkiä.

<details>
<summary>Näytä leikit</summary>

<table>
<tr>
<td width="33%" valign="top"><img src="kuvakaappaukset/readme/synttarikakku.jpg" alt="Synttärikakku" width="100%"><br><b>Synttärikakku</b><br>Valitse väri, koristeet ja kynttilät. Lopuksi lauletaan.</td>
<td width="33%" valign="top"><img src="kuvakaappaukset/readme/oma-auto.jpg" alt="Oma auto" width="100%"><br><b>Oma auto</b><br>Valitse auto, väri ja koriste, ja lähde ajelulle.</td>
<td width="33%" valign="top"><img src="kuvakaappaukset/readme/jaatelo.jpg" alt="Jäätelö" width="100%"><br><b>Jäätelö</b><br>Valitse maut ja koristeet.</td>
</tr>
<tr>
<td width="33%" valign="top"><img src="kuvakaappaukset/readme/pizza.jpg" alt="Pizza" width="100%"><br><b>Pizza</b><br>Valitse täytteet ja paista uunissa.</td>
<td width="33%" valign="top"><img src="kuvakaappaukset/readme/akvaario.jpg" alt="Akvaario" width="100%"><br><b>Akvaario</b><br>Valitse, kuka ui akvaarioon.</td>
<td width="33%" valign="top"><img src="kuvakaappaukset/readme/ilotulitus.jpg" alt="Ilotulitus" width="100%"><br><b>Ilotulitus</b><br>Valitse raketit ja katso esitys.</td>
</tr>
<tr>
<td width="33%" valign="top"><img src="kuvakaappaukset/readme/ruoki-elain.jpg" alt="Ruoki eläin" width="100%"><br><b>Ruoki eläin</b><br>Mitä eläin saa syödäkseen?</td>
<td width="33%" valign="top"><img src="kuvakaappaukset/readme/pue-koira.jpg" alt="Pue koira" width="100%"><br><b>Pue koira</b><br>Hattu, huivi, lasit ja lelu, sitten tanssitaan.</td>
<td width="33%" valign="top"><img src="kuvakaappaukset/readme/etsi-oikea.jpg" alt="Etsi oikea" width="100%"><br><b>Etsi oikea</b><br>Kuuntele ja valitse oikea kuva.</td>
</tr>
<tr>
<td width="33%" valign="top"><img src="kuvakaappaukset/readme/muistipeli.jpg" alt="Muistipeli" width="100%"><br><b>Muistipeli</b><br>Etsi parit.</td>
<td width="33%" valign="top"><img src="kuvakaappaukset/readme/kylla-vai-ei.jpg" alt="Kyllä vai ei" width="100%"><br><b>Kyllä vai ei</b><br>Vastaa kysymykseen kyllä tai ei.</td>
</tr>
</table>

</details>

## Ohjeet avustajalle

### Näppäimet

| Näppäin | Toiminto |
|---|---|
| <kbd>Esc</kbd> | Takaisin edelliseen näkymään |
| <kbd>Välilyönti</kbd> tai <kbd>P</kbd> | Tauko päälle ja pois |
| <kbd>+</kbd> / <kbd>−</kbd> | Viive pidemmäksi tai lyhyemmäksi, myös kesken leikin |
| <kbd>↑</kbd> / <kbd>↓</kbd> | Ääni kovemmalle tai hiljemmalle |
| <kbd>A</kbd> | Asetukset (päävalikossa) |
| <kbd>F11</kbd> | Koko näyttö päälle ja pois |
| <kbd>Ctrl</kbd>+<kbd>Q</kbd> tai <kbd>Alt</kbd>+<kbd>F4</kbd> | Sulje ohjelma |

Hiiren klikkaus ja kosketus valitsevat kohteen heti.

### Aikuisen lukitus

Napit, joissa on pieni lukko, eivät avaudu katseella. Klikkaa nappia hiirellä ja paina numerot järjestyksessä **1, 2, 3**. Lukituksen saa pois kohdasta **Asetukset → Perusasetukset → Aikuisen lukitus**.

### Tärkeimmät asetukset

| Asetus | Milloin muutat sitä |
|---|---|
| Viiveaika | Pidennä, jos valintoja tulee vahingossa. Lyhennä, jos katse ei ehdi pysyä kohteessa. |
| Valinta-alueiden koko | Pienennä, jos viereinen kuva valikoituu vahingossa. |
| Kohteiden koko | Suurenna, jos kohteisiin on vaikea osua. |
| Valintoja (Valitse-tason oikea yläkulma) | Aloita kahdesta vaihtoehdosta ja lisää vähitellen. |
| Katseen tasoitus | Kokeile, jos osoitin värisee. Aluksi pois päältä. |

Täydellinen käyttöohje on tiedostossa [LUEMINUT.txt](LUEMINUT.txt).

## Jos jokin ei toimi

| Ongelma | Kokeile |
|---|---|
| Katse ei valitse mitään | Tarkista, liikkuuko osoitin katseen mukana. Jos ei, tarkista katsehiiren kaapeli, ohjelma ja istuma-asento, ja kalibroi uudelleen. |
| Ruudulla nukkuu koira | Ohjelma on tauolla. Paina välilyöntiä. |
| Katse osuu kohteen viereen | Kalibroi katsehiiri. Katsetesti (**Asetukset → Tulokset ja testit**) näyttää, missä kohdissa katse osuu. |
| Valintoja tulee vahingossa | Pidennä viivettä näppäimellä <kbd>+</kbd> ja tarkista, että katsehiiren oma klikkaus on pois päältä. |
| Puhetta ei kuulu | Asenna [suomenkielinen puheääni](#suomenkielinen-puhe). |
| Ohjelma ei reagoi | Klikkaa ruutua ja paina <kbd>Esc</kbd>. Jos se ei auta, sulje <kbd>Ctrl</kbd>+<kbd>Q</kbd> ja käynnistä uudelleen. |

## Kehittäjälle

Ohjelma on tavallista HTML:ää ja JavaScriptiä ilman kirjastoja tai käännösvaihetta. Kuvat piirretään koodilla canvasiin. Windows-ohjelma on ohut Electron-kuori.

| Polku | Sisältö |
|---|---|
| `app/index.html` | Sivu ja tyylit |
| `app/art.js` | Eläinten ja esineiden piirto |
| `app/core.js` | Asetukset, viipymävalinta, valikot, äänet, puhe ja vihjeet |
| `app/animal-sounds.js`, `app/sounds.js` | Eläinten äänitykset ja esineiden äänet |
| `app/games.js`, `app/games-extra.js` | Leikit |
| `app/extra.js` | Tulokset, katsetesti ja tauko |
| `app/web.js` | Selainversion aloitus, koko näyttö ja lopetus |
| `app/main.js` | Electron-käynnistys |

### Käynnistys Electronissa

```
npx electron@33.4.11 app
```

### Paketointi Windowsille

```
npx @electron/packager app Katseleikit --platform=win32 --arch=x64 --electron-version=33.4.11
```

Asennetun ohjelman voi päivittää kopioimalla `app`-kansion sisällön ohjelman kansioon `resources\app`.

### Nettisivu

`.github/workflows/nettisivu.yml` julkaisee `app`-kansion GitHub Pagesiin, kun `main` muuttuu. Käyttöönotto: **Settings → Pages → Source: GitHub Actions**. Yksityisessä repossa julkaisu ohitetaan.

## Äänet ja fontti

Eläinten äänet ovat aitoja äänityksiä, joita on lyhennetty ja pehmennetty. Osan korkeutta on laskettu. Musiikki, soittimet ja tehosteet tehdään koodilla.

| Ääni | Lähde | Lisenssi |
|---|---|---|
| Ankka | duck.ogg, [Tux Paint](https://tuxpaint.org) | GPL-2 |
| Hiiri ja pöllö | Mouse squeaking, Owl hooting, [Google Sound Library](https://developers.google.com/assistant/tools/sound-library/animals) | CC BY 4.0 |
| Kissa | [Cat meowing x5](https://freesound.org/people/peridactyloptrix/sounds/214759/), peridactyloptrix | CC0 |
| Koira | [Toupie1.mp3](https://freesound.org/people/Pierre%20Grandjean/sounds/203128/), Pierre Grandjean | CC0 |
| Lehmä | [Cow mooing in south of France](https://freesound.org/people/felix.blume/sounds/163727/), felix.blume | CC0 |
| Possu | [Pig grunts, Hackney City Farm](https://freesound.org/people/tompallant/sounds/257858/), tompallant | CC0 |
| Sammakko | [tree frog.wav](https://freesound.org/people/reinsamba/sounds/15689/), reinsamba | CC BY |

Fontti on Fredoka ([SIL Open Font License](app/fonts/Fredoka-OFL.txt)).
