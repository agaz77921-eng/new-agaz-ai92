import React from "react";
import { cn } from "@/src/lib/utils";

interface LogoProps {
  className?: string;
  size?: "sm" | "md" | "lg" | "xl";
  showText?: boolean;
}

export const Logo = ({ className, size = "md", showText = true }: LogoProps) => {
  const imageSizes = {
    sm: "w-6 h-6",
    md: "w-8 h-8",
    lg: "w-12 h-12",
    xl: "w-16 h-16",
  };

  const textSizes = {
    sm: "text-xs",
    md: "text-2xl",
    lg: "text-5xl",
    xl: "text-7xl",
  };

  return (
    <div className={cn("flex items-center gap-2 justify-center", className)}>
      <img 
        src="/icons/icon-192.png" 
        alt="FittGenZ" 
        className={cn("rounded-[22%] object-cover shadow-md shrink-0", imageSizes[size])} 
      />
      {showText && (
        <div className="flex flex-col items-center">
          <div className="flex items-center font-sans not-italic translate-y-[2px]">
            {/* Color F, G, Z Blue; other text Green */}
            <span className={cn("font-black text-[#3B82F6] tracking-tighter drop-shadow-sm", textSizes[size])}>
              F
            </span>
            <span className={cn("font-black text-[#10B981] tracking-tighter drop-shadow-sm", textSizes[size])}>
              itt
            </span>
            <span className={cn("font-black text-[#3B82F6] tracking-tighter drop-shadow-sm", textSizes[size])}>
              G
            </span>
            <span className={cn("font-black text-[#10B981] tracking-tighter drop-shadow-sm", textSizes[size])}>
              en
            </span>
            <span className={cn("font-black text-[#3B82F6] tracking-tighter drop-shadow-sm", textSizes[size])}>
              Z
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
