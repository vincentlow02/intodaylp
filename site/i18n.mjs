import { readFile } from "node:fs/promises";

export const locales = [
  { id: "en", lang: "en", name: "English" },
  { id: "zh", lang: "zh-Hans", name: "中文" },
  { id: "ja", lang: "ja", name: "日本語" },
  { id: "th", lang: "th", name: "ไทย" },
  { id: "ms", lang: "ms", name: "Bahasa Melayu" }
];

const translations = new Map(await Promise.all(locales.slice(1).map(async ({ id }) => [
  id, JSON.parse(await readFile(new URL(`./locales/${id}.json`, import.meta.url), "utf8"))
])));

const sharedText = new Set(["IntoDay", "↗", "MCP", "Model Context Protocol", "ChatGPT", "FAQ", "contact.intoday@gmail.com"]);
const entities = { "&amp;": "&", "&lt;": "<", "&gt;": ">", "&quot;": '"', "&#39;": "'" };
const decode = value => value.replace(/&(?:amp|lt|gt|quot|#39);/g, entity => entities[entity]);

export function translate(message, { id }) {
  if (id === "en" || sharedText.has(message)) return message;
  const translation = translations.get(id)?.[message];
  if (!translation) throw new Error(`Missing ${id} translation for: ${message}`);
  return translation;
}

export function toLocale(href, { id }) {
  return id !== "en" && /^\/(?!\/|assets\/)/.test(href) ? `/${id}${href}` : href;
}

export function localizeBody(html, locale, escapeHtml) {
  if (locale.id === "en") return html;
  // These fragments are trusted build templates with quoted attributes and escaped text.
  return html.replace(/<!--[\s\S]*?-->|<[^>]+>|[^<]+/g, part => {
    if (part.startsWith("<!--")) return part;
    if (part.startsWith("<")) {
      return part.replace(/\b(href|alt|title|aria-label)="([^"]*)"/g, (attribute, name, value) => {
        if (!value) return attribute;
        const decoded = decode(value);
        const localized = name === "href" ? toLocale(decoded, locale) : translate(decoded, locale);
        return `${name}="${escapeHtml(localized)}"`;
      });
    }
    const message = part.trim();
    return message ? part.replace(message, () => escapeHtml(translate(decode(message), locale))) : part;
  });
}
