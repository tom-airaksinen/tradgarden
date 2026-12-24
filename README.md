# Trädgården

En levande trädgård som växer av Toms dagar: varje dag med något han bryr sig om blir en växt, varje månad är en egen trädgård. Inga svitar, poäng, påminnelser eller dåligt samvete.

**Status:** förslag 2 med loggning och inloggning är byggt och testat mot emulator (2026-12-24). Live på https://tom-airaksinen.github.io/tradgarden/. Kvar: Firebase-projektet, därefter Apple Hälsa och Flippa.

**Förlaga:** [J&JS 001 Trädgården, text 1.4](https://johnandjulius.com/sv/catalog/001-garden.md), av Toms bror John. Metoden inspirerar, ytan kopieras inte (inte hans arter, ruin eller utseende). Avsnitt 7 är checklistan för klart, avsnitt 9 är inristningen som ska in i koden från första filen.

**Integritet:** riktiga dagar stannar lokalt eller i lagring Tom styr över. Allt som publiceras växer av påhittade dagar.

Öppna frågor: [[oppna-fragor]]

Kör lokalt: `python3 -m http.server 8137 --bind 127.0.0.1` i den här mappen, öppna http://localhost:8137. `?m=2026-04&t=16:30&h=1` väljer månad, klockslag och hörn (0–3).

Import från Apples Journal finns i `js/journal.js` och kräver Safari (HEIC). Test: `test/journal.mjs`, i en egen emulatorkörning.

Loggning finns i `js/logg.js`, lagring och inloggning i `js/lager.js`. Test: `test/moln.mjs` mot Firebase-emulatorerna för auth och firestore, med `playwright-core` installerat.
