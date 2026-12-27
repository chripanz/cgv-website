"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

type EditorBlock = { id: string; html: string };

const ALLOWED_TAGS = new Set(["a", "blockquote", "br", "caption", "div", "em", "figcaption", "figure", "h1", "h2", "h3", "h4", "hr", "i", "img", "li", "ol", "p", "section", "strong", "b", "table", "tbody", "td", "th", "thead", "tr", "u", "ul"]);

function safeHref(value: string) {
  return /^(https?:\/\/|mailto:|\/(?!\/)|#)/i.test(value.trim());
}

function sanitizeHtml(html: string): string {
  if (typeof DOMParser === "undefined") return "";
  const parsed = new DOMParser().parseFromString(html, "text/html");
  // Remove inert/template containers before walking the allowlist. Their
  // contents are not returned by body.querySelectorAll and could otherwise be
  // unwrapped into active markup after the sanitizer pass.
  parsed.querySelectorAll("script,style,iframe,object,embed,form,input,button,template,noscript,svg,math").forEach((element) => element.remove());
  Array.from(parsed.body.querySelectorAll("*"))
    .reverse()
    .forEach((element) => {
      const tag = element.tagName.toLowerCase();
      if (!ALLOWED_TAGS.has(tag)) { element.replaceWith(...Array.from(element.childNodes)); return; }
      Array.from(element.attributes).forEach((attribute) => {
        const name = attribute.name.toLowerCase();
        const allowed = name === "href" && tag === "a" || name === "src" && tag === "img" || name === "alt" && tag === "img" || name === "title" || name === "target" && tag === "a" || name === "rel" && tag === "a" || name === "class" && tag === "a" || ["colspan", "rowspan"].includes(name) && ["td", "th"].includes(tag);
        if (!allowed) element.removeAttribute(attribute.name);
        if (name === "href" && !safeHref(attribute.value)) element.removeAttribute(attribute.name);
        if (name === "src" && !/^(https?:\/\/|\/(?!\/))/i.test(attribute.value.trim())) element.removeAttribute(attribute.name);
        if (name === "class" && attribute.value !== "news-button") element.removeAttribute(attribute.name);
      });
    });
  return parsed.body.innerHTML;
}

function parseHtml(html: string): EditorBlock[] {
  if (typeof DOMParser === "undefined") return [{ id: crypto.randomUUID(), html: "<p><br></p>" }];
  const parsed = new DOMParser().parseFromString(html, "text/html");
  const blocks = Array.from(parsed.body.childNodes).flatMap((node): EditorBlock[] => {
    if (node.nodeType === Node.TEXT_NODE) {
      const text = node.textContent?.trim();
      return text ? [{ id: crypto.randomUUID(), html: `<p>${text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")}</p>` }] : [];
    }
    if (node instanceof HTMLElement || node instanceof SVGElement) return [{ id: crypto.randomUUID(), html: (node as Element).outerHTML }];
    return [];
  });
  return blocks.length ? blocks : [{ id: crypto.randomUUID(), html: "<p><br></p>" }];
}

function blockLabel(html: string): string {
  const tag = html.match(/^\s*<([a-z0-9]+)/i)?.[1]?.toLowerCase();
  if (tag === "h1" || tag === "h2") return "Titolo";
  if (tag === "h3" || tag === "h4") return "Sottotitolo";
  if (tag === "ul") return "Elenco puntato";
  if (tag === "ol") return "Elenco numerato";
  if (tag === "blockquote") return "Citazione";
  if (tag === "figure" || tag === "img") return "Immagine";
  if (tag === "hr") return "Separatore";
  if (tag === "div" || tag === "section") return "Sezione";
  return "Paragrafo";
}

export function NewsBlockEditor({ initialValue, onChange, label = "Contenuto" }: { initialValue: string; onChange: (html: string) => void; label?: string }) {
  const [blocks, setBlocks] = useState<EditorBlock[]>([]);
  const [activeId, setActiveId] = useState("");
  const [sourceOpen, setSourceOpen] = useState(false);
  const [source, setSource] = useState(initialValue);
  const [draggingId, setDraggingId] = useState("");
  const [addMenuOpen, setAddMenuOpen] = useState(false);
  const editorRefs = useRef(new Map<string, HTMLDivElement>());
  const initialized = useRef(false);
  const addMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;
    const safe = sanitizeHtml(initialValue);
    setBlocks(parseHtml(safe));
    setSource(safe);
  }, [initialValue]);

  useEffect(() => {
    if (!addMenuOpen) return;
    const outside = (event: PointerEvent) => { if (!addMenuRef.current?.contains(event.target as Node)) setAddMenuOpen(false); };
    const escape = (event: KeyboardEvent) => { if (event.key === "Escape") setAddMenuOpen(false); };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => { document.removeEventListener("pointerdown", outside); document.removeEventListener("keydown", escape); };
  }, [addMenuOpen]);

  function commit(next: EditorBlock[]) {
    setBlocks(next);
    const safeBlocks = next.map((block) => ({ ...block, html: sanitizeHtml(block.html) }));
    setBlocks(safeBlocks);
    const html = safeBlocks.map((block) => block.html.trim()).filter(Boolean).join("\n");
    setSource(html);
    onChange(html);
  }

  function syncBlock(id: string) {
    const element = editorRefs.current.get(id);
    if (!element) return;
    commit(blocks.map((block) => block.id === id ? { ...block, html: element.innerHTML } : block));
  }

  function addBlock(kind: "paragraph" | "heading" | "bullets" | "numbers" | "quote" | "divider") {
    const html = kind === "heading" ? "<h2>Nuovo titolo</h2>" : kind === "bullets" ? "<ul><li>Nuova voce</li></ul>" : kind === "numbers" ? "<ol><li>Nuova voce</li></ol>" : kind === "quote" ? "<blockquote><p>Scrivi una citazione</p></blockquote>" : kind === "divider" ? "<hr>" : "<p><br></p>";
    const block = { id: crypto.randomUUID(), html };
    commit([...blocks, block]);
    setAddMenuOpen(false);
    if (kind !== "divider") requestAnimationFrame(() => { editorRefs.current.get(block.id)?.focus({ preventScroll: true }); setActiveId(block.id); });
  }

  function runCommand(command: string, value?: string) {
    const element = editorRefs.current.get(activeId);
    if (!element) return;
    element.focus();
    document.execCommand(command, false, value);
    syncBlock(activeId);
  }

  function insertLink(button = false) {
    const url = window.prompt("Indirizzo del collegamento", "https://");
    if (!url) return;
    if (!/^(https?:\/\/|mailto:|\/(?!\/))/i.test(url.trim())) { window.alert("Usa un indirizzo https, email o un percorso del sito che inizi con /."); return; }
    if (button) {
      runCommand("insertHTML", `<a class="news-button" href="${url.replace(/[\"<>]/g, "")}">Testo del pulsante</a>`);
    } else runCommand("createLink", url);
  }

  function insertImage() {
    const url = window.prompt("Indirizzo immagine (https://… oppure /api/media/…)");
    if (!url) return;
    if (!/^(https?:\/\/|\/(?!\/))/i.test(url.trim())) { window.alert("Inserisci un indirizzo https o un percorso del sito che inizi con /."); return; }
    const alt = window.prompt("Descrizione breve dell’immagine", "") ?? "";
    const safe = (value: string) => value.replace(/&/g, "&amp;").replace(/\"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    runCommand("insertHTML", `<figure><img src="${safe(url.trim())}" alt="${safe(alt)}"></figure>`);
  }

  function editSource(value: string) {
    const safe = sanitizeHtml(value);
    setSource(safe);
    const next = parseHtml(safe);
    setBlocks(next);
    onChange(safe);
  }

  function dropBlock(targetId: string, event: React.DragEvent<HTMLDivElement>) {
    event.preventDefault();
    const from = blocks.findIndex((block) => block.id === draggingId);
    const to = blocks.findIndex((block) => block.id === targetId);
    if (from < 0 || to < 0 || from === to) return;
    const next = [...blocks];
    const [item] = next.splice(from, 1);
    const target = editorRefs.current.get(targetId);
    const after = target ? event.clientY > target.getBoundingClientRect().top + target.getBoundingClientRect().height / 2 : false;
    const targetAfterRemoval = next.findIndex((block) => block.id === targetId);
    next.splice(Math.max(0, targetAfterRemoval + (after ? 1 : 0)), 0, item);
    commit(next);
    setDraggingId("");
  }

  function moveBlock(id: string, direction: -1 | 1) {
    const from = blocks.findIndex((block) => block.id === id);
    const to = from + direction;
    if (from < 0 || to < 0 || to >= blocks.length) return;
    const next = [...blocks];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    commit(next);
  }

  const tool = (text: string, command: string, value?: string) => <button key={`${command}-${value ?? ""}`} type="button" title={text} aria-label={text} onMouseDown={(event) => event.preventDefault()} onClick={() => runCommand(command, value)} className="document-tool">{text}</button>;

  return <section aria-label={label} className="document-editor">
    <header className="document-editor-head">
      <div><p className="text-sm font-semibold text-paper">{label}</p><p className="mt-0.5 text-xs text-fog">Scrivi e formatta direttamente qui. Seleziona un testo per applicare lo stile.</p></div>
      <Link href="/admin/docs#html-editor" className="document-help-link">Guida HTML</Link>
    </header>
    <div className="document-toolbar" role="toolbar" aria-label="Formattazione del testo">
      {tool("Paragrafo", "formatBlock", "P")}{tool("Titolo", "formatBlock", "H2")}{tool("Sottotitolo", "formatBlock", "H3")}
      <span className="document-toolbar-separator" />
      {tool("Grassetto", "bold")} {tool("Corsivo", "italic")} {tool("Sottolineato", "underline")}
      <span className="document-toolbar-separator" />
      {tool("Elenco puntato", "insertUnorderedList")} {tool("Elenco numerato", "insertOrderedList")} {tool("Citazione", "formatBlock", "BLOCKQUOTE")}
      <button type="button" onMouseDown={(event) => event.preventDefault()} onClick={() => insertLink(false)} className="document-tool">Link</button>
      <button type="button" onMouseDown={(event) => event.preventDefault()} onClick={() => insertLink(true)} className="document-tool">Pulsante</button>
      <button type="button" onMouseDown={(event) => event.preventDefault()} onClick={insertImage} className="document-tool">Immagine</button>
      <button type="button" onClick={() => runCommand("insertHorizontalRule")} className="document-tool">Separatore</button>
      <span className="document-toolbar-spacer" />
      <button type="button" aria-pressed={sourceOpen} onClick={() => setSourceOpen((open) => !open)} className={`document-tool ${sourceOpen ? "is-active" : ""}`}>HTML</button>
    </div>

    {sourceOpen ? <textarea aria-label="Codice HTML del contenuto" spellCheck={false} value={source} onChange={(event) => editSource(event.target.value)} className="document-source" placeholder="<p>Scrivi il contenuto in HTML…</p>" /> : <div className="document-paper">
      {blocks.map((block, index) => <div key={block.id} className={`document-row ${draggingId === block.id ? "is-dragging" : ""}`} onDragOver={(event) => event.preventDefault()} onDrop={(event) => dropBlock(block.id, event)}>
        <button type="button" draggable aria-label={`Sposta blocco: ${blockLabel(block.html)}`} title="Trascina per riordinare" onDragStart={(event) => { event.dataTransfer.effectAllowed = "move"; event.dataTransfer.setData("text/plain", block.id); setDraggingId(block.id); }} onDragEnd={() => setDraggingId("")} className="document-drag-handle select-none">
          <span /><span /><span />
        </button>
        <div ref={(element) => { if (element) { editorRefs.current.set(block.id, element); if (element.dataset.initialized !== "true") { element.innerHTML = block.html; element.dataset.initialized = "true"; } } else editorRefs.current.delete(block.id); }} contentEditable suppressContentEditableWarning spellCheck onFocus={() => setActiveId(block.id)} onInput={() => syncBlock(block.id)} onKeyUp={() => setActiveId(block.id)} onMouseUp={() => setActiveId(block.id)} className={`document-editable rich-content ${activeId === block.id ? "is-focused" : ""}`} />
        <div className="document-actions">
          <button type="button" aria-label="Sposta blocco in alto" title="Sposta in alto" disabled={index === 0} onClick={() => moveBlock(block.id, -1)} className="document-action">↑</button>
          <button type="button" aria-label="Sposta blocco in basso" title="Sposta in basso" disabled={index === blocks.length - 1} onClick={() => moveBlock(block.id, 1)} className="document-action">↓</button>
          <button type="button" aria-label="Rimuovi blocco" title="Rimuovi blocco" onClick={() => commit(blocks.filter((item) => item.id !== block.id))} className="document-remove">×</button>
        </div>
      </div>)}
      <div className="document-add-row" ref={addMenuRef}>
        <button type="button" aria-expanded={addMenuOpen} onClick={() => setAddMenuOpen((open) => !open)} className="document-add-button"><span aria-hidden="true">＋</span> Aggiungi blocco</button>
        {addMenuOpen && <div className="document-add-menu">{(["paragraph", "heading", "bullets", "numbers", "quote", "divider"] as const).map((kind) => <button key={kind} type="button" onClick={() => addBlock(kind)}>{({ paragraph: "Paragrafo", heading: "Titolo", bullets: "Elenco puntato", numbers: "Elenco numerato", quote: "Citazione", divider: "Separatore" })[kind]}</button>)}</div>}
      </div>
    </div>}
    <footer className="document-editor-foot"><span>Puoi trascinare ☷ per spostare interi blocchi. I comandi di formattazione supportano testo annidato, elenchi e collegamenti.</span><span>{blocks.length} blocchi</span></footer>
  </section>;
}
