# CGV — Comitato Genitori I.T.S. Viganò

Sito Next.js del Comitato Genitori I.T.S. Viganò di Merate. Il pannello amministrativo gestisce pagine, notizie, persone, documenti, impostazioni e account. I dati strutturati sono su Cloudflare D1, i file su R2 e lo snapshot pubblico su KV.

## Avvio in locale

Requisiti: Node.js 20 o successivo, npm e accesso al progetto Cloudflare per operazioni remote.

```powershell
npm install
npm run dev
```

Apri `http://localhost:3000`. `next.config.ts` abilita i binding remoti di OpenNext e `wrangler.toml` imposta `remote = true` per D1, R2 e KV. La preproduzione usa quindi le risorse Cloudflare anche se il frontend viene servito da `localhost`.

Per aggiornare lo schema della preproduzione controlla e applica le migrazioni **remote**:

```powershell
npx wrangler d1 migrations list cgv-database --remote
npx wrangler d1 migrations apply cgv-database --remote
```

Il database locale Wrangler va usato solo per sviluppo isolato. Non è il database usato dal flusso di preproduzione descritto qui. Se serve creare un ambiente locale isolato, i comandi sono:

```powershell
npx wrangler d1 migrations list cgv-database --local
npx wrangler d1 migrations apply cgv-database --local
```

Wrangler applica tutte le migrazioni segnate come pendenti nell’ambiente selezionato. Se il database è stato aggiornato manualmente ma Wrangler le mostra ancora pendenti, fermati e allinea lo storico prima di applicarle per evitare di ripetere `ALTER TABLE`.

Per il normale aggiornamento di un database esistente, applica le migrazioni pendenti. `schema.sql` descrive lo schema completo per consultazione e inizializzazione; non eseguirlo sopra un database già popolato.

## Configurazione Cloudflare

`wrangler.toml` definisce:

- D1: `cgv-database`, binding `CGV_DB`.
- R2: bucket `cgv-media`, binding `CGV_MEDIA`.
- KV: namespace `CGV_CACHE`.

Verifica che gli ID in `wrangler.toml` puntino alle risorse dell’ambiente desiderato. Per autenticarti a Cloudflare usa `npx wrangler login`. Le variabili segrete vanno configurate nell’ambiente, non salvate nel repository. `.env` è ignorato da Git: non condividerlo.

Per inizializzare dati editoriali su un database vuoto esamina `scripts/seed.sql` prima di eseguirlo: contiene un account iniziale e dati di esempio. Cambia subito la password dell’account dopo il primo accesso. Non eseguire il seed su un database con dati senza controllare ogni statement.

## Build e deploy

```powershell
npm run build:worker
npm run preview
npm run deploy
```

`npm run build` esegue la build Next.js standard. Per il deploy Workers usa i comandi OpenNext indicati sopra.

## Pannello amministrativo

- `/admin/contents`: pagine e sezioni con editor visuale e anteprima.
- `/admin/news`: notizie con editor visuale, pulsanti, HTML, riordino drag and drop e pubblicazione.
- `/admin/people`: persone, ruoli e foto profilo.
- `/admin/media`: solo verbali.
- `/admin/files`: documenti richiamabili nei contenuti.
- `/admin/settings`: coppie chiave/valore.
- `/admin/settings/usage`: predefiniti e punti d’uso delle chiavi.
- `/admin/admins`: account amministrativi.
- `/admin/password`: cambio password dell’account corrente.
- `/admin/docs`: manuale operativo e guida HTML.

Le pagine e le notizie supportano segnaposto come `{cgv_email}` e `{file_statuto.link}`. I file caricati nell’archivio File rendono disponibili `.link`, `.nome` e `.desc` usando il nome variabile assegnato.

Un solo amministratore può avere `is_superadmin = 1`. Dopo la migrazione 0004, assegnalo dal database:

```sql
UPDATE admins SET is_superadmin = 1 WHERE username = 'username_scelto';
```

L’indice univoco impedisce di assegnare il flag a più account. L’eliminazione degli altri account è disponibile solo al superamministratore.

## Cache pubblica

Il sito pubblico legge lo snapshot versionato da KV. Le modifiche pubblicate ricostruiscono la cache; se un aggiornamento non appare, usa **Ricostruisci cache** nella dashboard. Le bozze e gli elementi in attesa non vengono pubblicati.

## Manutenzione

- Schema D1 e migrazioni: `schema.sql` e `migrations/`.
- Log amministrativi: `/admin/logs`.
- Backup: il Worker usa il cron configurato in `wrangler.toml`; i backup D1/R2 vengono archiviati nel bucket R2.
- Guida completa per chi gestisce il sito: `/admin/docs` dopo l’accesso.

Per errori D1 nel flusso di preproduzione controlla lo storico remoto con `npx wrangler d1 migrations list cgv-database --remote`. Per errori di upload controlla il binding R2 e le dimensioni/formati consentiti.
