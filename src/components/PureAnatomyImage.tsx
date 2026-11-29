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
    const failedUrl = candidates[0] || slug;
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#0B1120] text-slate-400 p-3 text-center gap-1.5 ${className}`}
      >
        <ImageOff className="w-6 h-6 text-[#EF4444]/85 shrink-0" />
        <span className="text-[11px] font-semibold text-red-300">
          فشل تحميل الصورة · Image Failed
        </span>
        <span
          dir="ltr"
          className="px-2 py-0.5 rounded bg-[#1E293B] border border-[#334155] text-[11px] font-mono-num font-bold text-amber-300 break-all max-w-full"
        >
          {slug || 'Empty slug'}
        </span>
        <span
          dir="ltr"
          className="text-[9px] font-mono-num text-slate-500 break-all max-w-full line-clamp-2"
        >
          {failedUrl}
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
