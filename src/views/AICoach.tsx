import React, { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import { UserProfile } from "../types";
import { Card } from "../components/Card";
import { 
  Bot, 
  Terminal, 
  Activity, 
  Zap, 
  Shield, 
  Cpu, 
  Lock, 
  Globe, 
  Search,
  RefreshCw,
  ArrowRight,
  Brain,
  Flame,
  Info,
  Clock,
  ChevronRight,
  Layout,
  Sprout,
  Dna
} from "lucide-react";
import { cn } from "../lib/utils";
import { getProactiveInsights, getCoachAdvice } from "../services/aiService";
import { AICoach as CoachModal } from "../components/AICoach";

interface AICoachViewProps {
  profile: UserProfile;
  onUpdateProfile: (p: UserProfile) => void;
}

export const AICoach: React.FC<AICoachViewProps> = ({ profile }) => {
  const [isCoachModalOpen, setIsCoachModalOpen] = useState(false);
  const [insights, setInsights] = useState<any[]>([]);
  const [loadingInsights, setLoadingInsights] = useState(true);
  const [activeTab, setActiveTab] = useState<'matrix' | 'strategy'>('matrix');

  useEffect(() => {
    let isMounted = true;
    const fetchInsights = async () => {
      try {
        setLoadingInsights(true);
        const data = await getProactiveInsights(profile);
        if (isMounted) setInsights(data || []);
      } catch (err) {
        console.warn("Proactive insights fetch error handled:", err);
      } finally {
        if (isMounted) setLoadingInsights(false);
      }
    };
    fetchInsights();
    return () => { isMounted = false; };
  }, [profile]);

  const stats = useMemo(() => {
    const currentMacros = (profile.mealLogs || []).reduce((acc, log) => ({
      protein: acc.protein + (log.protein || 0),
      carbs: acc.carbs + (log.carbs || 0),
      fats: acc.fats + (log.fats || 0),
      kcal: acc.kcal + (log.kcal || 0)
    }), { protein: 0, carbs: 0, fats: 0, kcal: 0 });

    const goals = profile.dailyGoals;
    return [
      { label: "Metabolic Efficiency", val: Math.min(100, (currentMacros.kcal / goals.kcal) * 100).toFixed(1) + "%", color: "text-primary" },
      { label: "Protein Integrity", val: Math.min(100, (currentMacros.protein / goals.protein) * 100).toFixed(1) + "%", color: "text-accent" },
      { label: "Bio-Sync Level", val: "88%", color: "text-secondary" },
      { label: "Neural Load", val: "Optimal", color: "text-primary" }
    ];
  }, [profile]);

  return (
    <div className="space-y-12 pb-24 relative min-h-screen">
      {/* HUD Header */}
      <motion.header 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center space-y-6"
      >
        <div className="inline-flex items-center gap-3 px-4 py-1.5 bg-primary/10 border border-primary/20 rounded-full">
          <Bot className="w-4 h-4 text-primary animate-pulse" />
          <span className="text-[10px] font-black text-primary uppercase tracking-[0.4em] italic">NEURAL_COACH_X1 ACTIVE</span>
        </div>
        <h1 className="text-5xl md:text-7xl font-black text-secondary lowercase tracking-tighter leading-none italic">
          agent <span className="text-primary">intelligence</span>
        </h1>
        <p className="text-slate-400 font-bold text-lg lowercase tracking-tight max-w-2xl mx-auto italic">
          Biological advisory & protocol optimization based on your unique <span className="text-primary">matrix</span>.
        </p>
      </motion.header>

      {/* Tabs */}
      <div className="flex justify-center gap-4">
        {['matrix', 'strategy', 'chat'].map((tab) => (
          <button
            key={tab}
            onClick={() => tab === 'chat' ? setIsCoachModalOpen(true) : setActiveTab(tab as any)}
            className={cn(
              "px-8 py-3 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] italic border transition-all",
              activeTab === tab 
                ? "bg-primary text-black border-primary shadow-[0_0_20px_rgba(16,185,129,0.3)]" 
                : "bg-surface-high text-slate-400 border-white/5 hover:bg-white/5"
            )}
          >
            {tab}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {activeTab === 'matrix' ? (
          <motion.div
            key="matrix"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            className="space-y-12"
          >
            {/* Real-time Bio-Stats HUD */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {stats.map((s, i) => (
                <Card key={i} className="bg-surface-high p-6 border-white/5 rounded-[32px] relative overflow-hidden group">
                  <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                  <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 relative z-10">{s.label}</p>
                  <p className={cn("text-2xl font-black tracking-tighter italic relative z-10", s.color)}>{s.val}</p>
                  <div className="absolute top-4 right-4 text-slate-700">
                    <Activity className="w-4 h-4 opacity-20" />
                  </div>
                </Card>
              ))}
            </div>

            {/* Tactical Briefing */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-6">
                <div className="flex items-center justify-between px-2">
                  <h2 className="text-xl font-black text-secondary lowercase tracking-tighter italic flex items-center gap-3">
                    <Terminal className="w-5 h-5 text-primary" /> Daily Tactical Briefing
                  </h2>
                  <span className="text-[8px] font-black text-primary uppercase tracking-[0.3em] animate-pulse italic">Real-time analysis</span>
                </div>
                
                <div className="space-y-4">
                  {loadingInsights ? (
                    [...Array(3)].map((_, i) => (
                      <div key={i} className="h-24 bg-surface-high rounded-3xl animate-pulse border border-white/5" />
                    ))
                  ) : insights.map((insight, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.1 }}
                    >
                      <Card className="p-6 bg-surface-high border-white/5 rounded-[32px] hover:bg-surface-highest transition-all group">
                        <div className="flex items-start gap-6">
                          <div className={cn(
                            "w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 border",
                            insight.impact === 'HIGH' ? "bg-primary/10 border-primary/20 text-primary" : "bg-accent/10 border-accent/20 text-accent"
                          )}>
                             {insight.type === 'NUTRITION' ? <Sprout className="w-6 h-6" /> : insight.type === 'TRAINING' ? <Zap className="w-6 h-6" /> : <Shield className="w-6 h-6" />}
                          </div>
                          <div className="space-y-1">
                            <div className="flex items-center gap-3">
                              <h4 className="text-lg font-black text-secondary lowercase italic tracking-tight">{insight.title}</h4>
                              <span className={cn(
                                "text-[7px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full border",
                                insight.impact === 'HIGH' ? "border-primary/20 text-primary" : "border-accent/20 text-accent"
                              )}>{insight.impact} IMPACT</span>
                            </div>
                            <p className="text-xs text-slate-400 font-bold lowercase italic leading-relaxed">
                              {insight.description}
                            </p>
                          </div>
                          <button className="ml-auto w-10 h-10 rounded-full bg-background border border-white/5 flex items-center justify-center text-slate-500 opacity-0 group-hover:opacity-100 transition-all">
                             <ChevronRight className="w-5 h-5" />
                          </button>
                        </div>
                      </Card>
                    </motion.div>
                  )) || (
                    <div className="p-12 text-center text-slate-500 italic font-bold">
                       Neural link established. Awaiting bio-data for tactical synthesis...
                    </div>
                  )}
                </div>
              </div>

              {/* Matrix Profile */}
              <div className="space-y-6">
                 <h2 className="text-xl font-black text-secondary lowercase tracking-tighter italic">Bio-Matrix Status</h2>
                 <Card className="p-8 bg-surface-high border-white/5 rounded-[40px] items-center text-center space-y-6 relative overflow-hidden group">
                    <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                    <div className="w-24 h-24 mx-auto bg-background rounded-full border-2 border-primary/20 flex items-center justify-center relative">
                       <Dna className="w-12 h-12 text-primary" />
                       <div className="absolute inset-0 border-4 border-primary rounded-full animate-ping opacity-20" />
                    </div>
                    <div className="space-y-1">
                      <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Profile Architecture</p>
                      <h4 className="text-2xl font-black text-secondary italic lowercase tracking-tight">{profile.bodyType || "analyzing..."}</h4>
                    </div>
                    <div className="grid grid-cols-2 gap-4 pb-4 border-b border-white/5">
                       <div>
                          <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest">Base Pwr</p>
                          <p className="text-xl font-black text-primary italic">772.4</p>
                       </div>
                       <div>
                          <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest">Opt Index</p>
                          <p className="text-xl font-black text-secondary italic">0.92</p>
                       </div>
                    </div>
                    <div className="pt-2">
                       <p className="text-[10px] font-bold text-slate-400 italic lowercase leading-relaxed">
                          Genetic matrix indicates high response to {profile.goal === 'muscle-gain' ? 'mechanical tension' : 'metabolic conditioning'}. Protocols updated.
                       </p>
                    </div>
                 </Card>

                 {/* System Logs */}
                 <div className="bg-background/40 border border-white/5 rounded-3xl p-6 font-mono text-[10px] space-y-2 opacity-60">
                    <div className="flex gap-2"><span className="text-primary">[OK]</span> <span>Bio-link synchronized</span></div>
                    <div className="flex gap-2"><span className="text-primary">[OK]</span> <span>Nutrient allocation analyzed</span></div>
                    <div className="flex gap-2"><span className="text-primary">[OK]</span> <span>Recovery window identified</span></div>
                    <div className="flex gap-2"><span className="text-accent">[ALERT]</span> <span className="text-accent animate-pulse">Zinc deficit detected</span></div>
                 </div>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="strategy"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            className="grid grid-cols-1 md:grid-cols-2 gap-8"
          >
            {[
              { title: "Weekly Macro Cycles", val: "Optimized", type: "Nutrition", img: "https://images.unsplash.com/photo-1547592166-23ac45744acd?q=80&w=400&auto=format&fit=crop" },
              { title: "Training Volume Gradient", val: "Ascending", type: "Loading", img: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=400&auto=format&fit=crop" },
              { title: "Circadian Sync Protocol", val: "Locked", type: "Recovery", img: "https://images.unsplash.com/photo-1511295744334-f44b2568478d?q=80&w=400&auto=format&fit=crop" },
              { title: "Metabolic Pathway Routing", val: "Keto-Flex", type: "Metabolism", img: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?q=80&w=400&auto=format&fit=crop" }
            ].map((s, i) => (
              <Card key={i} className="p-10 bg-surface-high border-white/5 rounded-[48px] relative overflow-hidden group h-64 flex flex-col justify-between">
                <div className="absolute inset-0">
                   <img src={s.img} className="w-full h-full object-cover opacity-10 group-hover:opacity-20 transition-all duration-1000 scale-125 group-hover:scale-100" />
                   <div className="absolute inset-0 bg-gradient-to-t from-surface-high via-surface-high/60 to-transparent" />
                </div>
                <div className="relative z-10">
                   <span className="text-[10px] font-black text-primary uppercase tracking-[0.3em] italic">{s.type} STRATEGY</span>
                   <h3 className="text-3xl font-black text-secondary italic tracking-tighter lowercase leading-tight mt-2">{s.title}</h3>
                </div>
                <div className="relative z-10 flex justify-between items-end">
                   <p className="text-lg font-black text-slate-300 italic">{s.val}</p>
                   <button className="w-12 h-12 rounded-2xl bg-primary text-black flex items-center justify-center hover:scale-110 active:scale-95 transition-all">
                      <ArrowRight className="w-6 h-6" />
                   </button>
                </div>
              </Card>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Engagement Footer */}
      <footer className="pt-12 text-center">
        <button 
          onClick={() => setIsCoachModalOpen(true)}
          className="group relative inline-flex items-center gap-6 px-12 py-6 bg-surface border border-white/10 rounded-[32px] hover:bg-primary hover:text-black transition-all duration-500 shadow-2xl"
        >
          <div className="w-14 h-14 bg-primary/10 border border-primary/20 rounded-2xl flex items-center justify-center text-primary group-hover:bg-black group-hover:text-primary transition-all">
             <Bot className="w-8 h-8" />
          </div>
          <div className="text-left">
             <p className="text-[10px] font-black text-slate-500 group-hover:text-black/60 uppercase tracking-widest italic">Ready for deeper analysis?</p>
             <p className="text-2xl font-black italic tracking-tighter lowercase">Initialize Neural Dialogue</p>
          </div>
          <ArrowRight className="w-6 h-6 opacity-40 group-hover:opacity-100 group-hover:translate-x-2 transition-all" />
        </button>
      </footer>

      <CoachModal 
        isOpen={isCoachModalOpen} 
        onClose={() => setIsCoachModalOpen(false)} 
        profile={profile} 
      />
    </div>
  );
};
