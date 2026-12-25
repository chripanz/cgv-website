# CGV — Comitato Genitori I.T.S. Viganò

Sito Next.js del Comitato Genitori I.T.S. Viganò di Merate. Il pannello amministrativo gestisce pagine, notizie, persone, documenti, impostazioni e account. I dati strutturati sono su Cloudflare D1, i file su R2 e lo snapshot pubblico su KV.

## Avvio in locale

Requisiti: Node.js 20 o successivo, npm e accesso al progetto Cloudflare per operazioni remote.

```powershell
npm install
npm run dev
```

Apri `http://localhost:3000`. Lo sviluppo usa binding locali; per collegare volontariamente `next dev` ai binding remoti imposta `CGV_USE_REMOTE_BINDINGS=1`.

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

Per inizializzare dati editoriali su un database vuoto esamina `scripts/seed.sql` prima di eseguirlo: contiene un account iniziale e dati di esempio. Al primo accesso il pannello obbliga l’amministratore a impostare una password personale prima di poter usare le altre sezioni. Non eseguire il seed su un database con dati senza controllare ogni statement.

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
- `/admin/docs`: guida pratica per usare il pannello.

Le pagine e le notizie supportano segnaposto come `{cgv_email}` e `{file_statuto.link}`. I file caricati nell’archivio File rendono disponibili `.link`, `.nome` e `.desc` usando il nome variabile assegnato.

Un solo amministratore può avere `is_superadmin = 1`. Dopo le migrazioni, assegnalo dal database:

```sql
UPDATE admins SET is_superadmin = 1 WHERE username = 'username_scelto';
```

L’indice univoco impedisce di assegnare il flag a più account. Solo il superamministratore può vedere la pagina Amministratori, creare account, attivarli, disattivarli o eliminarli. La migrazione 0005 richiede a ogni account esistente di cambiare password al prossimo accesso.

## Cache pubblica

Il sito pubblico legge lo snapshot versionato da KV. Le modifiche pubblicate ricostruiscono la cache; se un aggiornamento non appare, usa **Ricostruisci cache** nella dashboard. Le bozze e gli elementi in attesa non vengono pubblicati.

## Manutenzione

- Schema D1 e migrazioni: `schema.sql` e `migrations/`.
- Log amministrativi: `/admin/logs`.
- Backup automatici: non attivi. Il cron è stato rimosso perché il Worker non aveva un handler `scheduled`; non fare affidamento su backup automatici finché il flusso non sarà implementato e verificato.
- Guida pratica per gli amministratori: `/admin/docs` dopo l’accesso.

Per errori D1 nel flusso di preproduzione controlla lo storico remoto con `npx wrangler d1 migrations list cgv-database --remote`. Per errori di upload controlla il binding R2 e le dimensioni/formati consentiti.
