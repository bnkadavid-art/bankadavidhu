# PDF újragenerálása

A szkriptek nem projektfüggőségek. Egy ideiglenes mappából futtasd őket:

```sh
mkdir /tmp/ebook-build && cd /tmp/ebook-build
npm init -y && npm i playwright@1.49.1 sharp@0.33.5 pdfjs-dist@4.10.38 @napi-rs/canvas@0.1.65
npx playwright install chromium
cp "<repo>/ebook/Yumeiho kontra hagyomanyos masszazs/_build/"*.mjs .

node prep.mjs    # forrásképek -> ../kepek/ (vágás a végleges arányra, JPEG)
node cover.mjs   # címlap színátmenettel + a 2:1 / 4:1 vágások (a prep után fut)
node build.mjs   # yumeiho-utmutato.html -> yumeiho-utmutato-banka-david.pdf
node render.mjs "<pdf>" ./render 1.3   # oldalak PNG-be ellenőrzéshez
node sheet.mjs ./render sheet.png 1 8 4  # áttekintő lap
```

Megjegyzések:
- A képek előre vannak vágva, ezért `object-fit` nem kell. Enélkül a Chromium tömörítetlenül ágyazná be őket (a PDF 7 MB helyett 1,9 MB).
- A címlap színátmenete bele van égetve a képbe: a CSS-es átlátszó réteg egyes PDF-olvasókban eltakarta a fotót.
- A szkriptekben abszolút elérési utak vannak; ha a repo máshova kerül, írd át az `E` / `I` konstansokat.
