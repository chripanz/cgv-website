import { cache } from "react";
import { readActiveSnapshot } from "./cache";
import type { PublicSnapshot } from "@/types";

/**
 * Snapshot pubblico deduplicato per singola richiesta.
 * Navbar, footer e pagina condividono la stessa lettura da KV.
 */
export const getPublicSnapshot = cache(async () =>
  readActiveSnapshot<PublicSnapshot>(),
);
