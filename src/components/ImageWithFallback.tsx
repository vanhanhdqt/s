import { useState } from 'react';
import { Building2 } from 'lucide-react';

interface ImageWithFallbackProps {
  src: string;
  alt: string;
  className?: string;
  caption?: string;
  fallbackTitle: string;
}

export function ImageWithFallback({
  src,
  alt,
  className = 'w-full h-full object-cover',
  caption,
  fallbackTitle,
}: ImageWithFallbackProps) {
  const [failed, setFailed] = useState(false);

  return (
    <figure className="m-0 h-full w-full flex flex-col">
      <div className="relative flex-1 overflow-hidden bg-slate-200">
        {!failed ? (
          <img
            src={src}
            alt={alt}
            referrerPolicy="no-referrer"
            onError={() => setFailed(true)}
            className={className}
          />
        ) : (
          <div className="w-full h-full min-h-[240px] flex flex-col items-center justify-center bg-gradient-to-br from-slate-800 via-slate-900 to-blue-950 text-slate-200 p-6 text-center">
            <Building2 className="w-10 h-10 mb-3 opacity-70" />
            <p className="text-sm font-medium">{fallbackTitle}</p>
          </div>
        )}
      </div>
      {caption && (
        <figcaption className="mt-2.5 text-xs font-serif italic text-slate-500 leading-relaxed">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
