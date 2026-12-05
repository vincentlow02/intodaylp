const status = Object.freeze({
  preview: { label: "Development Preview", tone: "info" },
  available: { label: "Available", tone: "success" },
  planned: { label: "Planned", tone: "muted" }
});

export const integrations = Object.freeze([
  {
    id: "chatgpt",
    name: "ChatGPT",
    status: "preview",
    notice: "Preview access and permissions unverified.",
    verifiedCapabilities: []
  },
  { id: "agents", name: "AI agents", status: "planned", category: true, verifiedCapabilities: [] },
  { id: "tools", name: "AI tools", status: "planned", category: true, verifiedCapabilities: [] }
]);

export function integrationById(id) {
  const integration = integrations.find(entry => entry.id === id);
  if (!integration || !status[integration.status]) {
    throw new Error(`Unknown integration or state: ${id}`);
  }
  if (integration.status === "planned" && integration.verifiedCapabilities.length) {
    throw new Error(`A planned integration cannot advertise verified capabilities: ${id}`);
  }
  if (integration.category && integration.status !== "planned") {
    throw new Error(`A future category must stay planned. Add a named integration separately: ${id}`);
  }
  if (integration.status === "available" && !integration.verifiedCapabilities.some(capability => capability.trim())) {
    throw new Error(`An available integration needs a verified capability: ${id}`);
  }
  return { ...integration, ...status[integration.status] };
}
