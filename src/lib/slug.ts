/** Türkçe harfleri ASCII karşılığına çevirerek URL parçası üretir ("Şahsiyet" → "sahsiyet"). */
export function slugify(raw: string): string {
  return raw
    .toLocaleLowerCase("tr")
    .replace(/ı/g, "i")
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/**
 * Listede başka bir kaydın kullanmadığı slug'ı döner; çakışırsa sonuna `-2`, `-3` ekler.
 * Düzenlemede `selfId` kaydın kendisini çakışma saymaz.
 */
export function uniqueSlug(
  raw: string | undefined,
  items: { id: string; slug: string }[],
  fallback: string,
  selfId?: string,
): string {
  const base = slugify(raw ?? "") || fallback;
  const taken = new Set(
    items.filter((x) => x.id !== selfId).map((x) => x.slug),
  );
  let slug = base;
  for (let n = 2; taken.has(slug); n++) slug = `${base}-${n}`;
  return slug;
}
