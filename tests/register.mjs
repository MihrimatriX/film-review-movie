/**
 * Testleri ek paket kurmadan Node ile çalıştırmak için yol çözümleyici:
 * `@/…` takma adını `src/….ts` dosyasına, uzantısız `next/…` girişlerini `.js` dosyasına çevirir.
 */
import { registerHooks } from "node:module";

const src = new URL("../src/", import.meta.url);
const nextEntries = new Set(["next/server", "next/headers"]);

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith("@/")) {
      return nextResolve(new URL(`${specifier.slice(2)}.ts`, src).href, context);
    }
    if (nextEntries.has(specifier)) {
      return nextResolve(`${specifier}.js`, context);
    }
    return nextResolve(specifier, context);
  },
});
