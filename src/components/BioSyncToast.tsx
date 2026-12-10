import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Sparkles, Target, Zap, Activity, CheckCircle2, ShieldCheck, X } from "lucide-react";
import { triggerHaptic, HapticType } from "../lib/haptics";

export interface BioSyncToastData {
  id: string;
  title: string;
  message: string;
  type?: "goal" | "nutrition" | "scan" | "success" | "info";
  haptic?: HapticType;
  details?: string;
}

export const triggerBioSyncToast = (data: Omit<BioSyncToastData, "id">) => {
  if (typeof window === "undefined") return;

  const hapticType = data.haptic || (data.type === "goal" ? "goal" : data.type === "scan" ? "scan" : "success");
  
  // High-energy tactile & web-audio feedback loop
  triggerHaptic(hapticType);

  const event = new CustomEvent<BioSyncToastData>("bio-sync-toast", {
    detail: {
      ...data,
      id: Date.now().toString() + Math.random().toString(36).substring(2, 6)
    }
  });
  window.dispatchEvent(event);
};

export const BioSyncToast: React.FC = () => {
  const [toast, setToast] = useState<BioSyncToastData | null>(null);

  useEffect(() => {
    const handleToast = (e: any) => {
      if (e.detail) {
        setToast(e.detail);
      }
    };

    window.addEventListener("bio-sync-toast", handleToast);
    return () => window.removeEventListener("bio-sync-toast", handleToast);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => {
      setToast(null);
    }, 3800);
    return () => clearTimeout(timer);
  }, [toast]);

  if (!toast) return null;

  const getTheme = () => {
    switch (toast.type) {
      case "goal":
        return {
          icon: Target,
          bg: "from-slate-950 via-slate-900 to-emerald-950",
          border: "border-emerald-500/50 shadow-emerald-500/20",
          titleColor: "text-emerald-400",
          badgeBg: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30",
          glow: "bg-emerald-500/30",
          accentText: "text-emerald-300"
        };
      case "scan":
        return {
          icon: Zap,
          bg: "from-slate-950 via-slate-900 to-cyan-950",
          border: "border-cyan-500/50 shadow-cyan-500/20",
          titleColor: "text-cyan-400",
          badgeBg: "bg-cyan-500/20 text-cyan-300 border-cyan-500/30",
          glow: "bg-cyan-500/30",
          accentText: "text-cyan-300"
        };
      case "nutrition":
        return {
          icon: Activity,
          bg: "from-slate-950 via-slate-900 to-purple-950",
          border: "border-purple-500/50 shadow-purple-500/20",
          titleColor: "text-purple-400",
          badgeBg: "bg-purple-500/20 text-purple-300 border-purple-500/30",
          glow: "bg-purple-500/30",
          accentText: "text-purple-300"
        };
      default:
        return {
          icon: Sparkles,
          bg: "from-slate-950 via-slate-900 to-indigo-950",
          border: "border-primary/50 shadow-primary/20",
          titleColor: "text-primary",
          badgeBg: "bg-primary/20 text-primary border-primary/30",
          glow: "bg-primary/30",
          accentText: "text-primary"
        };
    }
  };

  const theme = getTheme();
  const IconComponent = theme.icon;

  return (
    <div className="fixed top-16 left-1/2 -translate-x-1/2 z-50 w-full max-w-md px-4 pointer-events-none">
      <AnimatePresence mode="wait">
        <motion.div
          key={toast.id}
          initial={{ opacity: 0, y: -24, scale: 0.92 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -16, scale: 0.95 }}
          transition={{ type: "spring", stiffness: 420, damping: 28 }}
          className={`pointer-events-auto relative p-4 md:p-5 rounded-3xl bg-gradient-to-br ${theme.bg} border ${theme.border} text-white shadow-2xl backdrop-blur-xl overflow-hidden`}
        >
          {/* Kinetic Ambient Glow */}
          <div className={`absolute -top-10 -right-10 w-32 h-32 ${theme.glow} rounded-full blur-2xl pointer-events-none animate-pulse`} />

          <div className="flex items-start justify-between gap-3 relative z-10">
            <div className="flex items-start gap-3">
              <div className={`w-10 h-10 rounded-2xl ${theme.badgeBg} border flex items-center justify-center shrink-0 shadow-inner mt-0.5`}>
                <IconComponent size={20} className="animate-bounce" />
              </div>

              <div className="space-y-0.5">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className={`text-xs md:text-sm font-black uppercase tracking-wider ${theme.titleColor}`}>
                    {toast.title}
                  </span>
                  <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full border ${theme.badgeBg} uppercase tracking-tight`}>
                    BIO-SYNCED
                  </span>
                </div>

                <p className="text-xs md:text-sm text-slate-200 font-bold leading-snug">
                  {toast.message}
                </p>

                {toast.details && (
                  <p className="text-[11px] text-slate-400 font-semibold mt-1 flex items-center gap-1">
                    <ShieldCheck size={12} className={theme.accentText} />
                    {toast.details}
                  </p>
                )}
              </div>
            </div>

            <button
              onClick={() => setToast(null)}
              className="p-1 rounded-xl bg-white/10 hover:bg-white/20 text-slate-400 hover:text-white transition-all shrink-0"
            >
              <X size={14} />
            </button>
          </div>

          {/* Animated Progress Bar */}
          <motion.div
            initial={{ scaleX: 1 }}
            animate={{ scaleX: 0 }}
            transition={{ duration: 3.8, ease: "linear" }}
            className={`absolute bottom-0 left-0 right-0 h-1 ${theme.titleColor} origin-left`}
          />
        </motion.div>
      </AnimatePresence>
    </div>
  );
};
