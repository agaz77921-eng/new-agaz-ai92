import React from "react";
import { cn } from "@/src/lib/utils";

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "primary" | "high" | "highest" | "glass";
  rounded?: "sm" | "md" | "lg" | "xl" | "full";
  children?: React.ReactNode;
  className?: string;
  shadow?: boolean;
}

export const Card: React.FC<CardProps> = ({
  className,
  variant = "default",
  rounded = "lg",
  shadow = true,
  children,
  ...props
}) => {
  const variants = {
    default: "bg-surface text-on-background border border-slate-100",
    primary: "bg-primary text-on-primary",
    high: "bg-surface-high",
    highest: "bg-surface-highest",
    glass: "glass-surface",
  };

  const roundedClasses = {
    sm: "rounded-sm",
    md: "rounded-md",
    lg: "rounded-2xl",
    xl: "rounded-3xl",
    full: "rounded-full",
  };

  return (
    <div
      className={cn(
        variants[variant],
        roundedClasses[rounded],
        shadow && "shadow-[0_4px_20px_rgba(0,0,0,0.03)]",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
};
