import type { NextConfig } from "next";

/**
 * `STATIC_EXPORT=1` → GitHub Pages için tamamen statik çıktı (`out/`).
 * `BASE_PATH` bu derlemenin alt yolu (örn. `/film-review-movie` ya da İngilizce kopya için
 * `/film-review-movie/en`); `STATIC_ROOT` her iki dilin ortak kökü.
 */
const isStatic = process.env.STATIC_EXPORT === "1";
const basePath = isStatic ? process.env.BASE_PATH || "" : "";

/** Next.js görsel optimizasyonuna izin verilen alan adları; diğerleri doğrudan yüklenir (SiteImage). */
const imageHosts = [
  "images.unsplash.com",
  "plus.unsplash.com",
  "image.tmdb.org",
  "img.youtube.com",
];

const securityHeaders = [
  {
    key: "Content-Security-Policy",
    value:
      "object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'self'",
  },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), browsing-topics=()",
  },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // GitHub Pages özel başlık göndermez; `headers` yalnızca sunucu modunda geçerli.
  ...(isStatic
    ? { output: "export", basePath, trailingSlash: true }
    : {
        output: "standalone",
        headers: async () => [{ source: "/:path*", headers: securityHeaders }],
      }),
  env: {
    NEXT_PUBLIC_IMAGE_HOSTS: imageHosts.join(","),
    NEXT_PUBLIC_BASE_PATH: basePath,
    NEXT_PUBLIC_STATIC_EXPORT: isStatic ? "1" : "",
    NEXT_PUBLIC_STATIC_LOCALE: isStatic ? process.env.STATIC_LOCALE || "tr" : "",
    NEXT_PUBLIC_STATIC_ROOT: isStatic
      ? (process.env.STATIC_ROOT ?? basePath)
      : "",
  },
  // React Compiler, Next’in dahili MetadataWrapper / Head ağacıyla (özellikle dev’de)
  // hidrasyon uyumsuzluğuna yol açabiliyor; gerekirse yeniden açılabilir.
  images: {
    unoptimized: isStatic,
    remotePatterns: imageHosts.map((hostname) => ({
      protocol: "https" as const,
      hostname,
    })),
  },
};

export default nextConfig;
