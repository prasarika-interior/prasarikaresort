import React, { useState, useEffect } from 'react';
import { RESORT_LOGO_URL } from '../data/defaultContent';

interface ResortImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  loading?: 'lazy' | 'eager';
}

export const ResortImage: React.FC<ResortImageProps> = ({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackTitle = 'Prasarika Resort',
  loading = 'lazy',
}) => {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#0F2418] via-[#163322] to-[#1E442E] text-[#FAF7F0] p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <ResortLogoMark size="md" className="mb-3 opacity-85" />
        <span className="font-serif text-lg tracking-wide text-[#E5C982]">
          {fallbackTitle}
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
      onError={() => setFailed(true)}
      className={className}
    />
  );
};

interface ResortLogoMarkProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_MAP = {
  sm: 'w-10 h-10',
  md: 'w-12 h-12',
  lg: 'w-16 h-16',
  xl: 'w-24 h-24 md:w-28 md:h-28',
};

export const ResortLogoMark: React.FC<ResortLogoMarkProps> = ({
  size = 'md',
  className = '',
}) => {
  return (
    <div
      className={`${SIZE_MAP[size]} rounded-full overflow-hidden shrink-0 ring-1 ring-[#D4AF5A]/60 bg-[#FAF3E3] shadow-sm ${className}`}
    >
      <img
        src={RESORT_LOGO_URL}
        alt="Prasarika Resort Emblem"
        referrerPolicy="no-referrer"
        className="w-full h-full object-cover scale-[1.22]"
      />
    </div>
  );
};

export async function compressImageFile(file: File, maxWidth = 1080, quality = 0.72): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const targetWidth = Math.round(img.width * scale);
        const targetHeight = Math.round(img.height * scale);
        const canvas = document.createElement('canvas');
        canvas.width = targetWidth;
        canvas.height = targetHeight;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, targetWidth, targetHeight);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = () => reject(new Error('Could not process selected image file.'));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error('Could not read selected image file.'));
    reader.readAsDataURL(file);
  });
}
