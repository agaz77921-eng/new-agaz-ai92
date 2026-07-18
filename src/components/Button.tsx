import React from "react";
import { cn } from "@/src/lib/utils";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "accent";
  size?: "sm" | "md" | "lg" | "xl";
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", ...props }, ref) => {
    const variants = {
      primary: "bg-primary text-on-primary font-semibold hover:bg-emerald-600 shadow-sm",
      secondary: "bg-secondary text-on-secondary font-semibold hover:bg-slate-800 shadow-sm",
      accent: "bg-accent text-on-accent font-semibold hover:bg-amber-600 shadow-sm",
      outline: "border border-outline text-on-background font-semibold hover:bg-surface-high hover:border-primary",
      ghost: "text-primary font-semibold hover:bg-surface-high",
    };

    const sizes = {
      sm: "px-4 py-1.5 text-xs rounded-full",
      md: "px-6 py-2.5 text-sm rounded-full",
      lg: "px-8 py-3.5 text-base rounded-full",
      xl: "px-10 py-4.5 text-lg rounded-full",
    };

    return (
      <button
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center transition-all duration-200 active:scale-95 disabled:opacity-50 disabled:pointer-events-none",
          variants[variant],
          sizes[size],
          className
        )}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";
