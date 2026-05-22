import DOMPurify from "dompurify";
import { marked, Renderer } from "marked";
import hljs from "highlight.js/lib/common";

const COPY_ICON = `<svg viewBox="0 0 24 24" width="15" height="15" fill="none">
  <rect x="9" y="9" width="11" height="11" rx="2" stroke="currentColor" stroke-width="1.8"/>
  <rect x="4" y="4" width="11" height="11" rx="2" stroke="currentColor" stroke-width="1.8"/>
</svg>`;

function escapeAttr(value) {
  const text = String(value ?? "");
  return text
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

const RENDERER = new Renderer();

RENDERER.code = function (token) {
  const rawText = typeof token === "object" ? String(token.text ?? "") : String(token ?? "");
  const rawLang = typeof token === "object" ? String(token.lang ?? "") : "";
  const safeLang = rawLang.split(/\s/)[0].replace(/[^a-z0-9_+.-]/gi, "");

  let highlighted, language;
  if (safeLang && hljs.getLanguage(safeLang)) {
    highlighted = hljs.highlight(rawText, { language: safeLang, ignoreIllegals: true }).value;
    language = safeLang;
  } else {
    const auto = hljs.highlightAuto(rawText);
    highlighted = auto.value;
    language = auto.language || "text";
  }

  const label = (language || "text").replace(/[^a-z0-9_+.-]/gi, "");
  const copyAttr = escapeAttr(rawText);
  return `<div class="aisw-codeblock" data-language="${label}">
  <div class="aisw-codebar"><span class="aisw-codelang">${label}</span>
    <button class="aisw-copy" type="button" aria-label="Copy code" data-copy-text="${copyAttr}">${COPY_ICON}</button>
  </div>
  <pre><code class="hljs language-${label}">${highlighted}</code></pre>
</div>`;
};

RENDERER.link = function (token) {
  const href = String(token?.href ?? "");
  const title = token?.title ? ` title="${token.title}"` : "";
  const content = this.parser ? this.parser.parseInline(token?.tokens ?? []) : (token?.text ?? "");
  return `<a href="${href}" target="_blank" rel="noopener noreferrer"${title}>${content}</a>`;
};

RENDERER.table = function (token) {
  const inline = (cell) =>
    this.parser ? this.parser.parseInline(cell.tokens ?? []) : (cell.text ?? "");
  const ths = (token.header ?? [])
    .map((c) => `<th${c.align ? ` style="text-align:${c.align}"` : ""}>${inline(c)}</th>`)
    .join("");
  const trs = (token.rows ?? [])
    .map((row) =>
      "<tr>" + row.map((c) =>
        `<td${c.align ? ` style="text-align:${c.align}"` : ""}>${inline(c)}</td>`
      ).join("") + "</tr>"
    ).join("");
  return `<div class="aisw-table-wrap"><table><thead><tr>${ths}</tr></thead><tbody>${trs}</tbody></table></div>`;
};

const MARKED_OPTS = { renderer: RENDERER, gfm: true, breaks: false, pedantic: false };

/**
 * Render markdown text to sanitized HTML
 */
export function renderMarkdown(text) {
  const raw = marked.parse(String(text ?? ""), MARKED_OPTS);
  return DOMPurify.sanitize(raw, { ADD_ATTR: ["data-language", "target", "rel", "style", "data-copy-text"] });
}

/**
 * Split streaming text into safe and unsafe portions
 * Used to prevent rendering incomplete markdown blocks during streaming
 */
export function splitStreamingText(text) {
  const lines = text.split("\n");
  const fenceCount = (text.match(/^```/gm) || []).length;
  if (fenceCount % 2 !== 0) {
    for (let i = lines.length - 1; i >= 0; i--) {
      if (lines[i].startsWith("```")) {
        return { safe: lines.slice(0, i).join("\n"), unsafe: lines.slice(i).join("\n") };
      }
    }
    return { safe: "", unsafe: text };
  }

  let tableStartLine = -1;
  for (let i = lines.length - 1; i >= 0; i--) {
    const trimmed = lines[i].trim();
    if (trimmed === "") break;
    if (trimmed.startsWith("|") || trimmed.match(/^[-:| ]+$/)) {
      tableStartLine = i;
    } else {
      break;
    }
  }
  if (tableStartLine > 0) {
    return {
      safe: lines.slice(0, tableStartLine).join("\n"),
      unsafe: lines.slice(tableStartLine).join("\n"),
    };
  }

  return { safe: text, unsafe: "" };
}
