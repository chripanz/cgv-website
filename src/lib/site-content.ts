/**
 * site-content.ts — Contenuti editoriali di fallback e utilità di lettura
 * per il sito pubblico.
 *
 * I testi provengono dal brief del Comitato (testi reali) e vengono usati
 * SOLO quando il contenuto corrispondente nel database ha `body` vuoto/null.
 * Ogni contenuto resta quindi sovrascrivibile dal pannello di amministrazione.
 */

export type SettingRow = { key: string; value: string | null };

export const ROLE_LABELS: Record<string, string> = {
  presidente: "Presidente",
  vicepresidente: "Vicepresidente",
  segretario: "Segretario",
  referente_mercatino: "Referenti Mercatino Libri",
  referente_dsa_bes: "Referente DSA e BES",
  collaboratore: "Collaboratore del Comitato",
};

export const CATEGORY_LABELS: Record<string, string> = {
  iniziativa: "Iniziativa",
  scuola: "Scuola",
  avviso: "Avviso",
};

export const DEFAULT_LINKS = {
  scuola: "https://www.issvigano.edu.it",
  statuto:
    "https://www.issvigano.edu.it/wp-content/uploads/2026/11/statutoCGVrev1novembre2025.pdf",
  cdiDelibere: "https://www.issvigano.edu.it/consiglio-di-istituto/",
  dsaBes: "https://www.issvigano.edu.it/bes/",
};

export function getSetting(
  settings: SettingRow[] | undefined,
  key: string,
  fallback = "",
): string {
  const value = settings?.find((s) => s.key === key)?.value;
  return value && value.trim() !== "" ? value.trim() : fallback;
}

/** Accept only absolute web URLs for settings used as links. */
export function safeWebUrl(value: string | null | undefined, fallback = ""): string {
  const candidate = value?.trim();
  if (!candidate || candidate.length > 2_048) return fallback;
  try {
    const url = new URL(candidate);
    if ((url.protocol !== "https:" && url.protocol !== "http:") || url.username || url.password) return fallback;
    return url.href;
  } catch {
    return fallback;
  }
}

function escapeHtmlAttribute(value: string): string {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return entities[character];
  });
}

/** Sostituisce {chiave} con il valore configurato, escapandolo per l'HTML. */
export function interpolateSettings(
  input: string | null | undefined,
  settings: SettingRow[] | undefined,
  escapeHtml = true,
): string {
  if (!input) return "";
  const values = new Map((settings ?? []).map((setting) => [setting.key, setting.value]));
  return input.replace(/\{([A-Za-z0-9][A-Za-z0-9_.-]{0,63})\}/g, (token, key: string) => {
    if (!values.has(key)) return token;
    const value = values.get(key) ?? "";
    if (!escapeHtml) return value;
    return value.replace(/[&<>"']/g, (character) => {
      const entities: Record<string, string> = {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      };
      return entities[character];
    });
  });
}

/** Risolve tutti i link istituzionali, dando priorità alle impostazioni del DB. */
export function resolveLinks(settings: SettingRow[] | undefined) {
  return {
    scuola: DEFAULT_LINKS.scuola,
    statuto: safeWebUrl(getSetting(settings, "cgv_statuto_url"), DEFAULT_LINKS.statuto),
    cdiDelibere: DEFAULT_LINKS.cdiDelibere,
    dsaBes: DEFAULT_LINKS.dsaBes,
    registro: safeWebUrl(getSetting(settings, "scuola_registro_url")),
    calendario: safeWebUrl(getSetting(settings, "scuola_calendario_url")),
    orario: safeWebUrl(getSetting(settings, "scuola_orario_url")),
    listini: safeWebUrl(getSetting(settings, "libri_link_listini")),
    mercatinoCalendario: safeWebUrl(getSetting(settings, "mercatino_link_calendario")),
    email: getSetting(settings, "cgv_email", "cgviganomerate@gmail.com"),
    address: getSetting(
      settings,
      "cgv_address",
      "I.T.S. Francesco Viganò — Merate",
    ),
    siteName: getSetting(
      settings,
      "cgv_site_name",
      "CGV — Comitato Genitori I.T.S. Viganò Merate",
    ),
    facebook: safeWebUrl(getSetting(settings, "social_facebook")),
    instagram: safeWebUrl(getSetting(settings, "social_instagram")),
    mercatinoStato: getSetting(settings, "mercatino_stato", ""),
  };
}

export function roleLabel(role: string, customRoles?: { role_key: string; label: string }[]): string {
  return (
    customRoles?.find((item) => item.role_key === role)?.label ??
    ROLE_LABELS[role] ??
    role.replace(/_/g, " ").replace(/^\w/, (c) => c.toUpperCase())
  );
}

export function categoryLabel(category: string): string {
  return (
    CATEGORY_LABELS[category] ??
    category.replace(/^\w/, (c) => c.toUpperCase())
  );
}

export type MercatinoTone = "open" | "closed" | "unknown";

/** Interpreta lo stato del Mercatino Libri Usati impostato da admin. */
export function mercatinoState(raw?: string | null): {
  label: string;
  tone: MercatinoTone;
} {
  const value = (raw ?? "").trim().toLowerCase();
  if (["aperto", "open", "attivo", "sì", "si", "true", "1", "on"].includes(value)) {
    return { label: "Aperto", tone: "open" };
  }
  if (["chiuso", "closed", "non attivo", "no", "false", "0", "off"].includes(value)) {
    return { label: "Chiuso", tone: "closed" };
  }
  return { label: "Stato da definire", tone: "unknown" };
}

/** I segnaposto del seed sono del tipo "[Nome e Cognome]". */
export function isPlaceholderName(name?: string | null): boolean {
  if (!name) return true;
  const trimmed = name.trim();
  return trimmed === "" || (trimmed.startsWith("[") && trimmed.endsWith("]"));
}

export function displayName(name?: string | null): string {
  return isPlaceholderName(name) ? "In aggiornamento" : (name as string);
}

export function initialOf(name?: string | null): string {
  if (isPlaceholderName(name)) return "·";
  return (name as string).trim().charAt(0).toUpperCase();
}

export function stripHtml(html?: string | null): string {
  if (!html) return "";
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&egrave;/gi, "è")
    .replace(/&agrave;/gi, "à")
    .replace(/&igrave;/gi, "ì")
    .replace(/&ograve;/gi, "ò")
    .replace(/&ugrave;/gi, "ù")
    .replace(/&rsquo;/gi, "’")
    .replace(/&hellip;/gi, "…")
    .replace(/\s+/g, " ")
    .trim();
}

/** Convert editorial HTML to plain text. The result is only rendered as React text. */
export function plainTextContent(html?: string | null): string {
  if (!html) return "";
  const withBreaks = html
    .replace(/<\/(?:address|article|blockquote|dd|div|dl|dt|fieldset|figcaption|figure|footer|form|h[1-6]|header|li|main|nav|ol|p|pre|section|table|tbody|td|tfoot|th|thead|tr|ul)\s*>/gi, "\n")
    .replace(/<(?:br|hr)\b[^>]*\/?>/gi, "\n")
    .replace(/<(?:address|article|blockquote|dd|div|dl|dt|fieldset|figcaption|figure|footer|form|h[1-6]|header|li|main|nav|ol|p|pre|section|table|tbody|td|tfoot|th|thead|tr|ul)\b[^>]*>/gi, "\n");
  return stripHtml(withBreaks).replace(/\n[\t ]*\n+/g, "\n\n").trim();
}

export function excerpt(html: string | null | undefined, max = 170): string {
  const text = stripHtml(html);
  if (text.length <= max) return text;
  return `${text.slice(0, max).replace(/\s+\S*$/, "")}…`;
}

export function formatDate(value?: string | null): string {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("it-IT", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function readingMinutes(html?: string | null): number {
  const words = stripHtml(html).split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 190));
}

/* ------------------------------------------------------------------ */
/*  Intestazioni editoriali delle pagine                               */
/* ------------------------------------------------------------------ */

export type PageLead = {
  eyebrow: string;
  lead: string;
};

export const PAGE_META: Record<string, PageLead> = {
  "chi-siamo": {
    eyebrow: "Il Comitato",
    lead: "Un ponte tra famiglie e scuola: chi siamo, cosa facciamo e per cosa lavoriamo ogni giorno.",
  },
  contatti: {
    eyebrow: "Il Comitato",
    lead: "Abbiamo sempre bisogno di nuove energie e idee. Ecco come dare una mano.",
  },
  verbali: {
    eyebrow: "Trasparenza",
    lead: "Le assemblee del Comitato, nero su bianco, per tutte le famiglie.",
  },
  cdi: {
    eyebrow: "Rappresentanza",
    lead: "Chi decide nella scuola e come i genitori sono rappresentati in Consiglio di Istituto.",
  },
  "registro-elettronico": {
    eyebrow: "Servizi alle famiglie",
    lead: "Lo strumento digitale ufficiale per seguire il percorso scolastico.",
  },
  "rappresentante-di-classe": {
    eyebrow: "Rappresentanza",
    lead: "Un ruolo prezioso, alla portata di tutti i genitori.",
  },
  "libri-di-testo": {
    eyebrow: "Servizi alle famiglie",
    lead: "Gli elenchi ufficiali e i consigli per acquistare i libri senza errori.",
  },
  mercatino: {
    eyebrow: "Iniziative",
    lead: "Libri usati, risparmio per le famiglie e fondi per i progetti della scuola.",
  },
  "dsa-bes": {
    eyebrow: "Supporto alle famiglie",
    lead: "Una rete di alleanza tra famiglia, studenti e docenti.",
  },
};

/* ------------------------------------------------------------------ */
/*  Link contestuali (colonna "Link utili")                            */
/* ------------------------------------------------------------------ */

export type AsideLink = {
  label: string;
  href: string;
  note?: string;
  external?: boolean;
};

export function getAsideLinks(
  slug: string,
  settings: SettingRow[] | undefined,
): AsideLink[] {
  const links = resolveLinks(settings);
  const contatti: AsideLink = { label: "Contatti CGV", href: "/page/contatti" };

  switch (slug) {
    case "chi-siamo":
      return [
        {
          label: "Statuto del Comitato",
          href: links.statuto,
          note: "PDF ufficiale",
          external: true,
        },
        {
          label: "Delibere del Consiglio di Istituto",
          href: links.cdiDelibere,
          note: "Sito dell'Istituto",
          external: true,
        },
        contatti,
      ];
    case "contatti":
      return [
        { label: "Chi siamo", href: "/page/chi-siamo" },
        { label: "Mercatino Libri Usati", href: "/page/mercatino" },
        { label: "Le ultime news", href: "/news" },
      ];
    case "verbali":
      return [
        { label: "Chi siamo", href: "/page/chi-siamo" },
        { label: "Consiglio di Istituto", href: "/page/cdi" },
        contatti,
      ];
    case "cdi":
      return [
        {
          label: "Delibere del CDI",
          href: links.cdiDelibere,
          note: "Sito dell'Istituto",
          external: true,
        },
        {
          label: "Rappresentanti di classe",
          href: "/news/rappresentante-di-classe",
        },
        contatti,
      ];
    case "registro-elettronico":
      return [
        ...(links.registro
          ? [
              {
                label: "Accedi al registro elettronico",
                href: links.registro,
                note: "Link ufficiale",
                external: true,
              } satisfies AsideLink,
            ]
          : []),
        { label: "DSA e BES", href: "/page/dsa-bes" },
        { label: "Rappresentanti di classe", href: "/news/rappresentante-di-classe" },
        contatti,
      ];
    case "rappresentante-di-classe":
      return [
        { label: "Verbali delle Assemblee", href: "/page/verbali" },
        { label: "Consiglio di Istituto", href: "/page/cdi" },
        contatti,
      ];
    case "libri-di-testo":
      return [
        {
          label: "Listini ufficiali dei libri di testo",
          href: links.listini || DEFAULT_LINKS.scuola,
          note: "Sito dell'Istituto",
          external: true,
        },
        { label: "Mercatino Libri Usati", href: "/page/mercatino" },
        contatti,
      ];
    case "mercatino": {
      const items: AsideLink[] = [];
      if (links.mercatinoCalendario) {
        items.push({
          label: "Calendario del Mercatino",
          href: links.mercatinoCalendario,
          note: "Date di consegna e ritiro",
          external: true,
        });
      }
      items.push({ label: "Libri di Testo", href: "/news/libri-di-testo" });
      items.push(contatti);
      return items;
    }
    case "dsa-bes":
      return [
        {
          label: "La sezione BES dell'Istituto",
          href: links.dsaBes,
          note: "Sito dell'Istituto",
          external: true,
        },
        {
          label: "Rappresentanti di classe",
          href: "/news/rappresentante-di-classe",
        },
        contatti,
      ];
    default:
      return [contatti];
  }
}

/* ------------------------------------------------------------------ */
/*  Link utili della scuola (per home / footer)                        */
/* ------------------------------------------------------------------ */

export function getSchoolLinks(settings: SettingRow[] | undefined): AsideLink[] {
  const links = resolveLinks(settings);
  const items: AsideLink[] = [];
  if (links.calendario) {
    items.push({
      label: "Calendario scolastico",
      href: links.calendario,
      external: true,
    });
  }
  if (links.orario) {
    items.push({
      label: "Orario scolastico",
      href: links.orario,
      external: true,
    });
  }
  if (links.listini) {
    items.push({
      label: "Libri di testo",
      href: links.listini,
      external: true,
    });
  }
  items.push(
    {
      label: "Delibere del CDI",
      href: links.cdiDelibere,
      external: true,
    },
    {
      label: "DSA e BES",
      href: links.dsaBes,
      external: true,
    },
    {
      label: "Statuto del CGV",
      href: links.statuto,
      external: true,
    },
  );
  return items;
}

/* ------------------------------------------------------------------ */
/*  Corpi editoriali di fallback                                       */
/* ------------------------------------------------------------------ */

export function getFallbackBody(
  slug: string,
  settings: SettingRow[] | undefined,
): string {
  const links = resolveLinks(settings);

  switch (slug) {
    case "chi-siamo":
      return `
<p>Il <strong>Comitato Genitori dell'Istituto Tecnico Statale "Francesco Viganò" (CGV)</strong> è un organismo autonomo e indipendente, riconosciuto dalla normativa scolastica, formato dai rappresentanti di classe e da tutti i genitori degli studenti iscritti che desiderano partecipare.</p>
<h2>La nostra missione</h2>
<p>Crediamo che la scuola funzioni meglio quando le famiglie sono presenti in modo costruttivo. Non ci sostituiamo agli organi istituzionali, ma lavoriamo al loro fianco per:</p>
<ul>
  <li><strong>Rappresentare</strong> le esigenze delle famiglie portando proposte e segnalazioni costruttive alla Dirigenza e al Consiglio d'Istituto.</li>
  <li><strong>Sostenere</strong> la didattica finanziando progetti extracurriculari, potenziamento linguistico e informatico e dotazioni tecnologiche.</li>
  <li><strong>Creare comunità</strong> offrendo momenti di confronto su temi educativi e pratici legati all'età delle scuole superiori.</li>
</ul>
<blockquote>Ogni euro raccolto attraverso le iniziative del Comitato viene interamente ceduto alla scuola, che lo utilizza per finanziare progetti rivolti agli studenti.</blockquote>
<h2>Lo Statuto</h2>
<p>Il funzionamento, gli organi e le finalità del Comitato sono regolati dallo <strong>Statuto ufficiale</strong>, approvato dall'Assemblea dei Genitori. Puoi consultarlo direttamente: <a href="${escapeHtmlAttribute(links.statuto)}" target="_blank" rel="noopener noreferrer">scarica lo Statuto del CGV (PDF)</a>.</p>
<p>Per garantire continuità organizzativa, l'Assemblea dei Genitori elegge un gruppo di coordinamento: scopri i referenti in carica nella sezione dedicata qui sotto.</p>
`.trim();

    case "contatti":
      return `
<p>Alle scuole superiori il percorso dura cinque anni e il ricambio dei genitori è continuo: <strong>abbiamo sempre bisogno di nuove energie e nuove idee!</strong></p>
<p>Non serve prendere impegni gravosi: puoi partecipare alle assemblee, dare disponibilità per un turno al Mercatino Libri o mettere a disposizione una tua competenza.</p>
<h2>Tre modi per dare una mano</h2>
<ul>
  <li><strong>Partecipa alle assemblee</strong> del Comitato Genitori.</li>
  <li><strong>Dai una mano al Mercatino Libri Usati</strong>, anche solo per un turno.</li>
  <li><strong>Metti a disposizione una tua competenza</strong> a favore della comunità scolastica.</li>
</ul>
`.trim();

    case "verbali":
      return `
<p>La trasparenza verso tutte le famiglie è un impegno concreto: in questa sezione pubblichiamo i <strong>verbali delle assemblee del CGV</strong> man mano che vengono approvati.</p>
<h2>Come consultare i verbali</h2>
<p>I documenti vengono pubblicati in questa pagina man mano che sono disponibili. Se cerchi un verbale che non trovi, scrivi al Comitato: provvederemo a pubblicarlo.</p>
<ul>
  <li>Verbali delle assemblee ordinarie e straordinarie</li>
  <li>Resoconti delle iniziative e delle comunicazioni alle famiglie</li>
</ul>
`.trim();

    case "cdi":
      return `
<p>Il <strong>Consiglio di Istituto (CDI)</strong> è l'organo di governo della scuola in cui sono rappresentate tutte le componenti: Dirigente Scolastico, docenti, personale ATA, studenti e genitori.</p>
<p>Il CDI delibera su aspetti fondamentali della vita scolastica: <strong>bilancio, regolamento d'istituto, organizzazione dei viaggi d'istruzione e adattamento del calendario scolastico</strong>.</p>
<h2>Le delibere del CDI</h2>
<p>Le delibere e i documenti ufficiali sono pubblicati dal sito dell'Istituto. Puoi consultarli dal link dedicato: <a href="${escapeHtmlAttribute(links.cdiDelibere)}" target="_blank" rel="noopener noreferrer">delibere del Consiglio di Istituto</a>.</p>
`.trim();

    case "registro-elettronico":
      return `
<p>Il <strong>registro elettronico</strong> è lo strumento digitale ufficiale utilizzato dalla scuola per comunicare con le famiglie.</p>
<h2>Cosa puoi fare</h2>
<ul>
  <li>Monitorare in tempo reale <strong>assenze, ritardi e voti</strong>.</li>
  <li>Consultare gli <strong>argomenti svolti in classe</strong> e i compiti assegnati.</li>
  <li>Leggere note disciplinari e circolari della Dirigenza.</li>
  <li>Prenotare i <strong>colloqui con i docenti</strong>.</li>
</ul>
<h2>Come accedere</h2>
<p>Le credenziali vengono fornite dalla segreteria didattica all'inizio del primo anno sulla mail dello studente, insieme alle istruzioni per accedere.</p>
`.trim();

    case "rappresentante-di-classe":
      return `
<p>Essere eletti rappresentanti di classe è un'opportunità preziosa per partecipare attivamente al percorso scolastico dei propri figli, senza bisogno di essere esperti di normativa scolastica.</p>
<h2>Cosa fa il rappresentante</h2>
<ul>
  <li>Partecipa ai <strong>Consigli di Classe</strong>.</li>
  <li>Fa da <strong>portavoce</strong> delle esigenze e delle proposte dei genitori della classe.</li>
  <li>Mantiene i contatti con il <strong>Comitato Genitori</strong> e aiuta a diffondere le informazioni importanti.</li>
</ul>
<h2>Consigli pratici per iniziare</h2>
<ol>
  <li>Crea un gruppo WhatsApp o una lista broadcast di classe solo per le comunicazioni scolastiche, mantenendo un tono costruttivo.</li>
  <li>Prima di ogni Consiglio di Classe, raccogli eventuali osservazioni generali dei genitori: i singoli casi personali vanno gestiti nei colloqui individuali.</li>
  <li>Partecipa alle assemblee del CGV per confrontarti con gli altri rappresentanti dell'Istituto.</li>
</ol>
`.trim();

    case "libri-di-testo":
      return `
<p>Prima di acquistare qualsiasi volume, <strong>verifica sempre i codici ISBN</strong> sugli elenchi ufficiali divisi per classe e indirizzo pubblicati dalla scuola.</p>
<h2>Listini ufficiali</h2>
<p>Consulta gli elenchi aggiornati dal sito dell'Istituto: <a href="${escapeHtmlAttribute(links.listini || DEFAULT_LINKS.scuola)}" target="_blank" rel="noopener noreferrer">libri di testo adottati</a>.</p>
<p>Per risparmiare e sostenere la scuola, partecipa anche al <a href="/page/mercatino">Mercatino Libri Usati</a> del CGV.</p>
`.trim();

    case "mercatino":
      return `
<p>Il Comitato Genitori organizza il <strong>Mercatino dei Libri Usati</strong> per aiutare le famiglie a risparmiare e raccogliere fondi per la scuola.</p>
<h2>Cosa consegnare</h2>
<ul>
  <li>Libri di testo adottati in buono stato: <strong>completi di pagine e allegati</strong>, senza strappi o danni che ne compromettano l'uso o la lettura.</li>
  <li>Camici da laboratorio.</li>
</ul>
<h2>Prezzi e rimborsi</h2>
<ul>
  <li>I libri vengono venduti al <strong>50%</strong> del prezzo di copertina.</li>
  <li>Al proprietario viene rimborsato il <strong>40%</strong>.</li>
  <li>Il restante <strong>10%</strong> viene trattenuto dal CGV e ceduto alla scuola per finanziare i progetti scolastici.</li>
</ul>
<h2>Regole importanti</h2>
<ul>
  <li>Per consegnare e ritirare è necessario conservare la <strong>ricevuta nominativa</strong>.</li>
  <li>I libri venduti con formula <strong>"visto e piaciuto"</strong> non si cambiano.</li>
  <li>I libri invenduti o i rimborsi non ritirati entro la data ultima si intendono donati al Comitato Genitori.</li>
</ul>
`.trim();

    case "dsa-bes":
      return `
<p>Affrontare le scuole superiori con un <strong>Disturbo Specifico dell'Apprendimento (DSA)</strong> o un <strong>Bisogno Educativo Speciale (BES)</strong> richiede una buona alleanza tra famiglia, ragazzi e docenti.</p>
<h2>Riferimenti interni alla scuola</h2>
<p>Per la consegna della diagnosi, la stesura e il monitoraggio del <strong>Piano Didattico Personalizzato (PDP)</strong>, le famiglie possono contattare il Docente Referente DSA/BES dell'Istituto tramite la segreteria didattica o consultare la <a href="${escapeHtmlAttribute(links.dsaBes)}" target="_blank" rel="noopener noreferrer">sezione dedicata del sito scolastico</a>.</p>
<h2>Sportello di ascolto</h2>
<p>L'Istituto mette a disposizione uno <strong>sportello psicologico/pedagogico gratuito</strong>, su appuntamento, per studenti e genitori.</p>
`.trim();

    default:
      return "";
  }
}

/** Restituisce il body dal DB se presente, altrimenti il fallback editoriale. */
export function resolveContentBody(
  slug: string,
  dbBody: string | null | undefined,
  settings: SettingRow[] | undefined,
): string {
  if (dbBody && stripHtml(dbBody).length > 0) return dbBody;
  return getFallbackBody(slug, settings);
}
