import React, { useEffect, useMemo, useState } from 'react';
import { ImageOff } from 'lucide-react';
import { getAnatomyImageCandidates } from '../lib/imagekit';
import {
  getDiagramFilename,
  getDiagramTitle,
  type AnatomyDiagram,
} from '../types/implant';

interface PureAnatomyImageProps {
  diagram?: Pick<
    AnatomyDiagram,
    'image_filename' | 'image_path' | 'slug' | 'title' | 'title_en' | 'title_ar'
  >;
  slug?: string;
  mode: 'thumb' | 'highres';
  alt: string;
  className?: string;
  draggable?: boolean;
}

export const PureAnatomyImage: React.FC<PureAnatomyImageProps> = ({
  diagram,
  slug,
  mode,
  alt,
  className = '',
  draggable = false,
}) => {
  const filename = useMemo(() => {
    if (diagram) return getDiagramFilename(diagram);
    return (slug || '').trim();
  }, [diagram, slug]);

  const cleanLabel = useMemo(() => {
    if (diagram) {
      const title = getDiagramTitle(diagram);
      if (title) return title;
    }
    return alt.replace(/\.(webp|png|jpe?g|svg|avif)$/i, '').trim() || 'Anatomical Plate';
  }, [diagram, alt]);

  const candidates = useMemo(() => getAnatomyImageCandidates(filename, mode), [filename, mode]);
  const [idx, setIdx] = useState(0);
  const [failedAll, setFailedAll] = useState(false);

  useEffect(() => {
    setIdx(0);
    setFailedAll(false);
  }, [filename, mode]);

  const src = candidates[idx] ?? '';

  if (!src || failedAll) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#1E2229] text-[#F5EFE6]/80 p-4 text-center gap-2 ${className}`}
      >
        <ImageOff className="w-6 h-6 text-[#F5EFE6] shrink-0" />
        <span dir="ltr" className="text-xs font-semibold text-[#F5EFE6] max-w-full truncate">
          {cleanLabel}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={cleanLabel}
      loading={mode === 'thumb' ? 'lazy' : 'eager'}
      draggable={draggable}
      referrerPolicy="no-referrer"
      onError={() => {
        if (idx + 1 < candidates.length) {
          setIdx((prev) => prev + 1);
        } else {
          setFailedAll(true);
        }
      }}
      className={className}
    />
  );
};
