import React from "react";
import { motion } from "motion/react";
import { Sparkles, Shield, Zap, Check, Flame } from "lucide-react";
import { useTheme } from "@/src/hooks/useTheme";
import { ColorTheme } from "@/src/types";
import { cn } from "@/src/lib/utils";

interface ThemeToggleProps {
  variant?: "compact" | "full" | "pill";
  className?: string;
}

export const ThemeToggle: React.FC<ThemeToggleProps> = ({ variant = "compact", className }) => {
  const { theme, setTheme, toggleTheme, isKinetic } = useTheme();

  if (variant === "compact") {
    return (
      <button
        id="theme-toggle-btn-compact"
        onClick={toggleTheme}
        className={cn(
          "relative flex items-center gap-1.5 px-2.5 py-1.5 md:px-3 md:py-1.5 rounded-xl border transition-all duration-300 group cursor-pointer",
          isKinetic
            ? "bg-primary/10 border-primary/40 text-primary shadow-[0_0_15px_rgba(0,245,212,0.25)] hover:bg-primary/20"
            : "bg-surface-high/80 border-white/10 text-slate-300 hover:text-white hover:bg-white/10 hover:border-primary/30",
          className
        )}
        title={isKinetic ? "Switch to Tactical Dark Theme" : "Switch to High-Contrast Kinetic Theme"}
        aria-label="Toggle Color Theme"
      >
        <div className="relative flex items-center justify-center">
          {isKinetic ? (
            <Zap className="w-3.5 h-3.5 md:w-4 md:h-4 text-primary animate-pulse" />
          ) : (
            <Shield className="w-3.5 h-3.5 md:w-4 md:h-4 text-emerald-400 group-hover:text-primary transition-colors" />
          )}
        </div>
        <span className="text-[9px] md:text-[10px] font-black uppercase tracking-wider italic select-none">
          {isKinetic ? "Kinetic" : "Tactical"}
        </span>
        {/* Subtle accent indicator dot */}
        <span
          className={cn(
            "w-1.5 h-1.5 rounded-full transition-all duration-500",
            isKinetic
              ? "bg-primary shadow-[0_0_8px_var(--theme-primary)] animate-ping"
              : "bg-emerald-500/80"
          )}
        />
      </button>
    );
  }

  if (variant === "pill") {
    return (
      <div className={cn("inline-flex p-1 bg-surface-high/60 border border-white/10 rounded-2xl", className)}>
        <button
          id="theme-toggle-pill-tactical"
          onClick={() => setTheme("tactical")}
          className={cn(
            "flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-black uppercase italic tracking-wider transition-all duration-300",
            !isKinetic
              ? "bg-primary text-black shadow-lg shadow-primary/20"
              : "text-slate-400 hover:text-white hover:bg-white/5"
          )}
        >
          <Shield className="w-3.5 h-3.5" />
          <span>Tactical Dark</span>
        </button>
        <button
          id="theme-toggle-pill-kinetic"
          onClick={() => setTheme("kinetic")}
          className={cn(
            "flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-black uppercase italic tracking-wider transition-all duration-300",
            isKinetic
              ? "bg-primary text-black shadow-lg shadow-primary/20"
              : "text-slate-400 hover:text-white hover:bg-white/5"
          )}
        >
          <Zap className="w-3.5 h-3.5" />
          <span>Kinetic High-Contrast</span>
        </button>
      </div>
    );
  }

  // Full interactive matrix selector card for Settings / Profile
  const themeOptions: {
    id: ColorTheme;
    name: string;
    tagline: string;
    description: string;
    icon: typeof Shield;
    badge: string;
    swatches: { name: string; hex: string; role: string }[];
  }[] = [
    {
      id: "tactical",
      name: "Tactical Dark",
      tagline: "Precision Stealth Protocol",
      description: "Balanced deep slate palette optimized for low-light focus, biological telemetry, and tactical athletic calibration.",
      icon: Shield,
      badge: "DEFAULT SYSTEM",
      swatches: [
        { name: "Primary", hex: "#10B981", role: "Performance Green" },
        { name: "Secondary", hex: "#3B82F6", role: "Science Blue" },
        { name: "Accent", hex: "#F59E0B", role: "Bio-Kinetic Gold" },
        { name: "Surface", hex: "#11141B", role: "Lab Surface" },
      ],
    },
    {
      id: "kinetic",
      name: "Kinetic High-Contrast",
      tagline: "High-Voltage Radiant Energy",
      description: "Ultra-vivid contrast engine with radiant cyan, neon magenta, and solar volt accents engineered for high-energy sessions.",
      icon: Zap,
      badge: "HIGH-CONTRAST",
      swatches: [
        { name: "Primary", hex: "#00F5D4", role: "Electric Mint/Cyan" },
        { name: "Secondary", hex: "#FF007F", role: "Radiant Magenta" },
        { name: "Accent", hex: "#FFE600", role: "Solar Volt" },
        { name: "Surface", hex: "#0D111A", role: "Void Chamber" },
      ],
    },
  ];

  return (
    <div id="theme-selector-matrix" className={cn("space-y-4", className)}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-1">
        <div>
          <h4 className="text-sm md:text-base font-black text-slate-100 uppercase tracking-wider italic flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-primary" /> Visual Protocol Engine
          </h4>
          <p className="text-[11px] text-slate-400 italic">Select interface chromatic calibration matrix</p>
        </div>
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-surface-high border border-white/5 rounded-full self-start sm:self-auto">
          <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
          <span className="text-[9px] font-black uppercase tracking-widest text-primary italic">
            Active: {theme.toUpperCase()}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {themeOptions.map((opt) => {
          const isSelected = theme === opt.id;
          const Icon = opt.icon;

          return (
            <motion.div
              key={opt.id}
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              onClick={() => setTheme(opt.id)}
              id={`theme-card-${opt.id}`}
              className={cn(
                "p-5 rounded-3xl border transition-all duration-300 cursor-pointer flex flex-col justify-between relative overflow-hidden group",
                isSelected
                  ? "bg-surface-high/90 border-primary shadow-xl shadow-primary/10 ring-1 ring-primary/40"
                  : "bg-surface/70 border-white/5 hover:border-white/20 hover:bg-surface-high/40"
              )}
            >
              {/* Active glow gradient */}
              {isSelected && (
                <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 blur-2xl rounded-full pointer-events-none" />
              )}

              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div
                      className={cn(
                        "w-10 h-10 rounded-2xl flex items-center justify-center border transition-all duration-300 shadow-inner",
                        isSelected
                          ? "bg-primary text-black border-primary font-black"
                          : "bg-surface-high text-slate-400 border-white/5 group-hover:text-slate-200"
                      )}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h5 className="font-black text-slate-100 text-sm md:text-base tracking-tight italic">
                          {opt.name}
                        </h5>
                      </div>
                      <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest italic block">
                        {opt.tagline}
                      </span>
                    </div>
                  </div>

                  <div
                    className={cn(
                      "w-6 h-6 rounded-full flex items-center justify-center border transition-all shrink-0",
                      isSelected
                        ? "bg-primary border-primary text-black shadow-md shadow-primary/30"
                        : "border-white/10 bg-background/50 text-transparent group-hover:border-white/30"
                    )}
                  >
                    <Check className="w-3.5 h-3.5 stroke-[3]" />
                  </div>
                </div>

                <p className="text-xs text-slate-300 font-medium leading-relaxed mb-4 italic">
                  {opt.description}
                </p>
              </div>

              <div className="pt-3 border-t border-white/5 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-[8px] font-black uppercase tracking-widest text-slate-400 italic mr-1">
                    Palette:
                  </span>
                  <div className="flex items-center gap-1.5">
                    {opt.swatches.map((swatch) => (
                      <div
                        key={swatch.name}
                        className="group/swatch relative"
                        title={`${swatch.name}: ${swatch.role} (${swatch.hex})`}
                      >
                        <div
                          className="w-5 h-5 rounded-lg border border-white/15 shadow-sm transition-transform group-hover/swatch:scale-125"
                          style={{ backgroundColor: swatch.hex }}
                        />
                      </div>
                    ))}
                  </div>
                </div>

                <span
                  className={cn(
                    "text-[8px] font-black uppercase tracking-widest px-2.5 py-0.5 rounded-full border",
                    isSelected
                      ? "bg-primary/10 border-primary/30 text-primary"
                      : "bg-surface border-white/5 text-slate-400"
                  )}
                >
                  {opt.badge}
                </span>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};
