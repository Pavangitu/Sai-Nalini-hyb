import { useState } from 'react';

interface MemoryImageProps {
  src: string;
  alt: string;
  className?: string;
  loading?: 'lazy' | 'eager';
  fallbackLabel?: string;
}

export function MemoryImage({
  src,
  alt,
  className = '',
  loading = 'lazy',
  fallbackLabel,
}: MemoryImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-blush-soft via-champagne-tint/50 to-blush-pink text-light-primary p-4 text-center ${className}`}
      >
        <span
          className="material-symbols-outlined text-headline-md text-rose-gold mb-1"
          style={{ fontVariationSettings: "'FILL' 1" }}
          aria-hidden="true"
        >
          photo_camera
        </span>
        <span className="font-handwritten text-handwritten-md text-light-on-surface line-clamp-2">
          {fallbackLabel || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
