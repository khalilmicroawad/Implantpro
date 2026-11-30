export const IMAGEKIT_ENDPOINT = 'https://ik.imagekit.io/Belahda';
export const IMAGEKIT_ANATOMY_FOLDER = 'Implantium/Anatomy';
export const IMAGEKIT_ANATOMY_BASE = `${IMAGEKIT_ENDPOINT}/${IMAGEKIT_ANATOMY_FOLDER}/`;

const FALLBACK_EXTENSIONS = ['webp', 'png', 'jpg'] as const;

function sanitizeRelativeFilename(rawFilename: string): string {
  let clean = rawFilename.trim();
  clean = clean.replace(/^\/?implantium\/anatomy\/?/i, '');
  clean = clean.replace(/^\/+/, '');
  return clean;
}

function swapFileExtension(nameOrUrl: string, newExt?: string): string {
  if (!newExt) return nameOrUrl;
  const qIdx = nameOrUrl.indexOf('?');
  const pathPart = qIdx === -1 ? nameOrUrl : nameOrUrl.slice(0, qIdx);
  const queryPart = qIdx === -1 ? '' : nameOrUrl.slice(qIdx);

  if (/\.(webp|png|jpe?g|svg|avif)$/i.test(pathPart)) {
    return `${pathPart.replace(/\.(webp|png|jpe?g|svg|avif)$/i, `.${newExt}`)}${queryPart}`;
  }
  return `${pathPart}.${newExt}${queryPart}`;
}

export function buildAnatomyImageUrl(
  rawFilename: string,
  _mode: 'thumb' | 'highres' = 'highres',
  extensionOverride?: string
): string {
  const trimmed = rawFilename.trim();
  if (!trimmed) return '';

  if (trimmed.startsWith('/src/') || trimmed.startsWith('data:')) {
    return trimmed;
  }

  // If the value already starts with http, use it directly (with optional extension swap on fallback)
  if (/^https?:\/\//i.test(trimmed)) {
    return swapFileExtension(trimmed, extensionOverride);
  }

  const cleanName = sanitizeRelativeFilename(trimmed);
  if (!cleanName) return '';

  const finalName = swapFileExtension(cleanName, extensionOverride);
  return `${IMAGEKIT_ANATOMY_BASE}${encodeURIComponent(finalName)}`;
}

export function getAnatomyImageCandidates(
  rawFilename: string,
  mode: 'thumb' | 'highres' = 'highres'
): string[] {
  const trimmed = rawFilename.trim();
  if (!trimmed) return [];

  if (trimmed.startsWith('/src/') || trimmed.startsWith('data:')) {
    return [trimmed];
  }

  const urls: string[] = [];
  const seen = new Set<string>();
  const addUrl = (url: string) => {
    if (url && !seen.has(url)) {
      seen.add(url);
      urls.push(url);
    }
  };

  // 1. Exact direct URL first
  addUrl(buildAnatomyImageUrl(trimmed, mode));

  // 2. Replace file extension (.webp -> .png -> .jpg)
  for (const ext of FALLBACK_EXTENSIONS) {
    addUrl(buildAnatomyImageUrl(trimmed, mode, ext));
  }

  // 3. If relative filename has underscores, also try space & hyphen filename variants across extensions
  if (!/^https?:\/\//i.test(trimmed)) {
    const clean = sanitizeRelativeFilename(trimmed);
    const separatorVariants = [clean.replace(/_/g, ' '), clean.replace(/_/g, '-')];
    for (const variant of separatorVariants) {
      addUrl(buildAnatomyImageUrl(variant, mode));
      for (const ext of FALLBACK_EXTENSIONS) {
        addUrl(buildAnatomyImageUrl(variant, mode, ext));
      }
    }
  }

  return urls;
}
