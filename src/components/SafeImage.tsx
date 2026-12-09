import {useEffect, useState} from 'react';
import {Droplets} from 'lucide-react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  loading?: 'lazy' | 'eager';
  fetchPriority?: 'high' | 'low' | 'auto';
  fallbackTitle?: string;
  onImageError?: () => void;
}

export function SafeImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  loading = 'lazy',
  fetchPriority,
  fallbackTitle,
  onImageError,
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (failed || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className="w-full h-full flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#061525] via-[#0d2846] to-[#08223d] text-[#F5FAFF]/80 p-6 text-center"
      >
        <Droplets className="w-8 h-8 text-[#00D4E8]" aria-hidden="true" />
        {fallbackTitle ? (
          <span className="font-display text-sm font-medium tracking-tight">{fallbackTitle}</span>
        ) : null}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      decoding="async"
      fetchPriority={fetchPriority}
      referrerPolicy="no-referrer"
      onError={() => {
        setFailed(true);
        onImageError?.();
      }}
      className={className}
    />
  );
}
