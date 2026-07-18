import React, { useState, useEffect, useRef } from "react";
import { Card } from "./Card";
import { Button } from "./Button";
import { Bot, Send, X, Terminal, Activity, Zap, Shield, Cpu, Lock, Globe } from "lucide-react";
import { cn } from "../lib/utils";
import { motion, AnimatePresence } from "motion/react";
import { UserProfile } from "../types";
import { getCoachAdvice, getProactiveInsights } from "../services/aiService";

import { ICONS } from "../constants";

interface AICoachProps {
  isOpen: boolean;
  onClose: () => void;
  profile: UserProfile;
}

const Waveform = ({ isProcessing }: { isProcessing: boolean }) => (
  <div className="flex items-center gap-1 h-4 px-1 min-w-0">
    {[...Array(8)].map((_, i) => (
      <motion.div
        key={i}
        animate={{ 
          height: isProcessing ? [4, 16, 8, 14, 4] : [2, 6, 3, 5, 2],
          opacity: isProcessing ? [0.6, 1, 0.6] : [0.2, 0.4, 0.2]
        }}
        transition={{ 
          duration: isProcessing ? 0.6 : 3, 
          repeat: Infinity, 
          delay: i * 0.05,
          ease: "easeInOut"
        }}
        className={cn(
          "w-0.5 min-w-[2px] rounded-full transition-colors duration-700",
          isProcessing ? "bg-[#F59E0B] shadow-[0_0_8px_rgba(245,158,11,0.5)]" : "bg-slate-700"
        )}
      />
    ))}
  </div>
);

export const AICoach = ({ isOpen, onClose, profile }: AICoachProps) => {
  const [messages, setMessages] = useState<{ role: "user" | "model"; text: string }[]>([
    { role: "model", text: "hello! i've analyzed your recent wellness activity. how can I help you optimize your recovery or nutrition today?" }
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [proactiveInsights, setProactiveInsights] = useState<{ type: string; title: string; description: string; impact: string }[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      const loadInsights = async () => {
        const insights = await getProactiveInsights(profile);
        setProactiveInsights(insights);
        
        // Find high impact macro or training alerts
        const criticalAlert = insights.find(i => i.impact === "HIGH");
        if (criticalAlert) {
          setIsTyping(true);
          setTimeout(() => {
            setMessages(prev => [...prev, { 
              role: "model", 
              text: `[PROACTIVE_ANALYSIS] detected ${criticalAlert.type} variance. ${criticalAlert.title}: ${criticalAlert.description}. would you like a detailed meal plan or exercise adjustment to compensate?` 
            }]);
            setIsTyping(false);
          }, 1000);
        }
      };
      loadInsights();
    }
  }, [isOpen, profile]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const handleSend = async () => {
    if (!input.trim() || isTyping) return;

    const userMessage = { role: "user" as const, text: input };
    setMessages(prev => [...prev, userMessage]);
    setInput("");
    setIsTyping(true);

    const history = messages.map(m => ({
      role: m.role === "model" ? "model" as const : "user" as const,
      text: m.text
    }));

    const advice = await getCoachAdvice(input, profile, history);
    setMessages(prev => [...prev, { role: "model", text: advice }]);
    setIsTyping(false);
  };

  const baseSuggestions = [
    "Recovery Guide",
    "Nutrition Focus",
    "Energy Analysis",
    "Smart Goals"
  ];

  const suggestionChips = proactiveInsights.length > 0 
    ? [...proactiveInsights.map(i => i.title), ...baseSuggestions].slice(0, 5)
    : baseSuggestions;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/95 backdrop-blur-2xl z-[999] flex flex-col items-center justify-end md:justify-center p-0 md:p-4 touch-none"
        >
          <motion.div
            initial={{ y: "100%", opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: "100%", opacity: 0 }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
            className="w-full max-w-2xl h-[100dvh] md:h-[80vh] flex flex-col relative overflow-hidden bg-surface border-t border-x md:border border-white/10 rounded-t-[40px] md:rounded-[48px] shadow-2xl"
          >
            {/* Header */}
            <header className="relative z-40 p-4 md:p-6 flex justify-between items-center bg-surface-high/80 backdrop-blur-md border-b border-white/5 gap-3">
               <div className="flex items-center gap-3 min-w-0">
                  <div className="relative shrink-0">
                    <div className="w-10 h-10 bg-primary/10 border border-primary/20 rounded-xl flex items-center justify-center relative shadow-lg">
                       <Bot className="text-primary" size={ICONS.standard} />
                       <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-background p-0.5 rounded-full shadow-md">
                          <div className={cn(
                            "w-full h-full rounded-full animate-pulse transition-colors duration-500",
                            isTyping ? "bg-[#F59E0B]" : "bg-emerald-500"
                          )} />
                       </div>
                    </div>
                  </div>
                  <div className="text-left min-w-0">
                    <h2 className="text-headline-md font-black text-secondary lowercase tracking-tighter leading-none mb-1 italic truncate">Agent <span className="text-primary">Guide</span></h2>
                    <div className={cn(
                      "flex items-center gap-2 transition-opacity duration-500 min-w-0",
                      isTyping ? "opacity-100" : "opacity-40"
                    )}>
                        <Waveform isProcessing={isTyping} />
                        <span className={cn(
                          "text-label-sm truncate",
                          isTyping ? "text-[#F59E0B] italic" : "text-slate-400"
                        )}>
                          {isTyping ? "Neural Link Syncing..." : "Neural Sync Active"}
                        </span>
                    </div>
                  </div>
               </div>


               <button 
                onClick={onClose} 
                className="w-10 h-10 bg-background border border-white/5 rounded-xl flex items-center justify-center text-slate-500 hover:text-white transition-all active:scale-95 shrink-0"
               >
                 <X size={ICONS.small} />
               </button>
            </header>

            <div className="flex flex-1 min-h-0 overflow-hidden relative z-30">
              <main className="flex-1 flex flex-col min-h-0 relative bg-surface">
                <div 
                  ref={scrollRef}
                  className="flex-1 overflow-y-auto px-4 md:px-10 py-6 space-y-6 scroll-smooth overscroll-contain"
                >
                  {messages.map((m, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`flex w-full ${m.role === "user" ? "justify-end" : "justify-start"}`}
                    >
                      <div className={cn(
                        "flex flex-col gap-1.5",
                        m.role === "user" ? "items-end max-w-[85%] text-right" : "items-start max-w-[85%] text-left"
                      )}>
                        <div className={cn(
                          "px-4 py-3 rounded-2xl shadow-sm leading-snug font-medium transition-all text-body-md break-words w-full",
                          m.role === "user" 
                            ? "bg-primary text-black rounded-tr-none" 
                            : "bg-surface-high text-slate-400 border border-white/5 rounded-tl-none italic"
                        )}>
                          <p className="tracking-tight lowercase whitespace-pre-wrap overflow-hidden">
                            {m.text}
                          </p>
                        </div>
                        <span className="text-label-sm text-slate-600 px-2 shrink-0">
                          {m.role === "model" ? "Agent Feedback" : "Direct Link"}
                        </span>
                      </div>
                    </motion.div>
                  ))}

                  {isTyping && (
                    <div className="flex justify-start w-full">
                      <div className="px-4 py-3 bg-surface-high border border-white/5 rounded-2xl rounded-tl-none flex items-center gap-3 transition-all">
                        <div className="flex gap-1 h-3 shrink-0">
                           {[0,1,2].map(d => (
                             <motion.div 
                               key={d} 
                               animate={{ height: [4, 12, 4] }} 
                               transition={{ repeat: Infinity, duration: 0.6, delay: d*0.1 }}
                               className="w-1 bg-primary rounded-full" 
                             />
                           ))}
                        </div>
                        <span className="text-label-sm text-primary animate-pulse whitespace-nowrap">Computing...</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Tactical Console Interface */}
                <div className="p-4 md:p-6 bg-surface-high border-t border-white/5 space-y-4 pb-safe-offset shadow-[0_-8px_30px_rgb(0,0,0,0.4)]">
                  {/* Suggestions HUD */}
                  <div className="flex gap-2 overflow-x-auto pb-1 -mx-2 px-2 scrollbar-hide no-scrollbar">
                     {suggestionChips.map(chip => (
                       <button
                        key={chip}
                        onClick={() => setInput(chip)}
                        className="px-4 py-1.5 bg-background border border-white/5 text-label-sm text-slate-500 hover:bg-primary/20 hover:text-primary transition-all whitespace-nowrap rounded-xl lowercase italic active:scale-95 shrink-0"
                       >
                        {chip}
                       </button>
                     ))}
                  </div>

                  <div className="flex gap-2 md:gap-4 items-center w-full">
                    <div className="flex-1 min-w-0 relative">
                       <input 
                         type="text"
                         value={input}
                         onChange={(e) => setInput(e.target.value)}
                         onKeyPress={(e) => e.key === "Enter" && handleSend()}
                         placeholder="transmit query..."
                         className="w-full bg-background border border-white/10 rounded-2xl px-4 py-3 md:py-4 text-body-md font-bold text-secondary outline-none focus:ring-1 focus:ring-primary/40 transition-all placeholder:text-slate-700 shadow-inner"
                       />
                    </div>
                    <button 
                      onClick={handleSend}
                      disabled={!input.trim() || isTyping}
                      className="w-12 h-12 shrink-0 bg-primary text-black rounded-2xl flex items-center justify-center shadow-lg hover:scale-105 active:scale-95 transition-all disabled:opacity-20 translate-z-0"
                    >
                      <Send size={ICONS.standard} />
                    </button>
                  </div>
                </div>
              </main>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
