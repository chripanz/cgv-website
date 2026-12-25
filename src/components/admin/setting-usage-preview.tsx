"use client";

import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, CloseIcon } from "@/components/public/icons";

export type SettingPreviewUse = { href: string; label: string };

export function SettingUsagePreview({ settingKey, value, uses }: { settingKey: string; value: string; uses: SettingPreviewUse[] }) {
  const [open, setOpen] = useState(false);
  const [pageIndex, setPageIndex] = useState(0);
  const [matchIndex, setMatchIndex] = useState(0);
  const [matchCount, setMatchCount] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const iframe = useRef<HTMLIFrameElement>(null);
  const matches = useRef<HTMLElement[]>([]);
  const currentUse = uses[pageIndex];

  function collectHighlights() {
    const doc = iframe.current?.contentDocument;
    const needle = value.trim();
    if (!doc || !needle) { matches.current = []; setMatchCount(0); setMatchIndex(0); setLoaded(true); return; }
    const found: HTMLElement[] = [];
    const walker = doc.createTreeWalker(doc.body, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        const parent = node.parentElement;
        if (!parent || !node.textContent?.trim() || parent.closest("script,style,noscript,textarea,code")) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      },
    });
    const textNodes: Text[] = [];
    while (walker.nextNode()) textNodes.push(walker.currentNode as Text);
    const lowerNeedle = needle.toLocaleLowerCase();
    for (const textNode of textNodes) {
      const original = textNode.data;
      const lower = original.toLocaleLowerCase();
      let start = 0;
      const ranges: Array<{ from: number; to: number }> = [];
      while (true) {
        const from = lower.indexOf(lowerNeedle, start);
        if (from < 0) break;
        ranges.push({ from, to: from + needle.length });
        start = from + needle.length;
      }
      for (const rangeInfo of ranges.reverse()) {
        const range = doc.createRange();
        range.setStart(textNode, rangeInfo.from);
        range.setEnd(textNode, rangeInfo.to);
        const mark = doc.createElement("mark");
        mark.setAttribute("data-setting-highlight", "true");
        mark.style.cssText = "background:#eaff00;color:#14202b;padding:0 .12em;box-shadow:0 0 0 2px #eaff00;border-radius:2px";
        try { range.surroundContents(mark); found.push(mark); } catch { /* salta solo nodi non evidenziabili */ }
      }
    }
    if (found.length === 0 && /^(https?:\/\/|mailto:|\/)/i.test(needle)) {
      for (const link of Array.from(doc.querySelectorAll<HTMLAnchorElement>("a[href]"))) {
        if (link.href === needle || link.getAttribute("href") === needle) {
          link.style.cssText += ";background:#eaff00;color:#14202b;box-shadow:0 0 0 3px #eaff00";
          found.push(link);
        }
      }
    }
    found.sort((a, b) => a === b ? 0 : a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1);
    matches.current = found;
    setMatchCount(found.length);
    setMatchIndex(0);
    setLoaded(true);
    found[0]?.scrollIntoView({ block: "center", behavior: "smooth" });
  }

  function navigate(direction: -1 | 1) {
    if (!uses.length) return;
    if (direction === 1 && matchIndex + 1 < matchCount) {
      const next = matchIndex + 1; setMatchIndex(next); matches.current[next]?.scrollIntoView({ block: "center", behavior: "smooth" }); return;
    }
    if (direction === -1 && matchIndex > 0) {
      const previous = matchIndex - 1; setMatchIndex(previous); matches.current[previous]?.scrollIntoView({ block: "center", behavior: "smooth" }); return;
    }
    if (uses.length === 1 && matchCount > 0) {
      const wrapped = direction === 1 ? 0 : matchCount - 1;
      setMatchIndex(wrapped); matches.current[wrapped]?.scrollIntoView({ block: "center", behavior: "smooth" }); return;
    }
    const nextPage = (pageIndex + direction + uses.length) % uses.length;
    setLoaded(false); setPageIndex(nextPage); setMatchIndex(0); setMatchCount(0);
  }

  if (!uses.length) return <span className="text-xs text-fog">Nessuna anteprima disponibile</span>;

  return <>
    <button type="button" className="btn btn-ghost px-3 py-1.5 text-xs" onClick={() => { setOpen(true); setPageIndex(0); setLoaded(false); }}>Apri anteprima</button>
    {open && <div className="fixed inset-0 z-[120] flex items-center justify-center bg-night/80 p-2 backdrop-blur-sm sm:p-5" role="dialog" aria-modal="true" aria-label={`Anteprima utilizzo ${settingKey}`} onMouseDown={(event) => { if (event.target === event.currentTarget) setOpen(false); }}>
      <section className="flex h-[min(94vh,960px)] w-full max-w-6xl flex-col overflow-hidden border border-line bg-night shadow-2xl">
        <header className="flex shrink-0 items-center justify-between gap-4 border-b border-line bg-surface px-4 py-3 sm:px-6"><div className="min-w-0"><p className="text-sm font-semibold text-paper">Dove viene usata: <code className="text-accent">{settingKey}</code></p><p className="truncate text-xs text-fog">{currentUse?.label ?? "Pagina pubblica"}</p></div><button type="button" className="btn btn-ghost px-3 py-2" onClick={() => setOpen(false)} aria-label="Chiudi anteprima"><CloseIcon className="h-4 w-4" /></button></header>
        <div className="relative min-h-0 flex-1 bg-paper"><iframe key={currentUse?.href} ref={iframe} title={`Anteprima ${currentUse?.label ?? "pagina"}`} src={currentUse?.href} onLoad={collectHighlights} className="h-full w-full border-0" />{loaded && matchCount === 0 && <p className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 border border-line bg-night px-4 py-3 text-center text-sm text-paper shadow-lg">Il valore non è visibile in questa pagina.</p>}</div>
        <footer className="flex shrink-0 items-center justify-between gap-3 border-t border-line bg-surface px-4 py-3 sm:px-6"><span className="text-xs text-fog">{loaded && matchCount ? `Occorrenza ${matchIndex + 1} di ${matchCount} · Pagina ${pageIndex + 1} di ${uses.length}` : `Pagina ${pageIndex + 1} di ${uses.length}`}</span><div className="flex gap-2"><button type="button" className="btn btn-ghost px-3 py-2" onClick={() => navigate(-1)} aria-label="Precedente"><ArrowLeft className="h-4 w-4" /></button><button type="button" className="btn btn-marker px-3 py-2" onClick={() => navigate(1)} aria-label="Successiva"><ArrowRight className="h-4 w-4" /></button></div></footer>
      </section>
    </div>}
  </>;
}
