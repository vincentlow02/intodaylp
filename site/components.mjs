import { escapeHtml } from "./layout.mjs";
import { integrationById } from "./integrations.mjs";

const media = "/assets/site/media/";

export function statusLine(label, tone = "info") {
  const icon = tone === "info" ? `<img src="${media}status-information.svg" width="16" height="16" alt="">` : "";
  return `<span class="status status--${tone}">${icon}${escapeHtml(label)}</span>`;
}

export function ecosystem() {
  const active = integrationById("chatgpt");
  const future = ["agents", "tools"].map(id => integrationById(id));
  return `<figure class="ecosystem" aria-label="IntoDay’s research integration ecosystem">
    <div class="network-art" aria-hidden="true">
      <img class="network-line network-line--desktop" src="${media}route-desktop.svg" width="832" height="360" alt="">
      <img class="network-line network-line--desktop" src="${media}future-desktop.svg" width="832" height="360" alt="">
      <img class="network-line network-line--mobile" src="${media}route-mobile.svg" width="350" height="384" alt="">
      <img class="network-line network-line--mobile" src="${media}future-mobile.svg" width="350" height="384" alt="">
      <img class="network-junction" src="${media}junction.svg" width="6" height="6" alt="">
    </div>
    <div class="network-node network-hub">
      <img src="${media}intoday-mark.png" width="40" height="40" alt="">
      <div><strong>IntoDay</strong><span>Visual Research Workspace</span></div>
    </div>
    <span class="network-protocol"><abbr title="Model Context Protocol">MCP</abbr></span>
    <div class="network-node network-preview">
      <strong>${escapeHtml(active.name)}</strong>
      ${statusLine(active.label, active.tone)}
    </div>
    ${future.map(item => `<div class="network-node network-future network-future--${item.id}">
      <strong>${escapeHtml(item.name)}</strong>
      <span>${item.status === "planned" ? "Future integration" : escapeHtml(item.label)}</span>
    </div>`).join("")}
    <figcaption>${escapeHtml(active.notice)}</figcaption>
  </figure>`;
}

export function integrationPreview() {
  const item = integrationById("chatgpt");
  return `<section class="integration-concept" aria-label="ChatGPT integration status">
    ${statusLine(item.label, item.tone)}
    <h2>${escapeHtml(item.name)}</h2>
    ${item.notice ? `<p>${escapeHtml(item.notice)}</p>` : ""}
    ${item.verifiedCapabilities.length ? `<ul>${item.verifiedCapabilities.map(capability => `<li>${escapeHtml(capability)}</li>`).join("")}</ul>` : ""}
  </section>`;
}
