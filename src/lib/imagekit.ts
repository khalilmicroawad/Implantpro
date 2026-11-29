export const IMAGEKIT_ENDPOINT = 'https://ik.imagekit.io/Belahda';
export const IMAGEKIT_ANATOMY_FOLDER = 'Implantium/Anatomy';

function sanitizeSlug(rawSlug: string): string {
  let clean = rawSlug.trim();
  // Strip accidental bracketed or full ImageKit prefix if pasted
  clean = clean.replace(/^\[?https?:\/\/ik\.imagekit\.io\/Belahda\]?\/?/i, '');
  clean = clean.replace(/^\/?implantium\/anatomy\/?/i, '');
  clean = clean.replace(/^\/+/, '');
  // Strip any accidental query string if the user typed it
  const qIdx = clean.indexOf('?');
  if (qIdx !== -1) {
    clean = clean.slice(0, qIdx);
  }
  return clean;
}

export function buildAnatomyImageUrl(
  slug: string,
  mode: 'thumb' | 'highres' = 'highres',
  extensionOverride?: string
): string {
  const trimmed = slug.trim();
  // Support bundled fallback assets for offline/empty-table seed demos
  if (trimmed.startsWith('/src/') || trimmed.startsWith('data:')) {
    return trimmed;
  }
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    const base = trimmed
      .split('?')[0]
      .replace(
        /^https?:\/\/ik\.imagekit\.io\/belahda\/implantium\/anatomy\//i,
        `${IMAGEKIT_ENDPOINT}/${IMAGEKIT_ANATOMY_FOLDER}/`
      );
    const tr = mode === 'thumb' ? 'tr=w-400,f-auto,q-80' : 'tr=f-auto,q-95';
    return `${base}?${tr}`;
  }

  let cleanSlug = sanitizeSlug(trimmed);
  if (!cleanSlug) return '';

  const hasExt = /\.(webp|png|jpe?g|svg|avif)$/i.test(cleanSlug);
  if (!hasExt && extensionOverride) {
    cleanSlug = `${cleanSlug}.${extensionOverride}`;
  }

  const tr = mode === 'thumb' ? 'tr=w-400,f-auto,q-80' : 'tr=f-auto,q-95';
  return `${IMAGEKIT_ENDPOINT}/${IMAGEKIT_ANATOMY_FOLDER}/${cleanSlug}?${tr}`;
}

export function getAnatomyImageCandidates(
  slug: string,
  mode: 'thumb' | 'highres'
): string[] {
  const trimmed = slug.trim();
  if (!trimmed) return [];
  if (trimmed.startsWith('/src/') || trimmed.startsWith('data:') || trimmed.startsWith('http')) {
    return [buildAnatomyImageUrl(trimmed, mode)];
  }
  const clean = sanitizeSlug(trimmed);
  const hasExt = /\.(webp|png|jpe?g|svg|avif)$/i.test(clean);
  if (hasExt) {
    return [buildAnatomyImageUrl(clean, mode)];
  }
  // Extensionless slug: try direct ImageKit resolution first, then .webp, then .png, then .jpg
  return [
    buildAnatomyImageUrl(clean, mode),
    buildAnatomyImageUrl(clean, mode, 'webp'),
    buildAnatomyImageUrl(clean, mode, 'png'),
    buildAnatomyImageUrl(clean, mode, 'jpg'),
  ];
}
