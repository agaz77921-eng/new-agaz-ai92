import React from "react";
import { cn } from "@/src/lib/utils";

interface ResponsiveImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src: string;
  alt: string;
  className?: string;
  widths?: number[];
  sizes?: string;
  aspectRatio?: string;
}

/**
 * A component that renders a responsive image using the srcset attribute.
 * It intelligently handles Google-hosted images (lh3.googleusercontent.com)
 * by appending width parameters for different resolutions.
 */
export const ResponsiveImage: React.FC<ResponsiveImageProps> = ({
  src,
  alt,
  className,
  widths = [400, 800, 1200, 1600],
  sizes = "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw",
  aspectRatio,
  style,
  ...props
}) => {
  // Helper to construct Google-hosted image URL with width parameter
  const getResponsiveSrc = (url: string, width: number) => {
    if (url.includes("googleusercontent.com")) {
      // Append or replace the width parameter
      // Usually it's =w{width} or -w{width}
      // Since these URLs don't have parameters, we append =w{width}
      return `${url}=w${width}`;
    }
    return url;
  };

  // Generate the srcset string
  const srcSet = widths
    .map((w) => `${getResponsiveSrc(src, w)} ${w}w`)
    .join(", ");

  return (
    <div 
      className={cn("relative overflow-hidden", className)} 
      style={{ aspectRatio, ...style }}
    >
      <img
        src={src}
        srcSet={srcSet}
        sizes={sizes}
        alt={alt}
        className="w-full h-full object-cover"
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        {...props}
      />
    </div>
  );
};
