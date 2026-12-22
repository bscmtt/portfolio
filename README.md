# Mattia Boschini · Portfolio 3D

Sei scene in italiano e inglese. Lo scorrimento verticale e le frecce guidano lo skate nel tunnel. Le animazioni partono in automatico. Il profilo rapido e i CV sono accessibili dalla testata. In assenza di WebGL 2 vengono mostrate le immagini statiche. Con movimento ridotto si passa direttamente alla posa di ogni scena.

## Sviluppo

Con Node 22.12 o successivo eseguire `npm ci` e `npm run dev -- --port 5187`. Aprire http://127.0.0.1:5187/ e lasciare il server attivo per i test.

- `npm test` esegue le verifiche con Google Chrome.
- `node tests/portfolio.mjs --render` aggiorna le immagini statiche in public dopo modifiche alle scene.
- `npm run build` verifica i tipi e genera il sito statico in dist da servire alla radice del dominio.

Testi e traduzioni sono in index.html. I tempi delle scene sono in src/arrival.ts, le pose in src/guide.ts e il coordinamento in src/scene.ts.
