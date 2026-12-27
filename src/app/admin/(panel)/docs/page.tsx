import Link from "next/link";
import type { ReactNode } from "react";
import { AdminPageHeader } from "@/components/admin/ui";

const index = [
  ["iniziare", "Orientarsi nel pannello"],
  ["pages", "Pagine e sezioni"],
  ["news", "Notizie"],
  ["editor", "Editor e blocchi"],
  ["html-editor", "Guida HTML"],
  ["preview", "Anteprima e pubblicazione"],
  ["navbar", "Navbar del sito"],
  ["people", "Persone e ruoli"],
  ["documents", "Verbali e file"],
  ["settings", "Impostazioni e segnaposto"],
  ["account", "Account personali"],
  ["problemi", "Se qualcosa non appare"],
] as const;

const linkStyle = "text-accent underline underline-offset-3 hover:text-paper";

function PanelLink({ href, children }: { href: string; children: ReactNode }) {
  return <Link href={href} className={linkStyle}>{children}</Link>;
}

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return <section id={id} className="scroll-mt-24 border-b border-line py-8 last:border-0">
    <h2 className="font-serif text-[clamp(1.6rem,3vw,2.2rem)] leading-tight text-paper">{title}</h2>
    <div className="mt-4 max-w-4xl space-y-4 text-[15px] leading-7 text-mist">{children}</div>
  </section>;
}

function Steps({ children }: { children: ReactNode }) {
  return <ol className="list-decimal space-y-2 pl-6 marker:font-semibold marker:text-accent">{children}</ol>;
}

function Note({ children }: { children: ReactNode }) {
  return <aside className="border-l-2 border-accent bg-surface-2 px-4 py-3 text-sm leading-6 text-mist">{children}</aside>;
}

function Example({ children }: { children: string }) {
  return <pre className="overflow-x-auto border border-line bg-night px-4 py-4 text-xs leading-6 text-paper"><code>{children}</code></pre>;
}

export default function AdminDocsPage() {
  return <div id="docs-top" className="space-y-7">
    <AdminPageHeader eyebrow="Guida del pannello" title="Manuale di gestione del sito" description="Istruzioni passo per passo per aggiornare il sito del Comitato, preparare le comunicazioni e controllare ciò che vedono le famiglie." />

    <nav aria-label="Indice della guida" className="panel p-5 sm:p-7">
      <h2 className="text-lg font-semibold text-paper">Indice</h2>
      <p className="mt-1 text-sm leading-6 text-mist">Scegli un argomento per raggiungere direttamente la spiegazione.</p>
      <ul className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {index.map(([id, title], i) => <li key={id}><a href={`#${id}`} className="flex items-center gap-3 border border-line px-3 py-2.5 text-sm text-mist transition-colors hover:border-accent hover:text-paper">
          <span className="font-mono text-xs text-fog">{String(i + 1).padStart(2, "0")}</span>{title}
        </a></li>)}
      </ul>
    </nav>

    <article className="panel divide-y divide-line px-5 sm:px-8">
      <Section id="iniziare" title="Orientarsi nel pannello">
        <p>La Dashboard offre un riepilogo del sito e collegamenti alle attività più comuni. Il menu laterale porta alle singole sezioni. Su uno schermo piccolo puoi aprirlo con il pulsante del menu.</p>
        <ul className="list-disc space-y-2 pl-6">
          <li><PanelLink href="/admin/contents">Contenuti</PanelLink> raccoglie le pagine e le sezioni del sito.</li>
          <li><PanelLink href="/admin/news">News</PanelLink> contiene articoli, iniziative e avvisi per le famiglie.</li>
          <li><PanelLink href="/admin/navbar">Navbar</PanelLink> permette di cambiare le voci del menu pubblico.</li>
          <li><PanelLink href="/admin/people">Persone</PanelLink> gestisce i nominativi, i ruoli e le foto del Comitato.</li>
          <li><PanelLink href="/admin/media">Verbali</PanelLink> e <PanelLink href="/admin/files">File</PanelLink> raccolgono documenti con usi diversi.</li>
          <li><PanelLink href="/admin/settings">Impostazioni</PanelLink> contiene testi e riferimenti riutilizzati in più punti del sito.</li>
        </ul>
        <Note>Per una modifica ordinaria, apri la scheda, aggiorna i campi, premi il pulsante di salvataggio e verifica la pagina pubblica. Chiudere la scheda prima di salvare può far perdere le modifiche.</Note>
      </Section>

      <Section id="pages" title="Creare e modificare una pagina">
        <p>Le pagine ospitano informazioni che restano utili nel tempo, come Chi siamo, Contatti o Mercatino libri. Per una comunicazione legata a un evento o a una data, usa la sezione News.</p>
        <Steps>
          <li>Apri <PanelLink href="/admin/contents">Contenuti</PanelLink>. Per aggiornare una pagina, seleziona il suo titolo o il comando Modifica. Per crearne una, scegli Nuovo contenuto.</li>
          <li>Inserisci il titolo visibile e lo <strong>slug</strong>, cioè la parte finale dell’indirizzo. Per esempio, con lo slug <code>chi-siamo</code> l’indirizzo della pagina è <code>/page/chi-siamo</code>.</li>
          <li>Scegli il tipo. Pagina identifica una pagina pubblica, Sezione e Blocco sono le altre categorie di contenuto disponibili nel pannello. Se stai aggiornando una scheda esistente, mantieni il tipo salvo quando vuoi cambiarlo consapevolmente.</li>
          <li>Scrivi il corpo con l’editor a blocchi. Puoi usare titoli, paragrafi, elenchi, link e immagini.</li>
          <li>Scegli lo stato, apri Anteprima e premi Salva contenuto. Se la pagina è pubblicata, usa Apri pagina pubblica per controllarla.</li>
        </Steps>
        <Note>Cambiare lo slug cambia l’indirizzo della pagina. Prima di farlo, controlla i collegamenti della navbar e quelli presenti negli articoli che puntano al vecchio indirizzo.</Note>
      </Section>

      <Section id="news" title="Preparare e pubblicare una notizia">
        <p>Una notizia compare nella bacheca pubblica quando ha stato Pubblicato. È adatta ad avvisi, iniziative del Comitato e comunicazioni della scuola.</p>
        <Steps>
          <li>Apri <PanelLink href="/admin/news">News</PanelLink> e scegli Nuova notizia, oppure apri il titolo di una notizia esistente.</li>
          <li>Scrivi un titolo comprensibile e uno slug breve, per esempio <code>apertura-mercatino</code>. L’indirizzo pubblico sarà <code>/news/apertura-mercatino</code>.</li>
          <li>Scegli la categoria. Iniziativa riguarda attività e progetti del Comitato, Scuola le comunicazioni dell’Istituto, Avviso le informazioni importanti per le famiglie.</li>
          <li>Componi l’articolo con i blocchi. Metti all’inizio la notizia principale e usa i sottotitoli per separare i dettagli.</li>
          <li>Se vuoi darle maggiore evidenza nella bacheca, seleziona Fissa in alto nella bacheca. Controlla l’anteprima, scegli lo stato e premi Salva notizia.</li>
          <li>Per una notizia pubblicata, apri l’articolo pubblico e prova i collegamenti inseriti.</li>
        </Steps>
        <Note>Per correggere una notizia già online, aprila dalla lista, modifica il testo e salva mantenendo lo stato Pubblicato. Se scegli Bozza o Da pubblicare, la notizia non sarà mostrata nella bacheca pubblica.</Note>
      </Section>

      <Section id="editor" title="Scrivere e riordinare i blocchi">
        <p>L’editor visuale è il modo più semplice per comporre un testo. Ogni blocco è una parte del documento, per esempio un paragrafo, un titolo o un elenco.</p>
        <Steps>
          <li>Premi Aggiungi blocco e scegli Paragrafo, Titolo, Elenco puntato, Elenco numerato, Citazione o Separatore.</li>
          <li>Clicca nel blocco per scrivere. Per formattare una parte del testo, selezionala e usa Grassetto, Corsivo o Sottolineato nella barra.</li>
          <li>Per un collegamento seleziona il testo, premi Link e inserisci l’indirizzo richiesto. Per un pulsante usa il comando Pulsante e sostituisci il testo di esempio con un’etichetta chiara.</li>
          <li>Per inserire un’immagine, posiziona il cursore nel blocco e premi Immagine. Inserisci l’indirizzo e una breve descrizione di ciò che mostra.</li>
          <li>Per cambiare l’ordine, trascina la maniglia a tre linee del blocco. In alternativa usa le frecce su e giù. La × rimuove il blocco.</li>
          <li>Premi Anteprima per controllare il risultato e poi salva dalla scheda della pagina o della notizia.</li>
        </Steps>
        <p>Per un collegamento interno puoi usare un percorso come <code>/page/mercatino</code>. Per un sito esterno inserisci l’indirizzo completo, per esempio <code>https://www.example.org</code>. Il testo del link dovrebbe spiegare dove porta.</p>
        <Note>Se i blocchi sembrano difficili da spostare con il touch, usa le frecce. Le modifiche nell’editor vengono conservate nella scheda aperta fino al salvataggio.</Note>
      </Section>

      <Section id="html-editor" title="Guida HTML per la formattazione">
        <p>HTML è il linguaggio che descrive la struttura del testo. Puoi lavorare con i pulsanti visuali oppure aprire HTML nella barra dell’editor per vedere e modificare il codice. Il sito interpreta gli elementi supportati quando mostra il contenuto.</p>
        <p>Questo esempio crea un paragrafo, un titolo e un link al Mercatino.</p>
        <Example>{`<p>Prima di acquistare un volume, <strong>verifica i codici ISBN</strong>.</p>
<h2>Listini ufficiali</h2>
<p>Consulta gli elenchi pubblicati dalla scuola.</p>
<p>Scopri il <a href="/page/mercatino">Mercatino Libri Usati</a>.</p>`}</Example>
        <ul className="list-disc space-y-2 pl-6">
          <li><code>&lt;p&gt;</code> racchiude un paragrafo. <code>&lt;h2&gt;</code> crea un titolo di sezione e <code>&lt;h3&gt;</code> un sottotitolo.</li>
          <li><code>&lt;strong&gt;</code> evidenzia un testo in grassetto e <code>&lt;em&gt;</code> lo mette in corsivo.</li>
          <li><code>&lt;ul&gt;</code> crea un elenco puntato, <code>&lt;ol&gt;</code> uno numerato e <code>&lt;li&gt;</code> una voce dell’elenco.</li>
          <li><code>&lt;blockquote&gt;</code> distingue una citazione. <code>&lt;hr&gt;</code> inserisce un separatore.</li>
          <li><code>{'<a href="indirizzo">Testo</a>'}</code> crea un collegamento. Il testo tra i due tag è ciò che il lettore seleziona.</li>
          <li><code>{'<img src="indirizzo" alt="descrizione">'}</code> inserisce un’immagine. La descrizione aiuta chi usa un lettore di schermo.</li>
        </ul>
        <p>Per ottenere un link con l’aspetto di un pulsante, usa la classe prevista dall’editor.</p>
        <Example>{`<p><a class="news-button" href="/page/contatti">Contattaci</a></p>`}</Example>
        <p>Chiudi i tag che contengono testo e controlla che gli indirizzi siano completi. L’editor conserva gli elementi e gli attributi supportati. Dopo aver modificato il codice, torna alla vista visuale e verifica il risultato in Anteprima.</p>
      </Section>

      <Section id="preview" title="Anteprima, stati e pubblicazione">
        <p>Anteprima mostra come verranno presentati titolo e corpo del contenuto mentre stai lavorando. Usala prima di salvare, soprattutto dopo aver aggiunto immagini o cambiato l’ordine dei blocchi.</p>
        <ul className="list-disc space-y-2 pl-6">
          <li><strong>Bozza</strong> conserva il lavoro nel pannello per riprenderlo in seguito.</li>
          <li><strong>Da pubblicare</strong> identifica un contenuto ancora in preparazione. Anche questo stato non lo rende visibile sul sito.</li>
          <li><strong>Pubblicato</strong> rende il contenuto disponibile sul sito pubblico dopo l’aggiornamento della copia pubblica.</li>
        </ul>
        <Steps>
          <li>Controlla titolo, ortografia, date, indirizzi e leggibilità dei blocchi.</li>
          <li>Scegli lo stato desiderato e premi Salva contenuto o Salva notizia.</li>
          <li>Se hai pubblicato, apri il collegamento alla pagina pubblica dalla scheda e controlla anche i link.</li>
        </Steps>
        <Note>Anteprima mostra il contenuto che stai preparando. Per controllare ciò che vedono i visitatori, apri la pagina pubblica dopo il salvataggio.</Note>
      </Section>

      <Section id="navbar" title="Modificare la navbar">
        <p>La navbar è il menu nella parte alta del sito. Le voci configurate dalla dashboard vengono usate sia sulla homepage sia nelle altre pagine pubbliche, anche nel menu mobile.</p>
        <Steps>
          <li>Apri <PanelLink href="/admin/navbar">Navbar</PanelLink> dal menu Contenuti della dashboard.</li>
          <li>Modifica l’etichetta di una voce e il suo indirizzo. Per esempio, l’etichetta Notizie può puntare a <code>/news</code>.</li>
          <li>Usa le frecce per cambiare l’ordine. Aggiungi una voce con Aggiungi voce o rimuovila con Rimuovi.</li>
          <li>Il pulsante di contatto è facoltativo. Se lo mostri, puoi scegliere un’etichetta per desktop, una per mobile e un indirizzo.</li>
          <li>Premi Salva navbar e apri il sito pubblico. Controlla sia il menu largo sia quello mobile.</li>
        </Steps>
        <Note>Ogni voce deve avere un indirizzo distinto. Puoi usare un percorso interno che inizia con <code>/</code> oppure un indirizzo HTTP o HTTPS completo. Ripristina voci iniziali prepara la configurazione predefinita. Premi Salva navbar per applicarla.</Note>
      </Section>

      <Section id="people" title="Gestire persone, ruoli e foto">
        <p>La sezione Persone controlla i nominativi mostrati nelle parti del sito dedicate al Comitato. Il ruolo determina l’etichetta visualizzata e può determinare la sezione in cui la persona compare.</p>
        <Steps>
          <li>Apri <PanelLink href="/admin/people">Persone</PanelLink>. Per aggiungere un nominativo, inserisci nome, ruolo, eventuale foto e ordine, poi premi Aggiungi.</li>
          <li>Per aggiornare una persona, modifica i campi nella sua riga. L’ordine è un numero usato per stabilire la posizione rispetto alle altre persone.</li>
          <li>Per una foto puoi scegliere un’immagine già disponibile oppure caricarne una dalla riga della persona. Dopo il caricamento premi Salva sulla persona per associare la foto.</li>
          <li>Usa Visibile sul sito per includere o escludere una persona dalla visualizzazione pubblica. Premi Salva nella sua riga e controlla il risultato.</li>
          <li>Per aggiungere un ruolo, scrivi il nome nella sezione Ruoli personalizzabili e premi Aggiungi ruolo. Puoi aggiornare l’etichetta di un ruolo esistente con il pulsante Salva accanto al ruolo.</li>
        </Steps>
        <p>I ruoli Referente Mercatino Libri e Referente DSA e BES sono usati anche nelle rispettive pagine. Controlla la pagina interessata quando assegni uno di questi ruoli.</p>
        <Note>Il pulsante Salva della persona e quello del ruolo agiscono sulla rispettiva riga. Elimina rimuove il record selezionato. Se vuoi soltanto nascondere una persona, disattiva Visibile sul sito e salva.</Note>
      </Section>

      <Section id="documents" title="Caricare verbali e altri file">
        <h3 className="text-lg font-semibold text-paper">Verbali delle assemblee</h3>
        <p>Apri <PanelLink href="/admin/media">Verbali</PanelLink>. Inserisci un titolo riconoscibile, una descrizione facoltativa e scegli il PDF. Premi Aggiungi verbale. Il documento sarà elencato nella pagina pubblica Verbali.</p>
        <h3 className="text-lg font-semibold text-paper">Documenti da richiamare nei testi</h3>
        <Steps>
          <li>Apri <PanelLink href="/admin/files">File</PanelLink> e inserisci il titolo visibile, la descrizione e il documento.</li>
          <li>Assegna un nome variabile, per esempio <code>statuto2026</code>. Deve iniziare con una lettera e contenere solo lettere, numeri o underscore.</li>
          <li>Premi Aggiungi file. Nell’elenco trovi i segnaposto associati al documento.</li>
          <li>Per inserire un link in una pagina o notizia, usa il segnaposto dell’indirizzo insieme a un testo riconoscibile.</li>
        </Steps>
        <Example>{`<p><a href="{file_statuto2026.link}">{file_statuto2026.nome}</a></p>`}</Example>
        <p><code>{"{file_statuto2026.link}"}</code> inserisce l’indirizzo del file, <code>{"{file_statuto2026.nome}"}</code> il titolo e <code>{"{file_statuto2026.desc}"}</code> la descrizione. Sostituisci statuto2026 con il nome variabile effettivo.</p>
        <Note>Prima di eliminare un file, controlla se è richiamato in pagine o notizie. Dopo l’eliminazione, i collegamenti che lo usavano potrebbero non funzionare più.</Note>
      </Section>

      <Section id="settings" title="Impostazioni e segnaposto">
        <p>Le impostazioni raccolgono valori riutilizzati nel sito, come l’email del Comitato, i testi della homepage e i collegamenti alla scuola. Una chiave è il nome del valore, per esempio <code>cgv_email</code>. Il valore è il testo o l’indirizzo associato.</p>
        <Steps>
          <li>Apri <PanelLink href="/admin/settings">Impostazioni</PanelLink> e cerca la chiave da aggiornare.</li>
          <li>Modifica il valore e premi il pulsante di salvataggio della voce. Usa Dove vengono usate per vedere le parti del sito che la richiamano.</li>
          <li>Apri la pagina interessata e verifica il risultato. Una modifica a un valore condiviso può comparire in più punti.</li>
        </Steps>
        <p>Nei testi puoi inserire un segnaposto tra parentesi graffe. Per esempio, <code>{"{cgv_email}"}</code> viene sostituito con l’email configurata. Il nome deve corrispondere alla chiave dell’impostazione.</p>
        <Example>{`<p>Per informazioni scrivi a {cgv_email}.</p>
<p><a href="mailto:{cgv_email}">Scrivi al Comitato</a></p>`}</Example>
        <p>Tra le impostazioni più comuni trovi <code>home_hero_title</code> per il titolo iniziale della homepage, <code>home_news_title</code> per il titolo della sezione notizie e <code>mercatino_stato</code> per indicare se il Mercatino è aperto o chiuso. Per il menu usa la pagina Navbar.</p>
        <Note>Se un segnaposto rimane visibile tra parentesi graffe, controlla che il nome sia scritto esattamente come la chiave e che il valore sia presente.</Note>
      </Section>

      <Section id="account" title="Account del pannello">
        <p>Per aggiornare la password del tuo account, apri La mia password. Al primo accesso il pannello richiede questo passaggio prima di mostrare le altre sezioni.</p>
        <p>La pagina Amministratori è disponibile al superamministratore e permette di gestire gli account del pannello. Per vedere le operazioni registrate, apri <PanelLink href="/admin/logs">Log attività</PanelLink>.</p>
      </Section>

      <Section id="problemi" title="Se una modifica non appare sul sito">
        <Steps>
          <li>Riapri la scheda nel pannello e verifica che il testo aggiornato sia stato salvato. Controlla eventuali messaggi di errore.</li>
          <li>Per pagine e notizie, verifica lo stato Pubblicato. Per le persone, controlla Visibile sul sito e il ruolo assegnato.</li>
          <li>Apri l’indirizzo pubblico corretto e aggiorna la pagina del browser. Se hai cambiato lo slug, usa il nuovo indirizzo.</li>
          <li>Se i dati sono salvati ma il sito mostra ancora la versione precedente, apri la <PanelLink href="/admin/dashboard">Dashboard</PanelLink> e usa Ricostruisci cache pubblica. Attendi il messaggio di esito e riapri la pagina.</li>
          <li>Se il problema continua, annota la pagina, l’ora, l’azione eseguita e il messaggio mostrato. Consulta Log attività e comunica questi dati a chi gestisce il sito.</li>
        </Steps>
        <p>Se un link non si apre, verifica l’indirizzo nell’editor. Se vedi solo testo dove ti aspetti un titolo o un link, controlla la formattazione del blocco e confronta l’anteprima con la pagina pubblica.</p>
      </Section>
    </article>
    <a href="#docs-top" className={linkStyle}>Torna all’inizio della guida</a>
  </div>;
}
