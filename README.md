# Mattia Boschini · Portfolio 3D

Sei capitoli in italiano e inglese, dal primo PC all’amministrazione di sistemi.
Il profilo si apre con il primo PC. Il capitolo 01 unisce hardware e automazione. La caduta porta al capitolo 02, Informatica.
Il sito usa TypeScript, Three.js e Vite. I modelli e le texture sono generati nel browser.
Se WebGL 2 non è disponibile vengono mostrate le sei viste statiche in `public/`.

## Sviluppo

Con Node 22.12+ e npm, esegui `npm ci` e poi `npm run dev -- --port 5187`.
Apri [l’anteprima locale](http://127.0.0.1:5187/).
Scorri o usa i capitoli e le frecce orizzontali per navigare. Trascina un modello per ruotarlo.

- Testi e traduzioni sono in `index.html`. La caduta è in `src/journey.ts`.
- I modelli sono in `src/models.ts` e `src/projects.ts`, la figura di Mattia in `src/guide.ts` e la grafica del monitor in `src/art.ts`.
- `npm run build` controlla i tipi e produce `dist/`, da servire alla radice di un dominio.
- Con il server locale attivo e Google Chrome installato, `npm test` controlla navigazione, lingue, scene e impaginazione.
- Dopo modifiche alla grafica, `npm test -- --render` rigenera le immagini WebP. Ripeti la build per includerle.

- Con il server di sviluppo attivo sulla porta 5187, `node tests/profile.mjs` rigenera le schede PDF da `tests/profile.html`.
- Per controllare le pose automatiche con il server locale attivo, esegui `node tests/poses.mjs codice studio server sviluppo oggi`. Le immagini vengono salvate in `/private/tmp/mattia-pose-*.png`. Imposta `POSE_MS` per scegliere il momento della cattura in millisecondi.
