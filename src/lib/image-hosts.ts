/** `next.config.ts` içindeki `images.remotePatterns` ile aynı liste (derlemede gömülür). */
const OPTIMIZED_HOSTS = (process.env.NEXT_PUBLIC_IMAGE_HOSTS ?? "").split(",");

/**
 * Görsel, Next.js optimizasyonunun izin verdiği alan adlarının dışında mı?
 * Dışındaysa optimizasyon 400 döner; tarayıcı görseli doğrudan yüklemelidir.
 */
export function needsDirectLoad(
  src: unknown,
  hosts: string[] = OPTIMIZED_HOSTS,
): boolean {
  if (typeof src !== "string" || !/^https?:\/\//i.test(src)) return false;
  if (!URL.canParse(src)) return true;
  const { protocol, hostname } = new URL(src);
  return protocol !== "https:" || !hosts.includes(hostname);
}
