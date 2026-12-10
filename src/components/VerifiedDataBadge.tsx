import React, { useState } from "react";
import { ShieldCheck, Info, CheckCircle2, Database, Sparkles, X } from "lucide-react";
import { cn } from "@/src/lib/utils";
import { motion, AnimatePresence } from "motion/react";

interface VerifiedDataBadgeProps {
  itemName?: string;
  source?: string;
  isVerified?: boolean;
  size?: "sm" | "md" | "lg";
  showText?: boolean;
  className?: string;
}

export const VerifiedDataBadge: React.FC<VerifiedDataBadgeProps> = ({
  itemName,
  source = "USDA FoodData Central",
  isVerified = true,
  size = "md",
  showText = true,
  className
}) => {
  const [showTooltip, setShowTooltip] = useState(false);

  const isActuallyVerified = isVerified && !source?.toLowerCase().includes("ai estimate");

  if (!isActuallyVerified) {
    return (
      <div className="relative inline-block">
        <button
          type="button"
          onClick={() => setShowTooltip(!showTooltip)}
          onMouseEnter={() => setShowTooltip(true)}
          onMouseLeave={() => setShowTooltip(false)}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full border border-amber-500/40 bg-amber-500/10 text-amber-400 font-extrabold uppercase tracking-wider italic transition-all duration-300 hover:bg-amber-500/20 hover:border-amber-400/60 cursor-pointer select-none",
            size === "sm" && "px-2 py-0.5 text-[9px]",
            size === "md" && "px-2.5 py-1 text-[10px]",
            size === "lg" && "px-3.5 py-1.5 text-xs",
            className
          )}
          title="AI Estimate - Please Verify"
        >
          <Sparkles size={size === "sm" ? 12 : size === "md" ? 14 : 16} className="text-amber-400 animate-pulse" />
          {showText && <span>AI ESTIMATE - please verify</span>}
          <Info size={size === "sm" ? 10 : 12} className="opacity-70 hover:opacity-100" />
        </button>

        <AnimatePresence>
          {showTooltip && (
            <motion.div
              initial={{ opacity: 0, y: 8, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.95 }}
              transition={{ duration: 0.15, ease: "easeOut" }}
              className="absolute left-0 sm:left-auto sm:right-0 top-full mt-2 z-50 w-72 md:w-80 p-4 bg-slate-900/95 backdrop-blur-xl border border-amber-500/30 rounded-2xl shadow-2xl shadow-amber-950/50 text-left pointer-events-auto"
            >
              <div className="flex items-start justify-between border-b border-white/10 pb-2.5 mb-2.5">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-amber-500/20 text-amber-400">
                    <Sparkles size={16} />
                  </div>
                  <div>
                    <h5 className="text-xs font-black text-slate-100 uppercase tracking-wider flex items-center gap-1.5">
                      AI Estimated Values
                    </h5>
                    <p className="text-[10px] text-amber-400 font-mono italic">
                      Unverified Machine Calculation
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowTooltip(false);
                  }}
                  className="text-slate-400 hover:text-slate-200 p-0.5 rounded-md hover:bg-white/5"
                >
                  <X size={14} />
                </button>
              </div>

              <div className="space-y-2 text-[11px] text-slate-300">
                {itemName && (
                  <div className="p-2 rounded-xl bg-slate-950/60 border border-white/5 font-mono text-slate-200">
                    <span className="text-slate-500 uppercase text-[9px] block font-extrabold">Item Profile</span>
                    <span className="font-bold text-amber-300">{itemName}</span>
                  </div>
                )}
                <p className="text-[10px] text-slate-300">
                  This item was estimated using an AI model. Please inspect each macro value and edit if necessary to ensure 100% accuracy.
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  return (
    <div className="relative inline-block">
      <button
        type="button"
        onClick={() => setShowTooltip(!showTooltip)}
        onMouseEnter={() => setShowTooltip(true)}
        onMouseLeave={() => setShowTooltip(false)}
        className={cn(
          "inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 text-emerald-400 font-extrabold uppercase tracking-wider italic transition-all duration-300 hover:bg-emerald-500/20 hover:border-emerald-400/50 hover:shadow-[0_0_15px_rgba(16,185,129,0.2)] cursor-pointer select-none",
          size === "sm" && "px-2 py-0.5 text-[9px]",
          size === "md" && "px-2.5 py-1 text-[10px]",
          size === "lg" && "px-3.5 py-1.5 text-xs",
          className
        )}
        title="Verified Nutritional Data"
      >
        <ShieldCheck size={size === "sm" ? 12 : size === "md" ? 14 : 16} className="text-emerald-400 animate-pulse" />
        {showText && <span>Verified Data</span>}
        <Info size={size === "sm" ? 10 : 12} className="opacity-70 hover:opacity-100" />
      </button>

      {/* Tooltip / Verification Modal Overlay */}
      <AnimatePresence>
        {showTooltip && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.95 }}
            transition={{ duration: 0.15, ease: "easeOut" }}
            className="absolute left-0 sm:left-auto sm:right-0 top-full mt-2 z-50 w-72 md:w-80 p-4 bg-slate-900/95 backdrop-blur-xl border border-emerald-500/30 rounded-2xl shadow-2xl shadow-emerald-950/50 text-left pointer-events-auto"
          >
            <div className="flex items-start justify-between border-b border-white/10 pb-2.5 mb-2.5">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-emerald-500/20 text-emerald-400">
                  <Database size={16} />
                </div>
                <div>
                  <h5 className="text-xs font-black text-slate-100 uppercase tracking-wider flex items-center gap-1.5">
                    Verified Nutritional Data
                    <CheckCircle2 size={12} className="text-emerald-400" />
                  </h5>
                  <p className="text-[10px] text-emerald-400 font-mono italic">
                    Standardized Database Match
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setShowTooltip(false);
                }}
                className="text-slate-400 hover:text-slate-200 p-0.5 rounded-md hover:bg-white/5"
              >
                <X size={14} />
              </button>
            </div>

            <div className="space-y-2 text-[11px] text-slate-300">
              {itemName && (
                <div className="p-2 rounded-xl bg-slate-950/60 border border-white/5 font-mono text-slate-200">
                  <span className="text-slate-500 uppercase text-[9px] block font-extrabold">Item Profile</span>
                  <span className="font-bold text-emerald-300">{itemName}</span>
                </div>
              )}

              <div className="flex items-center gap-2 text-slate-300">
                <ShieldCheck size={13} className="text-emerald-400 shrink-0" />
                <span>
                  Grounded in official database: <strong className="text-slate-100">{source}</strong>.
                </span>
              </div>

              <ul className="space-y-1 pl-1 text-[10px] text-slate-400 border-t border-white/5 pt-2">
                <li className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
                  Grounded Per-100g Standard Values
                </li>
                <li className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
                  Multi-item input parsed & scaled independently
                </li>
                <li className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
                  Dry vs. Cooked weight precision option
                </li>
              </ul>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
