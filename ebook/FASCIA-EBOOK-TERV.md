# Fascia e-könyv sorozat – terv

Hét ingyenes e-könyv (lead magnet) a **Banka Dávid – Masszázsterápia | Zugló** hírlevélhez, a fascia témája köré építve. Az első e-könyv (`Yumeiho kontra hagyomanyos masszazs/`) mintájára készülnek: HTML → A4 PDF, magyarul, tegező formában, Dávid hangján (E/1).

> **Állapot (2026-12-21):** mind a 7 kötet elkészült **tervezetként** (szöveg, képek, ábrák, PDF), Dávid jóváhagyására vár. Részletek: „8. Elkészült”. A weboldal nem változott.

---

## 1. Stratégia röviden

- **Cél:** a „fascia masszázs” és a kapcsolódó keresések (merev nyak, ülőmunka, hengerezés, regeneráció) felől érkezőket feliratkozóvá, majd foglalóvá alakítani.
- **Pozicionálás:** a fascia nem külön szolgáltatás, hanem a Yumeiho alapú kezelés része (így áll a weboldalon is). Az e-könyvek a fasciát magyarázzák el, és a kezelés felé vezetnek. Ha később a weboldal is fascia-fókuszú lesz, a könyvek akkor is érvényesek maradnak.
- **Sorozat:** az első, Yumeiho e-könyv az „1. kötet”; ezek a fascia-sorozat részei. Minden könyv végén ajánló a sorozat egy következő darabjára.

### Sorrend és ütemezés

| # | Cím (munkacím) | Prioritás | Terjedelem | Fő csatorna |
|---|---|---|---|---|
| 1 | Mi az a fascia, és miért érzed, hogy „be vagy állva”? | **Első** | 14–16 oldal | Hírlevél, weboldal, Google |
| 2 | Ülőmunka és a fascia: 7 nap a hátad kedvéért | **Második** | 12–14 oldal + 7 e-mail | Hírlevél-sorozat |
| 3 | Fascia-térkép: hol kezdődik valójában a fájdalom? | Harmadik | 10–12 oldal | Instagram, Facebook |
| 7 | Fascia-mítoszok: 10 tévhit, amit érdemes elengedni | Harmadik | 8–12 oldal | Közösségi média |
| 4 | Önmasszázs labdával és hengerrel | Később (fotózás kell) | 16–20 oldal | Hírlevél, sportos célcsoport |
| 5 | Futók, edzők, hétvégi sportolók: fascia és regeneráció | Később | 12–14 oldal | Sportos célcsoport |
| 6 | Stressz a testben: a fascia és az idegrendszer | Később (legkényesebb szöveg) | 12–14 oldal | Hírlevél |

---

## 2. Közös szabályok (minden kötetre)

**Tartalom**
- Magyar, tegező, nyugodt és barátságos hang, Dávid nevében (E/1).
- Óvatos egészségügyi megfogalmazás: *segíthet, támogatja, oldja*. Soha nem ígérünk gyógyulást, nem diagnosztizálunk. Minden kötetben szerepel: „a masszázs nem helyettesíti az orvosi kivizsgálást”, plusz egy rövid biztonsági rész (ellenjavallatok a weboldal GYIK-je szerint).
- Nem igazolt állítást nem írunk tényként (pl. konkrét kutatási számok forrás nélkül). Ha kell, óvatosan: *a kutatások szerint egyre inkább úgy tűnik*.
- Minden fejezet végén „Röviden, amit érdemes megjegyezni” doboz (2–3 pont).
- Zárás: „Meghívás” oldal az árakkal és elérhetőségekkel, **a weboldallal egyezően** (60 perc – 19 000 Ft, 90 perc – 25 000 Ft, 1141 Budapest, Szugló utca 125 D, +36 30 136 5368, e-mail, Minup online foglalás). Kiadás előtt: `grep -r "19 000\|136 5368\|bnka" public/ ebook/`.
- Nyitott kérdés: a `bnka.david@gmail.com` cím elírás-e – kiadás előtt tisztázni.

**Megjelenés** – az első e-könyv layout-specifikációja szerint (lásd `Yumeiho kontra hagyomanyos masszazs/CLAUDE.md`): A4, 20 mm margó, Lora + Inter, háttér `#F8F6F2`, szöveg `#242422`, doboz `#EDE8DF`, kiemelés `#6E5D4F`, lábléc „Banka Dávid — Masszázsterápia | Zugló” + oldalszám.

**Fájlok kötetenként** (a megvalósítás szerint):

```
ebook/0N <Kötet címe ékezet nélkül>/
├─ CLAUDE.md             ← kötet-specifikus jegyzetek
├─ <slug>.html           ← forrás: csak ezt szerkeszd
├─ <slug>.md             ← a HTML-ből generálva (hírlevél, blog)
├─ <slug>-banka-david.pdf
├─ kepek.json            ← melyik változat, milyen vágással
├─ _generalt/            ← nyers AI képek + .json (prompt) – forrás, ne szerkeszd
├─ kepek/                ← vágott, végleges képek
└─ abrak/                ← SVG ábrák (generálva)

ebook/_tools/            ← közös: sablon/ebook.css, build/ szkriptek, cf-image.mjs, promptok/
```

A kötetenkénti `_build/` helyett egy közös eszközkészlet van (`_tools/README.md`): egy stíluslap, egy ábragenerátor és egy build-szkript mind a hét kötetre, így a sorozat egységes marad. A `.md` a HTML-ből generálódik, így a kettő mindig egyezik.

**Képek – háromféle forrás**
- `ai`: Cloudflare Workers AI-jal generált hangulatképek (szoba, kezek, tárgyak, hátulról látott emberek).
- `svg`: Claude által rajzolt ábrák (fascia-háló, láncok, térképek, ikonok). Anatómiai tartalomhoz **mindig SVG**, mert a generált anatómia pontatlan.
- `foto`: valódi fotó Dávidról (gyakorlatok bemutatása). Generált képen nem lehet a terapeuta arca, így a szereplő nem lesz következetlen a képek között.
- **A terapeuta mindig férfi** (Dávid): minden promptban, ahol a terapeuta keze vagy alakja látszik, szerepeljen a *male massage therapist* és a *masculine hands* kifejezés. Ha a modell mégis női kezet vagy alakot ad (vékony ujjak, lakkozott vagy hosszú köröm, karkötő), a változat nem használható.

---

## 3. Képgenerálás Cloudflare Workers AI-jal

### Egyszeri beállítás

1. Cloudflare dashboard → **My Profile → API Tokens → Create Token** → Custom token, jogosultság: **Account → Workers AI → Read** és **Edit**.
2. Másold ki az **Account ID**-t (dashboard jobb oldalán, vagy `wrangler whoami`).
3. PowerShellben (nem a chatbe, nem a repóba):
   ```powershell
   setx CF_ACCOUNT_ID "<account id>"
   setx CF_AI_TOKEN "<token>"
   ```
4. Indítsd újra a terminált és a Claude Code-ot.

### Használat

Szkript: `ebook/_tools/cf-image.mjs` (csak Node 22, külső csomag nélkül). Promptok: `ebook/_tools/promptok/0N-*.json` – kötetenként egy fájl, közös `style` utótaggal.

```powershell
cd ebook/_tools
# Próba: egy kép
node cf-image.mjs --prompt "a single massage ball on linen, soft light" --out ./_proba/teszt.jpg
# Mit generálna (ingyenes, nem hív API-t)
node cf-image.mjs --batch promptok/01-mi-az-a-fascia.json --outdir "../<kötet mappa>/_generalt" --dry
# Kötet összes AI képe, 3 változattal
node cf-image.mjs --batch promptok/01-mi-az-a-fascia.json --outdir "../<kötet mappa>/_generalt" --count 3
# Csak egy kép újragenerálása
node cf-image.mjs --batch promptok/01-mi-az-a-fascia.json --outdir "../<kötet mappa>/_generalt" --only 01-cimlap --count 3 --force
```

- Modell: `@cf/black-forest-labs/flux-1-schnell` (gyors, olcsó, 1024×1024). Más modell: `--model ...`; ha méretet támogat: `--width/--height`.
- A már létező fájlokat kihagyja (nem fizetsz kétszer); `--force` felülír.
- Minden kép mellé `.json` kerül (prompt, seed, modell), így bármelyik reprodukálható.
- Mennyiség: összesen **27 AI kép**, 3 változattal ~81 generálás. A Workers AI-nak van ingyenes napi kerete; az aktuális díjakat a Cloudflare Workers AI árazási oldalán ellenőrizd az első köteg előtt.
- A `flux-1-schnell` nem fogad `seed`-et, ezért a változatok véletlenek (a `.json`-ban `seed: null`). A Cloudflare NSFW-szűrője néha letilt ártalmatlan promptokat is („bare back”, „lying on their back”); ilyenkor a szkript továbblép, a promptot át kell fogalmazni.
- Borító: a négyzetes kép az oldal alsó részére kerül, felette papírszín és beégetett átmenet a címnek (`_tools/build/kepek.mjs`), így nem kell oldalról vágni.
- Felbontás: a 1024×1024-es kép A4 borítóra vágva ~720×1024 px – képernyőn jó, nyomtatásra kevés. Ha nyomtatott változat is kell, borítóhoz nagyobb felbontású modellt próbálj (nézd meg a Workers AI modellkatalógust).
- A promptok angolul vannak, mert a FLUX modellek angolul pontosabbak.

### Képek ellenőrzése (Claude végzi, generálás után)
- Nincs rajta szöveg, logó, torz kéz vagy ujj, furcsa anatómia.
- A terapeuta arca nem látszik, és **férfi** (kéz, alkar, ruházat alapján is).
- A színvilág illik a sorozathoz (bézs, meleg barna, olíva).
- A legjobb változat kerül `kepek/`-be, a `_build/prep.mjs`-sel a végleges arányra vágva (CSS-vágás tilos, lásd az első kötet „Gotchas” részét).

---

## 4. Munkafolyamat kötetenként

1. **Vázlat** → Claude a lenti terv alapján megírja a teljes szöveget (`.md`), Dávid / te átnézed.
2. **Képek** → `--dry`, majd generálás 3 változattal; Claude kiválasztja és megmutatja a legjobbakat; SVG ábrák megrajzolása; fotólista Dávidnak (ha kell).
3. **Layout** → `.html` az első kötet sablonjából, képek vágása (`prep.mjs`, `cover.mjs`).
4. **PDF** → `build.mjs`, majd oldalankénti ellenőrzés (`render.mjs` + `sheet.mjs`): nincs árva blokk, ő/ű rendben, lábléc, linkek.
5. **Jóváhagyás** → Dávid átnézi a szöveget (különösen az egészségügyi megfogalmazást).
6. **Commit** a `main` ágra.

---

## 5. A hét kötet

### 1. kötet – „Mi az a fascia, és miért érzed, hogy »be vagy állva«?”

- **Alcím:** Egyszerű útmutató a test kötőszöveti hálózatáról
- **Célcsoport:** aki rákeres a „fascia masszázs” kifejezésre, de nem tudja pontosan, mi az.
- **Cél:** alapfogalmak, bizalomépítés; a sorozat belépő kötete.
- **Fejezetek:**
  - *Bevezető:* „Nyújtok, mégis feszes vagyok” – a gyakori élmény.
  - *01 Mi a fascia?* Hasonlat: pulóver, amit egy sarkánál húzol meg; a test egészét átszövő háló.
  - *02 Miért máshol érzed?* Feszültségláncok: váll ↔ csípő ↔ talp; miért nem elég mindig ott kezelni, ahol fáj.
  - *03 Mi hat rá a mindennapokban?* Ülés, mozgáshiány, egyoldalú terhelés, stressz, folyadékbevitel (óvatos megfogalmazással).
  - *04 Fascia a Yumeiho alapú kezelésben:* a fasciális fogások helye a kezelésben; nem külön szolgáltatás, hanem a személyre szabott kezelés része.
  - *05 Három egyszerű otthoni lépés:* tudatos testtartás-szünetek, finom nyújtás, labda a falnál.
  - *Biztonsági tudnivalók* + *Meghívás*.
- **Képek** (`promptok/01-mi-az-a-fascia.json`): borító (kezek a háton), pulóver-hasonlat, ülőmunka, kezelés közeli kép – AI; fascia-háló és feszültségláncok – SVG; kezelőszoba – az első kötetből.
- **CTA:** foglalás + ajánló a 2. kötetre („ha sokat ülsz…”).

### 2. kötet – „Ülőmunka és a fascia: 7 nap a hátad kedvéért”

- **Alcím:** Napi 5 perc irodában és otthon
- **Célcsoport:** irodai és otthoni munkát végzők (Zugló fő célcsoportja).
- **Cél:** 7 napos program; párhuzamosan **7 részes hírlevél-sorozat** (naponta egy e-mail egy gyakorlattal és egy foglalási emlékeztetővel a végén).
- **Fejezetek:**
  - *Bevezető:* Mit tesz a testtel napi 8 óra ülés – csípő, mellkas, nyak.
  - *Hogyan használd ezt a programot?* (fájdalom esetén állj meg, kérdezz orvost.)
  - *1–7. nap:* egy-egy gyakorlat 3–5 percben: labda a falnál (lapockák), mellkasnyitás az ajtókeretben, hasi légzés, csípőhajlító nyújtás, nyak finom mobilizálása, talp-labdázás az asztal alatt, séta mint aktív szünet.
  - *Az íróasztalod beállítása* (monitor, szék, szünetek).
  - *8. nap: mi a következő lépés?* Mikor érdemes szakemberhez fordulni → foglalás.
  - *Biztonsági tudnivalók* + *Meghívás*.
- **Képek** (`promptok/02-ulomunka-7-nap.json`): borító, görnyedés, asztal, szünet, séta – AI; 7 napi piktogram – SVG; labdás gyakorlat – valódi fotó.
- **Plusz feladat:** a 7 e-mail szövege `.md`-ben.

### 3. kötet – „Fascia-térkép: hol kezdődik valójában a fájdalom?”

- **Alcím:** 6 gyakori panasz, és ami mögöttük állhat
- **Célcsoport:** visszatérő panasszal küzdők.
- **Cél:** nagyon vizuális; a térképek egyenként közösségimédia-posztként is használhatók.
- **Fejezetek:** rövid bevezető, majd 6 térkép, mindegyik egy-egy oldalpáron, azonos szerkezettel – *Amit érzel / Ahonnan eredhet / Amit otthon tehetsz / Mikor fordulj orvoshoz*:
  1. merev nyak → mellkas, lapockák
  2. derék → csípő, comb hátsó oldala
  3. váll → kar, alkar
  4. térd → comb, csípő
  5. talp → vádli, hátsó lánc
  6. állkapocs → nyak, vállöv
- **Képek** (`promptok/03-fascia-terkep.json`): borító, nyak, otthoni nyújtás – AI; 6 térkép – SVG (a kötet lényege).
- **Megjegyzés:** az „ahonnan eredhet” mindig feltételes mód; diagnózisnak nem tűnhet.

### 4. kötet – „Önmasszázs labdával és hengerrel: a fascia otthoni ápolása”

- **Alcím:** 10 technika lépésről lépésre
- **Célcsoport:** aktív emberek, akiknek már van otthon hengere.
- **Fejezetek:**
  - *01 Eszközök:* henger, kemény labda, dupla labda, tüskés labda – melyik mire.
  - *02 Alapszabályok:* nyomás, tempó, időtartam, légzés.
  - *03 Mikor ne?* (ellenjavallatok – a GYIK-kel egyezően).
  - *04 10 technika:* talp, vádli, comb külső és hátsó oldala, farizom, hát felső része, lapockák között, mellkas, alkar, nyak labdával – mindegyiknél fotó, 3–4 lépés, „mit érezz” és „mit kerülj”.
  - *05 Mit nem tud az önmasszázs?* – miért más egy terapeuta keze (ez a fejezet vezet a foglaláshoz, ne maradjon el).
  - *Meghívás*.
- **Képek** (`promptok/04-onmasszazs.json`): borító, eszközök, pihenés – AI; „mikor ne” ikonok – SVG; **10 valódi fotó** Dávidról.
- **Előfeltétel:** fotózás (10 beállítás, egységes háttér, természetes fény). Emiatt később készül.

### 5. kötet – „Futók, edzők, hétvégi sportolók: fascia és regeneráció”

- **Alcím:** Rugalmasabb mozgás, nyugodtabb regeneráció
- **Célcsoport:** futók (Városliget), edzőterembe járók, hétvégi sportolók.
- **Fejezetek:**
  - *01 A fascia szerepe a mozgásban:* rugalmasság, rugózás, erőátvitel (óvatosan, közérthetően).
  - *02 A terhelés–regeneráció ciklus.*
  - *03 Rutin edzés előtt* (dinamikus mobilizálás) és *04 edzés után* (lazítás, hengerezés).
  - *05 Mikor érdemes masszázs a felkészülésben?* (verseny előtt/után, rendszeresség).
  - *Biztonsági tudnivalók* + *Meghívás*.
- **Képek** (`promptok/05-sportolok.json`): borító, futó, edzőterem, hengerezés, kezelés – AI; regenerációs ciklus – SVG.
- **Lehetőség:** később „sport és fascia” bérlet vagy csomag ajánlata (ha Dávid ilyet szeretne).

### 6. kötet – „Stressz a testben: a fascia és az idegrendszer kapcsolata”

- **Alcím:** Három rövid rutin a nyugodtabb napokért
- **Célcsoport:** stresszes, rosszul alvó, állkapcsát szorító emberek.
- **Fejezetek:**
  - *01 Hogyan „marad” meg a feszültség a testben?* (hétköznapi nyelven, orvosi állítás nélkül.)
  - *02 Légzés és rekeszizom.*
  - *03 Állkapocs, nyak, vállöv.*
  - *04 Három rövid rutin:* reggel, munka közben, lefekvés előtt.
  - *05 A kezelés mint idő magadra* (a weboldal „Idő magadra” gondolatával).
  - *Biztonsági tudnivalók* (szorongás, alvászavar esetén orvos vagy szakpszichológus) + *Meghívás*.
- **Képek** (`promptok/06-stressz.json`): borító, feszült kéz, hasi légzés, esti szoba – AI; rekeszizom, állkapocs – SVG.
- **Megjegyzés:** ez a legkényesebb szöveg; idegrendszeri hatásról csak feltételes, óvatos megfogalmazás. Dávid alapos átnézése kötelező.

### 7. kötet – „Fascia-mítoszok: 10 tévhit, amit érdemes elengedni”

- **Alcím:** Rövid, őszinte válaszok
- **Célcsoport:** széles közönség, közösségi média.
- **A 10 mítosz (javaslat):**
  1. „A fasciamasszázsnak fájnia kell.”
  2. „Ha másnap nem érzed, nem hatott.”
  3. „Egy alkalom elég.”
  4. „A henger kiváltja a terapeutát.”
  5. „A fascia csak a sportolók gondja.”
  6. „A nyújtás mindent megold.”
  7. „Ahol fáj, ott a baj.”
  8. „Minél erősebb a nyomás, annál jobb.”
  9. „A kattanó ízület mindig rossz jel.”
  10. „Masszázs csak akkor kell, ha már fáj.”
- **Szerkezet:** mítoszonként egy oldal – *A tévhit / Ami valójában jellemzőbb / Mit jelent ez neked?*
- **Képek** (`promptok/07-mitoszok.json`): borító, finom nyomás, henger vs. kéz – AI; 10 ikon – SVG.
- **Plusz:** mindegyik mítosz egy kész poszt-szöveg is (`.md` végén).

---

## 6. Kiadás előtti ellenőrzőlista (minden kötet)

- [ ] Szöveg: tegező forma, óvatos egészségügyi megfogalmazás, orvosi figyelmeztetés, biztonsági rész.
- [ ] Árak, cím, telefon, e-mail, Minup link egyezik a weboldallal.
- [ ] Képek: nincs szöveg, torzulás, terapeuta-arc; a terapeuta férfi; egységes színvilág.
- [ ] PDF: minden oldal átnézve, ő/ű rendben, lábléc, működő linkek, ésszerű fájlméret (~2 MB).
- [ ] `.html` és `.md` tartalma egyezik.
- [ ] Dávid jóváhagyta.

## 7. Nyitott kérdések Dávidnak

- Hogyan jutnak hozzá az olvasók? (hírlevél-szolgáltató, feliratkozó oldal – a weboldalon ma nincs ilyen; adatkezelési tájékoztatót érintené.)
- Legyen-e sorozatnév és egységes borítósablon (pl. „Fascia-füzetek 1–7”)?
- Fotózás a 4. (és 2.) kötethez: mikor, hol?
- Lesz-e sport- vagy irodai csomag, amire az 5. / 2. kötet hivatkozhat?
- Az e-mail cím (`bnka.david@gmail.com`) helyes-e?

---

## 8. Elkészült (2026-12-21)

| # | Mappa | Oldal | PDF | Plusz |
|---|---|---|---|---|
| 1 | `01 Mi az a fascia/` | 14 | 1,1 MB | |
| 2 | `02 Ulomunka es a fascia/` | 12 | 1,0 MB | `hirlevel-7-nap.md` (7 e-mail) |
| 3 | `03 Fascia-terkep/` | 12 | 1,2 MB | |
| 4 | `04 Onmasszazs labdaval es hengerrel/` | 12 | 0,9 MB | |
| 5 | `05 Sportolok es a fascia/` | 10 | 1,1 MB | |
| 6 | `06 Stressz a testben/` | 10 | 1,0 MB | |
| 7 | `07 Fascia-mitoszok/` | 9 | 0,7 MB | `posztok.md` (10 poszt) |

- 50 AI kép (2 változat képenként, kézzel válogatva; minden terapeutás képen férfi kéz), 44 SVG ábra (`_tools/build/abrak.mjs`).
- Mind a hét PDF oldalanként átnézve: nincs árva oldal, az ő/ű rendben, a lábléc minden oldalon (a borító kivételével), a záróoldal linkjei (Maps, telefon, e-mail, Minup) működnek. Az árak és elérhetőségek egyeznek a weboldallal.
- A sorozatajánló lánc: 1→2→3→4→5→6→7→1.

**Eltérések a tervtől**
- **Valódi fotók helyett piktogramok.** A 4. kötet 10 technikája és a 2. kötet labdás gyakorlata egyelőre egységes stílusú SVG piktogramot kap. A fotózás után a képek a `kepek.json`-on át cserélhetők (lásd a 4. kötet `CLAUDE.md`-jét).
- **Rövidebb kötetek.** A 4., 5. és 6. kötet 10–12 oldal a tervezett 12–20 helyett: a tartalom teljes, a képek kisebbek, hogy ne maradjon árva oldal. A 4. kötet a fotókkal valószínűleg 14–16 oldalra nő.
- **A 3. kötet térképei** oldalpár helyett egy-egy oldalon vannak (térkép felül, a négy blokk alatta), így közösségimédia-posztként is egyben kivághatók.
- **A 7. kötet** két mítoszt tesz egy oldalra (10 oldal helyett 5); a poszt-szövegek külön fájlban vannak (`posztok.md`), nem a `.md` végén.
- **A sorozat számozása:** a borítókon „Fascia-sorozat 1–7.”; a Yumeiho e-könyv külön áll (a 2. stratégiai pont „1. kötet” elnevezése helyett, hogy ne legyen két 1. kötet).

**Kiadás előtt még kell**
- Dávid átnézi és jóváhagyja mind a hét kötetet, különösen a 6.-at (stressz) és a 3. kötet „ahonnan eredhet” részeit.
- A `bnka.david@gmail.com` cím ellenőrzése (lásd 7. pont).
- A 6. kötetben szereplő Lelki Elsősegély-szám (116-123) ellenőrzése kiadás előtt.
- A 7. pont többi nyitott kérdése (terjesztés, hírlevél-szolgáltató, fotózás) változatlanul nyitott.
