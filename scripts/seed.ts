/**
 * scripts/seed.ts
 *
 * Popola Cloudflare D1 con i dati di default del CGV (ricavati da !base.txt):
 *  - primo amministratore (la password va fornita tramite SEED_ADMIN_PASSWORD)
 *  - impostazioni chiave/valore
 *  - contenuti (pagine/sezioni) e persone/referenti
 *
 * Da eseguire nel runtime Cloudflare (dove il binding CGV_DB è disponibile),
 * ad esempio tramite `wrangler` oppure come una tantum dopo aver creato il DB.
 * La cache pubblica non viene costruita qui: va ricostruita dal pannello
 * amministratore ("Ricostruisci cache") dopo il seed.
 */

import bcrypt from "bcryptjs";

const CGV_DB = (globalThis as any).CGV_DB;

if (!CGV_DB) {
  throw new Error(
    "Binding D1 (CGV_DB) non disponibile. Eseguire questo script nel runtime Cloudflare.",
  );
}

const now = new Date().toISOString();

function run(sql: string, params: unknown[] = []) {
  return CGV_DB.prepare(sql).bind(...params).run();
}

async function main() {
  // --- Primo amministratore ---
  const initialPassword = process.env.SEED_ADMIN_PASSWORD;
  if (!initialPassword || initialPassword.length < 12 || initialPassword.length > 200) {
    throw new Error("SEED_ADMIN_PASSWORD è obbligatoria e deve contenere da 12 a 200 caratteri.");
  }
  if (initialPassword === "cgv_admin_2026") throw new Error("La password iniziale pubblica non è consentita.");
  const adminId = crypto.randomUUID();
  const passwordHash = await bcrypt.hash(initialPassword, 10);

  await run(
    `INSERT OR IGNORE INTO admins (id, username, password_hash, role, is_active, must_change_password, created_at, updated_at)
     VALUES (?, ?, ?, 'admin', 1, 1, ?, ?)`,
    [adminId, "admin", passwordHash, now, now],
  );

  // --- Impostazioni (chiave/valore, modificabili da admin) ---
  const settings: [string, string | null][] = [
    ["cgv_site_name", "CGV - Comitato Genitori I.T.S. Viganò Merate"],
    ["cgv_email", "cgviganomerate@gmail.com"],
    ["cgv_address", "I.T.S. Francesco Viganò - Merate"],
    ["social_facebook", ""],
    ["social_instagram", ""],
    ["scuola_calendario_url", ""],
    ["scuola_orario_url", ""],
    ["mercatino_link_calendario", ""],
    ["libri_link_listini", ""],
  ];
  for (const [key, value] of settings) {
    await run(
      `INSERT OR IGNORE INTO settings (key, value, updated_at) VALUES (?, ?, ?)`,
      [key, value, now],
    );
  }

  // --- Contenuti (pagine / sezioni) ---
  const contents: Array<{
    type: string;
    slug: string;
    title: string;
    body: string | null;
  }> = [
    {
      type: "page",
      slug: "chi-siamo",
      title: "Chi Siamo",
      body: null,
    },
    {
      type: "section",
      slug: "verbali",
      title: "Verbali delle Assemblee",
      body: null,
    },
    {
      type: "section",
      slug: "cdi",
      title: "Consiglio di Istituto (CDI)",
      body: null,
    },
    {
      type: "page",
      slug: "contatti",
      title: "Contatti",
      body: null,
    },
    {
      type: "section",
      slug: "mercatino",
      title: "Mercatino Libri Usati",
      body: null,
    },
    {
      type: "section",
      slug: "dsa-bes",
      title: "DSA e BES",
      body: null,
    },
  ];

  for (const c of contents) {
    const id = crypto.randomUUID();
    await run(
      `INSERT OR IGNORE INTO contents (id, type, slug, title, body, status, version, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, 'published', 1, ?, ?)`,
      [id, c.type, c.slug, c.title, c.body, now, now],
    );
  }

  // --- Guide informative pubblicate nella bacheca ---
  const infoNews = [
    {
      title: "Libri di testo",
      slug: "libri-di-testo",
      category: "scuola",
      content: `<p>Prima di acquistare qualsiasi volume, <strong>verifica sempre i codici ISBN</strong> sugli elenchi ufficiali divisi per classe e indirizzo pubblicati dalla scuola.</p><h2>Listini ufficiali</h2><p>Consulta gli elenchi aggiornati dal sito dell'Istituto per verificare i libri di testo adottati.</p><p>Per risparmiare e sostenere la scuola, partecipa anche al <a href="/page/mercatino">Mercatino Libri Usati</a> del CGV.</p>`,
    },
    {
      title: "Registro elettronico",
      slug: "registro-elettronico",
      category: "scuola",
      content: `<p>Il <strong>registro elettronico</strong> è lo strumento digitale ufficiale utilizzato dalla scuola per comunicare con le famiglie.</p><h2>Cosa puoi fare</h2><ul><li>Monitorare in tempo reale <strong>assenze, ritardi e voti</strong>.</li><li>Consultare gli <strong>argomenti svolti in classe</strong> e i compiti assegnati.</li><li>Leggere note disciplinari e circolari della Dirigenza.</li><li>Prenotare i <strong>colloqui con i docenti</strong>.</li></ul><h2>Come accedere</h2><p>Le credenziali vengono fornite dalla segreteria didattica insieme alle istruzioni per accedere.</p>`,
    },
    {
      title: "Rappresentante di classe",
      slug: "rappresentante-di-classe",
      category: "iniziativa",
      content: `<p>Essere eletti rappresentanti di classe è un’opportunità preziosa per partecipare attivamente al percorso scolastico dei propri figli.</p><h2>Cosa fa il rappresentante</h2><ul><li>Partecipa ai <strong>Consigli di Classe</strong>.</li><li>Fa da <strong>portavoce</strong> delle esigenze e delle proposte dei genitori.</li><li>Mantiene i contatti con il <strong>Comitato Genitori</strong>.</li></ul><h2>Consigli pratici per iniziare</h2><ol><li>Raccogli le osservazioni generali dei genitori.</li><li>Mantieni le comunicazioni chiare e costruttive.</li><li>Partecipa alle assemblee del CGV.</li></ol>`,
    },
  ];
  for (const article of infoNews) {
    const id = `info-${article.slug}`;
    await run(
      `INSERT OR IGNORE INTO news_articles (id, title, slug, category, content, status, is_pinned, published_at, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, 'published', 0, ?, ?, ?)`,
      [id, article.title, article.slug, article.category, article.content, now, now, now],
    );
  }

  // --- Persone / Referenti ---
  const people: Array<{ role: string; name: string; order_index: number }> = [
    { role: "presidente", name: "[Nome e Cognome]", order_index: 0 },
    { role: "vicepresidente", name: "[Nome e Cognome]", order_index: 1 },
    { role: "segretario", name: "[Nome e Cognome]", order_index: 2 },
    { role: "referente_mercatino", name: "[Nomi e Cognomi]", order_index: 3 },
    { role: "referente_dsa_bes", name: "[Nome e Cognome]", order_index: 4 },
    { role: "rappresentante_cdi", name: "[Nomi e Cognomi dei 4 rappresentanti]", order_index: 5 },
  ];

  for (const p of people) {
    const id = crypto.randomUUID();
    await run(
      `INSERT OR IGNORE INTO people (id, role, name, order_index, is_active, created_at, updated_at)
       VALUES (?, ?, ?, ?, 1, ?, ?)`,
      [id, p.role, p.name, p.order_index, now, now],
    );
  }

  // --- News: inizialmente vuota (come richiesto da !base.txt) ---

  console.log("Seed completato con successo.");
  console.log("Credenziale iniziale admin creata; cambiare la password al primo accesso.");
  console.log(
    "Costruisci poi la cache pubblica dal pannello admin (pulsante 'Ricostruisci cache').",
  );
}

main().catch((err) => {
  console.error("Seed fallito:", err);
  process.exit(1);
});
