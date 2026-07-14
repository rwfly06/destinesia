/** Slugify sederhana: huruf kecil, strip aksen, hubungkan dengan '-'. */
export function slugify(text) {
  return String(text)
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** Pastikan slug unik pada sebuah model (menambahkan -2, -3, ... bila perlu). */
export async function uniqueSlug(Model, base, excludeId = null) {
  let slug = slugify(base) || 'item';
  let i = 1;
  for (;;) {
    const query = { slug };
    if (excludeId) query._id = { $ne: excludeId };
    const exists = await Model.exists(query);
    if (!exists) return slug;
    i += 1;
    slug = `${slugify(base)}-${i}`;
  }
}
