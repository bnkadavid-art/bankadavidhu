# Banka Dávid – fejlesztői átadás

A kiadás alapja az ellenőrzött `main` ág. A fejlesztő végzi a közzétételt. A korábbi ZIP-ek és az egyfájlos HTML-előnézetek nem részei a kiadásnak.

## Melyik változtatás hova kerül?

| Forrás | Fájlok | Teendő |
|---|---|---|
| [PR #2 – főoldal és négy céloldal](https://github.com/bnkadavid-art/bankadavidhu/pull/2) | `index.html`, `masszazs-zuglo/index.html`, `ulomunka/index.html`, `yumeiho/index.html`, `fascia-masszazs/index.html` | Együtt tesztelendő öt oldal. |
| [PR #3 – jogi tervezetek](https://github.com/bnkadavid-art/bankadavidhu/pull/3) | `aszf/index.html`, `adatkezeles/index.html` | Jóváhagyásig maradjon tervezet. A kiinduló main ág is tartalmazott kitöltetlen jogi oldalakat. |
| Fejlesztői átadás | `README.md`, `AGENTS.md`, `CLAUDE.md`, `.assetsignore` | Először a kizárásokat ellenőrizd. Az útmutatók belső használatra készültek. |

Az azonos nevű HTML-fájlokat a saját mappájukban kell hagyni. A teljes webhelyhez a meglévő közös képek, betűtípusok, ikonok, CSS- és JS-fájlok is kellenek. A jogi ág önmagában nem tartalmazza a PR #2 összes változását.

## Kiadási sorrend

1. Ellenőrizd a Cloudflare projektben az éles ágat, a munkakönyvtárat és az automatikus telepítést. Ha a main frissítése élesít, először külön tesztágon egyesítsd a jóváhagyott módosításokat.
2. A gyökérben lévő `wrangler.jsonc` az `assets.directory` értékét `.`-ra állítja. A főoldal a gyökérben van. Ellenőrizd a gyökérbeli `.assetsignore` fájlt és a feltöltésre kerülő teljes fájlkészletet. Tiszta Git-munkapéldányt használj. A belső dokumentációt, konfigurációt, fejlesztői fájlokat, mentéseket és titkokat hagyd ki.
3. Ellenőrizd a PR #2 tartalmát. A PR #3 csak a fennmaradó mezők kitöltése, a feltételek felülvizsgálata és tulajdonosi jóváhagyás után kerülhet a kiadásba. Ellenőrizd az élesítésre szánt két jogi oldalt akkor is, ha a PR #3 még nyitott.
4. A projekt gyökeréből futtasd a `wrangler dev` parancsot, majd végezd el az alábbi próbákat. A `wrangler deploy --dry-run` segít ellenőrizni a konfigurációt. Külön nézd meg a tesztkörnyezetben, hogy a belső fájlok tartalma nem szolgálható ki.
5. Csak az ellenőrzött kiadást tedd közzé. Automatikus telepítésnél figyeld a build eredményét. Kézi telepítésnél ellenőrizd a fiókot a `wrangler whoami` paranccsal, majd a jóváhagyott ágból futtasd a `wrangler deploy` parancsot. Jegyezd fel az előző és az új kiadás azonosítóját a visszaállításhoz.
6. Ismételd meg a próbákat az éles domainen. A tulajdonosnak küldd el a kiadott commit azonosítóját és a tesztek eredményét.

## Átvételi próba

- [ ] A bankadavid.hu átirányít a www.bankadavid.hu címre, az útvonal és a kampányparaméterek megmaradnak.
- [ ] A főoldal, az ÁSZF és az adatkezelési tájékoztató betöltődik. A cím 1141 Budapest, Szugló utca 125/D, A épület. A 60 perces ár mindenhol 18 000 Ft, a 90 perces 25 000 Ft.
- [ ] A négy Google Ads végső URL külön tartalmat ad, záró perjellel és noindex jelöléssel. A www.bankadavid.hu útvonalai `/masszazs-zuglo/`, `/ulomunka/`, `/yumeiho/`, `/fascia-masszazs/`.
- [ ] Mind az öt árblokkban ellenőrizd a négy Minup-célt az alábbi táblázat szerint. A próba során ne küldj be valódi foglalást.
- [ ] Mobilon és asztali nézetben ellenőrizd a nyitóképeket, hívást, térképet, QR-kódokat, GYIK-et és a sütibeállítások módosítását. Hozzájárulás előtt és elutasítás után ne induljon Google-mérés.
- [ ] A hirdetési konverziómérés külön feladat. A foglalási gomb megnyomása önmagában nem igazol befejezett foglalást.

| Minup szolgáltatás | Naptári idő | Díj | Szolgáltatásazonosító |
|---|---:|---:|---|
| Első alkalom, 60 perc masszázs | 75 perc | 18 000 Ft | 92365 |
| Visszatérő, 60 perc | 60 perc | 18 000 Ft | 91883 |
| Első alkalom, 90 perc masszázs | 105 perc | 25 000 Ft | 92368 |
| Visszatérő, 90 perc | 90 perc | 25 000 Ft | 92071 |

Az első alkalom 15 perces állapotfelmérése mindkét esetben díjmentes.
