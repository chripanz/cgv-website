// opennext.config.ts
// Configurazione OpenNext per il deploy su Cloudflare Workers & Pages.
// Le binding D1 (CGV_DB), R2 (CGV_MEDIA) e KV (CGV_CACHE) sono dichiarate
// in wrangler.toml e rese disponibili al runtime tramite OpenNext.

export default {
  // Nessun override necessario: OpenNext legge wrangler.toml per le binding.
  // Aggiungere qui eventuali personalizzazioni di build.
};
