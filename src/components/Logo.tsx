import React from "react";
import { cn } from "@/src/lib/utils";

interface LogoProps {
  className?: string;
  size?: "sm" | "md" | "lg" | "xl";
  showText?: boolean;
}

export const Logo = ({ className, size = "md", showText = true }: LogoProps) => {
  const textSizes = {
    sm: "text-xs",
    md: "text-2xl",
    lg: "text-5xl",
    xl: "text-7xl",
  };

  return (
    <div className={cn("flex items-center justify-center", className)}>
      {showText && (
        <div className="flex flex-col items-center">
          <div className="flex items-center font-sans italic translate-y-[2px]">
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
