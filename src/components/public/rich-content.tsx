import { createElement, type ReactNode } from "react";
import { HTMLElement, TextNode, parse, type Node } from "node-html-parser";

const tags = new Set(["a", "blockquote", "br", "caption", "div", "em", "figcaption", "figure", "h1", "h2", "h3", "h4", "hr", "i", "img", "li", "ol", "p", "section", "strong", "b", "table", "tbody", "td", "th", "thead", "tr", "u", "ul"]);
const omitted = new Set(["script", "style", "iframe", "object", "embed", "form", "input", "button", "template", "noscript", "svg", "math"]);

function renderNode(node: Node, key: string): ReactNode {
  if (node instanceof TextNode) return node.text;
  if (!(node instanceof HTMLElement)) return null;
  const tag = node.tagName.toLowerCase();
  if (omitted.has(tag)) return null;
  const children = node.childNodes.map((child, index) => renderNode(child, `${key}-${index}`));
  if (!tags.has(tag)) return children;
  const attrs = node.attributes;
  const props: Record<string, string | number> = { key };
  if (attrs.title) props.title = attrs.title;
  if (tag === "a") {
    const href = attrs.href?.trim();
    if (!href || !/^(https?:\/\/|mailto:|\/(?!\/)|#)/i.test(href)) return children;
    props.href = href;
    if (attrs.class === "news-button") props.className = "news-button";
    if (attrs.target === "_blank") {
      props.target = "_blank";
      props.rel = "noopener noreferrer";
    }
  }
  if (tag === "img") {
    const src = attrs.src?.trim();
    if (!src || !/^(https?:\/\/|\/(?!\/))/i.test(src)) return null;
    props.src = src;
    props.alt = attrs.alt ?? "";
  }
  if (tag === "td" || tag === "th") {
    for (const [attribute, prop] of [["colspan", "colSpan"], ["rowspan", "rowSpan"]]) {
      const value = Number(attrs[attribute]);
      if (Number.isInteger(value) && value >= 1 && value <= 100) props[prop] = value;
    }
  }
  if (["br", "hr", "img"].includes(tag)) return createElement(tag, props);
  return createElement(tag, props, ...children);
}

export function RichContent({ html, className = "" }: { html: string; className?: string }) {
  const root = parse(html, { comment: false });
  return <div className={`rich-content ${className}`}>{root.childNodes.map((node, index) => renderNode(node, `rich-${index}`))}</div>;
}
