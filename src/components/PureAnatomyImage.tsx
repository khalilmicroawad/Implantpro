import React, { useEffect, useMemo, useState } from 'react';
import { ImageOff } from 'lucide-react';
import { getAnatomyImageCandidates } from '../lib/imagekit';

interface PureAnatomyImageProps {
  slug: string;
  mode: 'thumb' | 'highres';
  alt: string;
  className?: string;
  draggable?: boolean;
}

export const PureAnatomyImage: React.FC<PureAnatomyImageProps> = ({
  slug,
  mode,
  alt,
  className = '',
  draggable = false,
}) => {
  const candidates = useMemo(() => getAnatomyImageCandidates(slug, mode), [slug, mode]);
  const [idx, setIdx] = useState(0);
  const [failedAll, setFailedAll] = useState(false);

  useEffect(() => {
    setIdx(0);
    setFailedAll(false);
  }, [slug, mode]);

  const src = candidates[idx] ?? '';

  if (!src || failedAll) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#0F172A] text-slate-400 p-4 text-center gap-2 ${className}`}
      >
        <ImageOff className="w-6 h-6 text-slate-500 shrink-0" />
        <span
          dir="ltr"
          className="text-xs font-mono-num text-slate-400 break-all max-w-full"
        >
          {slug || 'Unavailable'}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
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
