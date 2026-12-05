import { cp, mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { ecosystem, integrationPreview, statusLine } from "../site/components.mjs";
import { integrationById } from "../site/integrations.mjs";
import { escapeHtml, pageLayout, workspaceUrl } from "../site/layout.mjs";
import { policyPage } from "../site/policies.mjs";
import { locales, localizeBody, toLocale } from "../site/i18n.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const output = join(root, "dist");

const pages = [
  { file: "home", path: "/", title: "IntoDay — Visual Research Workspace", description: "A visual workspace to collect, organize, and explore your research." },
  { file: "integrations", path: "/integrations/", title: "Integrations · IntoDay", description: "Connect your research with the tools you use. See the current integration preview and what access is being explored." },
  { file: "docs", path: "/docs/", title: "Docs · IntoDay", description: "Everything you need to begin your research journey with IntoDay." },
  { file: "support", path: "/support/", alias: "support.html", title: "Support · IntoDay", description: "Find answers, get support, and make the most of your research workspace." },
  { file: "privacy", path: "/privacy/", alias: "privacy.html", title: "Privacy Policy · IntoDay", description: "Read the IntoDay privacy policy draft and find the published contact for privacy questions.", review: true },
  { file: "terms", path: "/terms/", alias: "terms.html", title: "Terms of Service · IntoDay", description: "Read the IntoDay terms of service draft and find the published contact for questions.", review: true }
];

const chatgpt = integrationById("chatgpt");
const contentSlots = {
  WORKSPACE: workspaceUrl,
  MEDIA: "/assets/site/media/",
  ECOSYSTEM: ecosystem(),
  INTEGRATION_PREVIEW: integrationPreview(),
  FAQ_INTEGRATION_STATUS: statusLine(chatgpt.label, chatgpt.tone),
  PREVIEW_STATUS: statusLine(chatgpt.label, chatgpt.tone)
};

async function render({ file, path, alias, review, ...head }) {
  const source = review ? policyPage(file) : await readFile(join(root, "site", "pages", `${file}.html`), "utf8");
  const body = source.replace(/\{\{([A-Z_]+)\}\}/g, (match, slot) => {
    if (!(slot in contentSlots)) throw new Error(`Unknown page slot: ${slot} in ${file}`);
    return contentSlots[slot];
  });
  await Promise.all(locales.map(async locale => {
    const html = pageLayout({ path, review, body: localizeBody(body, locale, escapeHtml), locale, ...head });
    const destination = join(output, toLocale(path, locale).slice(1), "index.html");
    await mkdir(dirname(destination), { recursive: true });
    await writeFile(destination, html);
    if (alias && locale.id === "en") await writeFile(join(output, alias), html);
  }));
}

await mkdir(output, { recursive: true });
await cp(join(root, "assets", "site"), join(output, "assets", "site"), { recursive: true });
await Promise.all(pages.map(render));
console.log(`Built ${pages.length} pages in ${locales.length} languages, plus compatibility routes, in ${output}`);
