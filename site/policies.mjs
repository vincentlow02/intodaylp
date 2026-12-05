import { statusLine } from "./components.mjs";
import { escapeHtml } from "./layout.mjs";

const contact = "contact.intoday@gmail.com";
const privacy = [
  ["Introduction", "This draft covers the IntoDay website, the Workspace and the proposed MCP connection. IntoDay’s legal operator and the scope of the final policy are pending approval."],
  ["Account Information", "The audited Workspace candidate uses email authentication or Google sign-in through Supabase Auth to establish an account and maintain a session. The deployed sign-in options and service configuration are pending confirmation."],
  ["Research Materials", "The Workspace candidate handles user-provided links, notes and files in the Inbox, Canvas and Groups. The material types and limits available in production depend on the deployed Workspace."],
  ["Local & Cloud Storage", "The audited candidate uses browser storage for local research and sync state. It uses Supabase for cloud research, account and storage features. Production backup, synchronization and data locations are pending confirmation."],
  ["Website Analytics", "This website implementation includes no analytics script or session replay. The audited Workspace candidate has optional, browser opt-in analytics. Production enablement, provider settings and hosting logs are pending confirmation."],
  ["AI & MCP Integrations", "The candidate separates Inbox Write from Research Read and limits access by authorized Workspace and Group. Its Research Read feature is off by default and excludes private notes and attachments. Public access, returned fields and the deployed permission and revocation behavior remain unverified."],
  ["Third-party Services", "The audited candidate uses Vercel and Supabase. It also supports Google sign-in when selected and optional PostHog analytics when enabled and consented to. Production service providers, locations, transfers and configurations are pending confirmation."],
  ["Data Retention", "Retention depends on the data, the hosting configuration and the applicable exceptions. Active-account data, supplier logs and backup retention periods are pending confirmation."],
  ["Data Deletion", "The audited candidate includes deletion and cleanup paths. Deletion timing, residual copies, recovery limits and the available production controls remain pending verification."],
  ["User Rights & Controls", "Use the contact below to ask about access, correction, exporting or deletion. Available controls, identity verification and the request process are pending approval."],
  ["Security", "The candidate includes permission checks for Workspace access and authenticated file retrieval. The exact production configuration and operating controls are pending verification."],
  ["Policy Updates & Contact", "The effective date and update process are pending approval. For privacy questions about IntoDay, use the contact below."]
];
const terms = [
  ["Service Provider", "IntoDay is the product name. The legal operator and its details are pending confirmation."],
  ["Acceptance", "Eligibility and the process for accepting the terms are pending approval."],
  ["Service Description", "IntoDay is a visual workspace for collecting, organizing and exploring research. AI integration is in development preview."],
  ["User Accounts", "The Workspace candidate supports account sign-in. Eligibility, account settings and account closure will be described when confirmed for the deployed service."],
  ["User Content", "The Workspace handles user-provided research materials. The final user-content rights and processing terms are pending legal approval."],
  ["Acceptable Use", "The applicable account, content and third-party material rules are pending legal approval."],
  ["AI & Third-party Integrations", "Public integration access and production permissions are unverified. Preview participants should consult the consent information shown in their test environment."],
  ["Service Availability", "The public website links to the current Workspace. Preview access and service eligibility depend on the deployed release."],
  ["Intellectual Property", "The final terms for software, third-party assets and user content are pending legal approval."],
  ["Fees, if applicable", "Applicable prices, billing terms and eligibility, if any, are pending confirmation."],
  ["Termination and Data Effects", "Account closure, connection revocation and related data handling are pending confirmation for the deployed service."],
  ["Liability", "The provisions governing liability are pending legal approval."],
  ["Governing Law and Disputes", "Applicable law, jurisdiction and dispute arrangements are pending legal approval."],
  ["Changes", "The effective date, revisions and notice process are pending approval."],
  ["Contact", "For questions about IntoDay and these draft terms, use the contact below."]
];

function idFor(title) {
  return title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/-$/, "");
}

export function policyPage(kind) {
  const entries = kind === "privacy" ? privacy : terms;
  const title = kind === "privacy" ? "Privacy Policy" : "Terms of Service";
  return `<section class="page-intro" aria-labelledby="policy-title">
    <h1 id="policy-title">${title}</h1>
    ${statusLine("Draft · pending validation")}
    <p class="small">Effective date: Pending approval</p>
    <p>This draft is provided for review. The final ${title.toLowerCase()} is pending approval.</p>
  </section>
  <div class="content-layout">
    <nav class="toc" aria-labelledby="policy-toc">
      <h2 id="policy-toc">On this page</h2>
      <ul>${entries.map(([heading]) => `<li><a href="#${idFor(heading)}">${escapeHtml(heading)}</a></li>`).join("")}</ul>
    </nav>
    <div class="document-body policy-body">
      ${entries.map(([heading, content], index) => `<section class="policy-entry" id="${idFor(heading)}">
        <h2>${escapeHtml(heading)}</h2><p>${escapeHtml(content)}</p>
        ${index === entries.length - 1 ? `<p><a class="text-link" href="mailto:${contact}">${contact}</a></p>` : ""}
      </section>`).join("")}
    </div>
  </div>`;
}
