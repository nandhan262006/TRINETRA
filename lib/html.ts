const ALLOWED_TAGS = new Set([
  "p",
  "br",
  "h2",
  "h3",
  "strong",
  "b",
  "em",
  "i",
  "u",
  "blockquote",
  "ul",
  "ol",
  "li",
  "a",
  "img",
  "div",
  "span",
]);

const DROP_CONTENT_TAGS = new Set([
  "script",
  "style",
  "iframe",
  "object",
  "embed",
  "form",
  "input",
  "button",
  "textarea",
  "select",
  "meta",
  "link",
  "base",
]);

const GLOBAL_ATTRS = new Set(["class"]);
const TAG_ATTRS: Record<string, Set<string>> = {
  a: new Set(["href", "title", "target", "rel", "class"]),
  img: new Set(["src", "alt", "title", "width", "height", "loading", "class"]),
  p: new Set(["class"]),
  div: new Set(["class"]),
  span: new Set(["class"]),
  h2: new Set(["class"]),
  h3: new Set(["class"]),
  blockquote: new Set(["class"]),
  ul: new Set(["class"]),
  ol: new Set(["class"]),
  li: new Set(["class"]),
};

function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function escapeAttr(text: string): string {
  return escapeHtml(text).replaceAll("`", "&#96;");
}

function isSafeUrl(value: string, kind: "href" | "src"): boolean {
  const raw = value.trim();
  if (!raw) return false;
  if (raw.startsWith("#") || raw.startsWith("/") || raw.startsWith("./") || raw.startsWith("../")) {
    return !raw.toLowerCase().startsWith("//");
  }
  try {
    const url = new URL(raw);
    const protocol = url.protocol.toLowerCase();
    if (protocol === "http:" || protocol === "https:" || protocol === "mailto:" || protocol === "tel:") return true;
    if (kind === "src" && protocol === "data:") return /^data:image\/(png|jpeg|jpg|gif|webp|avif);/i.test(raw);
    return false;
  } catch {
    return false;
  }
}

function sanitizeAttributes(tag: string, attrs: string): string {
  const allowed = TAG_ATTRS[tag] ?? new Set<string>();
  const out: string[] = [];
  const attrRe = /([a-zA-Z_:][\w:.-]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
  let match: RegExpExecArray | null;
  let hasTargetBlank = false;
  const seen = new Set<string>();

  while ((match = attrRe.exec(attrs))) {
    const name = match[1].toLowerCase();
    if (seen.has(name)) continue;
    seen.add(name);
    const value = (match[2] ?? match[3] ?? match[4] ?? "").trim();
    if (name.startsWith("on") || name === "style" || name === "srcset") continue;
    if (!GLOBAL_ATTRS.has(name) && !allowed.has(name)) continue;

    if (tag === "a" && name === "href") {
      if (!isSafeUrl(value, "href")) continue;
      out.push(`href="${escapeAttr(value)}"`);
      continue;
    }
    if (tag === "img" && name === "src") {
      if (!isSafeUrl(value, "src")) continue;
      out.push(`src="${escapeAttr(value)}"`);
      continue;
    }
    if ((name === "width" || name === "height") && !/^\d{1,4}$/.test(value)) continue;
    if (name === "loading" && !["lazy", "eager"].includes(value.toLowerCase())) continue;
    if (name === "target") {
      if (value === "_blank") {
        hasTargetBlank = true;
        out.push('target="_blank"');
      }
      continue;
    }
    if (name === "rel") continue;
    if (name === "class") {
      const safeClass = value.replace(/[^a-zA-Z0-9 _-]/g, "").trim();
      if (safeClass) out.push(`class="${escapeAttr(safeClass)}"`);
      continue;
    }
    out.push(`${name}="${escapeAttr(value)}"`);
  }

  if (tag === "a" && hasTargetBlank) out.push('rel="noopener noreferrer nofollow ugc"');
  if (tag === "img") {
    if (!out.some((a) => a.startsWith('loading="'))) out.push('loading="lazy"');
    if (!out.some((a) => a.startsWith('alt="'))) out.push('alt=""');
  }
  return out.length ? ` ${out.join(" ")}` : "";
}

export function sanitizeRichHtml(html: string): string {
  if (!html) return "";

  let out = "";
  let i = 0;
  while (i < html.length) {
    const lt = html.indexOf("<", i);
    if (lt === -1) {
      out += escapeHtml(html.slice(i));
      break;
    }
    out += escapeHtml(html.slice(i, lt));

    const gt = html.indexOf(">", lt + 1);
    if (gt === -1) {
      out += escapeHtml(html.slice(lt));
      break;
    }

    const rawTag = html.slice(lt + 1, gt).trim();
    if (!rawTag) {
      i = gt + 1;
      continue;
    }

    if (rawTag.startsWith("!--")) {
      const end = html.indexOf("-->", gt + 1);
      i = end === -1 ? html.length : end + 3;
      continue;
    }

    const closing = rawTag.startsWith("/");
    const selfClosing = rawTag.endsWith("/") || rawTag.startsWith("!");
    const tagMatch = rawTag.match(/^\/?\s*([a-zA-Z0-9:-]+)/);
    const tag = tagMatch?.[1].toLowerCase() ?? "";

    if (!tag || tag.startsWith("!")) {
      i = gt + 1;
      continue;
    }

    if (DROP_CONTENT_TAGS.has(tag)) {
      if (closing) {
        i = gt + 1;
        continue;
      }
      const closeRe = new RegExp(`<\\s*/\\s*${tag}\\b[^>]*>`, "i");
      const rest = html.slice(gt + 1);
      const closeMatch = closeRe.exec(rest);
      i = closeMatch ? gt + 1 + closeMatch.index + closeMatch[0].length : html.length;
      continue;
    }

    if (!ALLOWED_TAGS.has(tag)) {
      i = gt + 1;
      continue;
    }

    if (closing) {
      out += `</${tag}>`;
      i = gt + 1;
      continue;
    }

    const attrsRaw = rawTag.replace(/^([a-zA-Z0-9:-]+)/, "").replace(/\/$/, "");
    out += `<${tag}${sanitizeAttributes(tag, attrsRaw)}${selfClosing && (tag === "img" || tag === "br") ? " /" : ""}>`;
    i = gt + 1;
  }

  return out.replace(/<p>\s*(?:<br\s*\/?>\s*)*<\/p>/gi, "").trim();
}

export function legacyBlocksToHtml(blocks: string[]): string {
  return blocks
    .map((block) => {
      if (block.startsWith("## ")) return `<h2>${escapeHtml(block.slice(3).trim())}</h2>`;
      return `<p>${escapeHtml(block)}</p>`;
    })
    .join("");
}

export function normalizePostContent(raw: string): string {
  const source = raw?.trim() ?? "";
  if (!source) return "<p></p>";
  try {
    const parsed = JSON.parse(source);
    if (Array.isArray(parsed)) {
      const html = legacyBlocksToHtml(parsed.map(String));
      return sanitizeRichHtml(html) || "<p></p>";
    }
  } catch {
    // not JSON
  }
  return sanitizeRichHtml(source) || "<p></p>";
}

export function hasVisibleRichText(html: string): boolean {
  return html
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;|&#160;/g, " ")
    .replace(/\s+/g, " ")
    .trim().length > 0;
}
