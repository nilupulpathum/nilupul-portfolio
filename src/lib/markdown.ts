/**
 * Minimal, safe Markdown subset renderer for journal entries.
 * Authored entries are the owner's own files, but everything is
 * HTML-escaped first regardless. Supported: ##/### headings,
 * paragraphs, - and 1. lists, ``` fenced code, > blockquotes,
 * --- rules, and inline `code`, **bold**, *italic*, [links](url)
 * with an http/https/mailto/relative protocol allowlist.
 */

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function inline(raw: string): string {
  const codeSpans: string[] = [];
  let text = escapeHtml(raw).replace(/`([^`]+)`/g, (_match, code: string) => {
    codeSpans.push(`<code>${code}</code>`);
    return `\u0000${codeSpans.length - 1}\u0000`;
  });

  text = text.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_match, label: string, url: string) => {
    const allowed =
      url.startsWith("https://") ||
      url.startsWith("http://") ||
      url.startsWith("mailto:") ||
      url.startsWith("/") ||
      url.startsWith("#");
    if (!allowed) return label;
    const external = url.startsWith("http://") || url.startsWith("https://");
    const attrs = external ? ` target="_blank" rel="noreferrer"` : "";
    return `<a href="${url}"${attrs}>${label}</a>`;
  });

  text = text
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/\*([^*]+)\*/g, "<em>$1</em>");

  return text.replace(/\u0000(\d+)\u0000/g, (_match, index: string) => codeSpans[Number(index)]);
}

const HEADING = /^(#{1,3})\s+(.+)$/;
const ORDERED = /^\d+\.\s+/;
const FENCE = /^```/;

function startsBlock(line: string): boolean {
  return HEADING.test(line) || line.startsWith("- ") || ORDERED.test(line) || line.startsWith("> ") || FENCE.test(line) || line.trim() === "---";
}

export function renderMarkdown(markdown: string): string {
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  const html: string[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) {
      i += 1;
      continue;
    }

    if (FENCE.test(line)) {
      const code: string[] = [];
      i += 1;
      while (i < lines.length && !FENCE.test(lines[i])) {
        code.push(lines[i]);
        i += 1;
      }
      i += 1; // closing fence (or EOF)
      html.push(`<pre><code>${escapeHtml(code.join("\n"))}</code></pre>`);
      continue;
    }

    const heading = line.match(HEADING);
    if (heading) {
      const level = heading[1].length === 3 ? 3 : 2;
      html.push(`<h${level}>${inline(heading[2].trim())}</h${level}>`);
      i += 1;
      continue;
    }

    if (line.trim() === "---") {
      html.push("<hr>");
      i += 1;
      continue;
    }

    if (line.startsWith("- ") || ORDERED.test(line)) {
      const ordered = ORDERED.test(line);
      const items: string[] = [];
      while (i < lines.length && (ordered ? ORDERED.test(lines[i]) : lines[i].startsWith("- "))) {
        items.push(lines[i].replace(ordered ? ORDERED : /^- /, "").trim());
        i += 1;
      }
      const tag = ordered ? "ol" : "ul";
      html.push(`<${tag}>${items.map((item) => `<li>${inline(item)}</li>`).join("")}</${tag}>`);
      continue;
    }

    if (line.startsWith("> ")) {
      const quoted: string[] = [];
      while (i < lines.length && lines[i].startsWith("> ")) {
        quoted.push(lines[i].slice(2).trim());
        i += 1;
      }
      html.push(`<blockquote><p>${inline(quoted.join(" "))}</p></blockquote>`);
      continue;
    }

    const paragraph: string[] = [line.trim()];
    i += 1;
    while (i < lines.length && lines[i].trim() && !startsBlock(lines[i])) {
      paragraph.push(lines[i].trim());
      i += 1;
    }
    html.push(`<p>${inline(paragraph.join(" "))}</p>`);
  }

  return html.join("\n");
}
