import { locales, toLocale, translate } from "./i18n.mjs";

export const workspaceUrl = "https://app.intoday.cc/";
export const siteUrl = "https://intoday.cc";

const media = "/assets/site/media/";

export function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}

const navLinks = [
  ["Product", "/#research-workflow"],
  ["FAQ", "/#faq"],
  ["Integrations", "/integrations/"],
  ["Docs", "/docs/"]
];

const footerLinks = [
  ["Product", [["Workspace", workspaceUrl], ["Integrations", "/integrations/"]]],
  ["Resources", [["Docs", "/docs/"], ["Support", "/support/"]]],
  ["Legal", [["Privacy Policy", "/privacy/"], ["Terms of Service", "/terms/"]]]
];

function brand(locale) {
  return `<a class="brand" href="${toLocale("/", locale)}" aria-label="${escapeHtml(translate("IntoDay home", locale))}"><img src="${media}intoday-mark.png" width="24" height="22" alt=""> <span>IntoDay</span></a>`;
}

function languagePicker(path, locale) {
  const code = locale.id.toUpperCase();
  return `<details class="language-picker">
    <summary class="language-trigger" aria-label="${code} ${escapeHtml(translate("Choose language", locale))}">
      <img src="${media}language.svg" width="18" height="18" alt="">
      <span>${code}</span><span class="language-chevron" aria-hidden="true"></span>
    </summary>
    <ul class="language-options">
      ${locales.map(item => `<li><a href="${toLocale(path, item)}" lang="${item.lang}" hreflang="${item.lang}"${item.id === locale.id ? ' aria-current="true"' : ""}>
        <span>${item.name}</span><span class="language-code" aria-hidden="true">${item.id === locale.id ? "✓ " : ""}${item.id.toUpperCase()}</span>
      </a></li>`).join("")}
    </ul>
  </details>`;
}

function header(path, locale) {
  const t = message => escapeHtml(translate(message, locale));
  return `<a class="skip-link" href="#main">${t("Skip to content")}</a>
  <header class="site-header" id="top">
    <div class="container header-inner">
      ${brand(locale)}
      <nav class="primary-nav" aria-label="${t("Primary")}" id="primary-nav">
        ${navLinks.map(([label, href]) => `<a href="${toLocale(href, locale)}"${path === href ? ' aria-current="page"' : ""}>${t(label)}</a>`).join("")}
        <a class="nav-start" href="${workspaceUrl}">${t("Get started")}</a>
      </nav>
      <div class="header-actions">
        ${languagePicker(path, locale)}
        <a class="button button--primary header-start" href="${workspaceUrl}">${t("Get started")}</a>
        <button class="menu-toggle" type="button" aria-controls="primary-nav" aria-expanded="false" aria-label="${t("Open navigation")}" data-open-label="${t("Open navigation")}" data-close-label="${t("Close navigation")}" hidden>
          <img src="${media}menu.svg" width="20" height="20" alt="">
        </button>
      </div>
    </div>
  </header>`;
}

function footer(locale) {
  const t = message => escapeHtml(translate(message, locale));
  return `<footer class="container site-footer" id="resources">
    <div class="footer-inner">
      ${brand(locale)}
      <div class="footer-groups">
        ${footerLinks.map(([label, links]) => `<nav aria-label="${t(label)}"><h2>${t(label)}</h2><ul>${links.map(([text, href]) => `<li><a href="${toLocale(href, locale)}">${t(text)}</a></li>`).join("")}</ul></nav>`).join("")}
      </div>
    </div>
  </footer>`;
}

export function pageLayout({ path, title, description, body, locale, review = false }) {
  const pageUrl = siteUrl + toLocale(path, locale);
  const pageTitle = escapeHtml(translate(title, locale));
  const pageDescription = escapeHtml(translate(description, locale));
  return `<!doctype html>
<html lang="${locale.lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${pageTitle}</title>
  <meta name="description" content="${pageDescription}">
  ${review ? '<meta name="robots" content="noindex">' : ""}
  <link rel="canonical" href="${pageUrl}">
  ${locales.map(item => `<link rel="alternate" hreflang="${item.lang}" href="${siteUrl}${toLocale(path, item)}">`).join("\n  ")}
  <link rel="alternate" hreflang="x-default" href="${siteUrl}${path}">
  <meta property="og:title" content="${pageTitle}">
  <meta property="og:description" content="${pageDescription}">
  <meta property="og:url" content="${pageUrl}">
  <meta property="og:type" content="website">
  <meta name="theme-color" content="#F7F6F2">
  <link rel="icon" href="${media}intoday-mark.png">
  <link rel="preload" href="/assets/site/fonts/inter-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/assets/site/tokens.css">
  <link rel="stylesheet" href="/assets/site/site.css">
  <script src="/assets/site/site.js" defer></script>
</head>
<body>
  ${header(path, locale)}
  <main class="container page-main${path === "/" ? " page-main--home" : ""}" id="main" tabindex="-1">
    ${body}
  </main>
  ${footer(locale)}
</body>
</html>
`;
}
