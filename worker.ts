// OpenNext generates this module during the worker build.
// @ts-ignore .open-next/worker.js is generated at build time
import { default as handler } from "./.open-next/worker.js";

export { CachePublisher } from "./src/lib/cache-publisher";

// Keep every OpenNext-generated named export available to Wrangler.
// @ts-ignore .open-next/worker.js is generated at build time
export * from "./.open-next/worker.js";

export default {
  fetch: handler.fetch,
};
