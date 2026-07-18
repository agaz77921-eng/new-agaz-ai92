import React, { useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { CheckCircle2, Zap, ShieldCheck } from "lucide-react";
import { cn } from "@/src/lib/utils";

interface SuccessFeedbackProps {
  isVisible: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  summary?: { label: string; value: string }[];
  type?: "MISSION" | "BIO_SYNC" | "DATA_VIBE";
}

export const SuccessFeedback = ({ 
  isVisible, 
  onClose, 
  title = "MISSION_ACCOMPLISHED", 
  subtitle = "BIO_DATA_SYNCHRONIZED_SUCCESSFULLY",
  summary,
  type = "MISSION"
}: SuccessFeedbackProps) => {
  useEffect(() => {
    if (isVisible) {
      // Small haptic feedback if available
      if (window.navigator.vibrate) {
        window.navigator.vibrate([100, 50, 100]);
      }
      
      const timer = setTimeout(() => {
        onClose();
      }, 2500);
      return () => clearTimeout(timer);
    }
  }, [isVisible, onClose]);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[200] flex items-center justify-center p-6 pointer-events-none"
        >
          {/* Backdrop Blur Layer */}
          <motion.div 
            initial={{ backdropFilter: "blur(0px)" }}
            animate={{ backdropFilter: "blur(20px)" }}
            className="absolute inset-0 bg-black/60"
          />

          {/* Glitch Overlay Background */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.2, 0, 0.3, 0] }}
            transition={{ duration: 0.5, repeat: Infinity }}
            className="absolute inset-0 bg-primary/5 opacity-10"
          />

          <motion.div
            initial={{ scale: 0.5, rotate: -5, y: 100 }}
            animate={{ scale: 1, rotate: 0, y: 0 }}
            exit={{ scale: 1.5, opacity: 0 }}
            transition={{ type: "spring", damping: 15, stiffness: 200 }}
            className="relative flex flex-col items-center gap-8"
          >
            {/* Visual Icon with Pulse */}
            <div className="relative">
              <motion.div 
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
                className={cn(
                  "w-32 h-32 flex items-center justify-center border-4 relative z-10",
                  type === "MISSION" ? "border-primary bg-primary/10 text-primary" : 
                  type === "BIO_SYNC" ? "border-secondary bg-secondary/10 text-secondary" :
                  "border-tertiary bg-tertiary/10 text-tertiary"
                )}
              >
                {type === "MISSION" ? <Zap className="w-16 h-16" /> : 
                 type === "BIO_SYNC" ? <CheckCircle2 className="w-16 h-16" /> : 
                 <ShieldCheck className="w-16 h-16" />}
              </motion.div>
              
              {/* Decorative corners */}
              <div className="absolute -top-4 -left-4 w-12 h-12 border-t-4 border-l-4 border-white opacity-50" />
              <div className="absolute -top-4 -right-4 w-12 h-12 border-t-4 border-r-4 border-white opacity-50" />
              <div className="absolute -bottom-4 -left-4 w-12 h-12 border-b-4 border-l-4 border-white opacity-50" />
              <div className="absolute -bottom-4 -right-4 w-12 h-12 border-b-4 border-r-4 border-white opacity-50" />
            </div>

            {/* Text Payload */}
            <div className="text-center space-y-2">
              <motion.h2 
                initial={{ letterSpacing: "1em", opacity: 0 }}
                animate={{ letterSpacing: "0.1em", opacity: 1 }}
                className={cn(
                  "text-5xl md:text-7xl font-black headline italic tracking-tighter uppercase leading-none text-white",
                  "drop-shadow-[0_0_20px_rgba(255,255,255,0.5)]"
                )}
              >
                {title}
              </motion.h2>
              <motion.p 
                initial={{ x: -20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="text-[12px] md:text-sm font-black uppercase tracking-[0.4em] text-primary italic"
              >
                {subtitle}
              </motion.p>
            </div>

            {/* Summary Data Feed */}
            {summary && summary.length > 0 && (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="grid grid-cols-2 gap-4 w-full max-w-sm pointer-events-auto"
              >
                {summary.map((item, i) => (
                  <div key={i} className="bg-white/5 backdrop-blur-md border border-white/10 p-4 rounded-2xl flex flex-col items-center gap-1 group overflow-hidden relative">
                    <div className="absolute inset-0 bg-primary/5 translate-y-full group-hover:translate-y-0 transition-transform duration-500" />
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest relative z-10">{item.label}</span>
                    <span className="text-xl font-black text-primary italic tracking-tighter relative z-10">{item.value}</span>
                  </div>
                ))}
              </motion.div>
            )}

            {/* Scanning Line Effect */}
            <motion.div 
              animate={{ top: ["0%", "100%", "0%"] }}
              transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
              className="absolute left-0 right-0 h-1 bg-primary/40 z-20 shadow-[0_0_15px_#4aff70]"
            />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
