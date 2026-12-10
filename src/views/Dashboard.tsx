import React, { useState } from "react";
import { UserProfile } from "@/src/types";
import { Card } from "@/src/components/Card";
import { Button } from "@/src/components/Button";
import { Activity, Flame, Dumbbell, Clock, Sprout, Bot, Crown, ArrowRight, Camera, Utensils, Dna, Shield, Zap, Brain } from "lucide-react";
import { IMAGES, ICONS } from "@/src/constants";
import { AICoach } from "@/src/components/AICoach";
import { ResponsiveImage } from "@/src/components/ResponsiveImage";
import { CircularMacronutrients } from "@/src/components/CircularMacronutrients";
import { motion, AnimatePresence } from "motion/react";
import { cn } from "@/src/lib/utils";
import { AppScaffold } from "@/src/components/AppScaffold";

const Tooltip = ({ children, content }: { children: React.ReactNode, content: string }) => {
  const [isVisible, setIsVisible] = useState(false);
  return (
    <div className="relative inline-block" onMouseEnter={() => setIsVisible(true)} onMouseLeave={() => setIsVisible(false)}>
      {children}
      <AnimatePresence>
        {isVisible && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95, x: "-50%" }}
            animate={{ opacity: 1, y: 0, scale: 1, x: "-50%" }}
            exit={{ opacity: 0, y: 10, scale: 0.95, x: "-50%" }}
            className="absolute bottom-full left-1/2 mb-3 px-4 py-2 bg-surface-high border border-white/10 rounded-2xl shadow-2xl z-[100] w-56 text-center pointer-events-none backdrop-blur-xl"
          >
            <p className="text-[10px] font-black text-slate-300 lowercase italic leading-relaxed tracking-tight">{content}</p>
            <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-1 w-2 h-2 bg-surface-high border-r border-b border-white/10 rotate-45" />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

interface DashboardProps {
  profile: UserProfile;
  onOpenSubscription?: () => void;
}

export const Dashboard = ({ profile, onOpenSubscription }: DashboardProps) => {
  const [isCoachOpen, setIsCoachOpen] = useState(false);
  const perf = profile.performance || { steps: 8432, caloriesBurned: 1120, streak: 14 };

  return (
    <AppScaffold className="pb-40 relative">
      {/* Dynamic Background Mesh & Bio-Motifs */}
      <div className="fixed inset-0 -z-20 overflow-hidden pointer-events-none">
        <div className="absolute inset-0 opacity-[0.12] transition-opacity duration-1000">
           <img 
            src="https://images.unsplash.com/photo-1517836357463-d25dfeac3438?q=80&w=2000&auto=format&fit=crop" 
            className="w-full h-full object-cover brightness-[0.5]" 
            alt="dashboard-bg" 
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent" />
        </div>
        
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/15 blur-[120px] rounded-full animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-secondary/15 blur-[120px] rounded-full" />
        
        {/* Subtle Nutri-Scan Icons */}
        <div className="absolute top-[20%] right-[10%] opacity-[0.04] text-primary rotate-12">
          <Camera size={260} className="md:w-64 md:h-64 h-24 w-24" />
        </div>
        <div className="absolute bottom-[15%] left-[5%] opacity-[0.04] text-secondary -rotate-12">
          <Utensils size={320} className="md:w-80 md:h-80 h-32 w-32" />
        </div>
        
        <svg className="absolute inset-0 w-full h-full opacity-[0.08]" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="grid" width="60" height="60" patternUnits="userSpaceOnUse">
              <path d="M 60 0 L 0 0 0 60" fill="none" stroke="currentColor" strokeWidth="0.5" />
              <circle cx="0" cy="0" r="1" fill="currentColor" fillOpacity="0.2" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>
      </div>

      {/* Welcome Header */}
      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-100px" }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="flex flex-col md:flex-row md:items-end justify-between gap-6 mt-2 mb-10 text-center md:text-left"
      >
        <div className="space-y-2 min-w-0">
          <motion.h1 
            initial={{ opacity: 0, x: -10 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2, duration: 0.8 }}
            className="text-display-lg font-black text-secondary lowercase tracking-tighter leading-tight italic"
          >
            hello, <span className="text-primary italic">{profile.name?.split(" ")[0] || "friend"}</span>
          </motion.h1>
          <p className="text-body-md text-slate-200 font-bold lowercase max-w-sm italic">ready to continue your performance journey today?</p>
        </div>
        <div className="flex flex-wrap justify-center md:justify-end gap-2 shrink-0">
          {[
            { key: "weight", unit: "kg", color: "text-primary", img: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?q=80&w=400&auto=format&fit=crop" },
            { key: "height", unit: "cm", color: "text-secondary", img: "https://images.unsplash.com/photo-1507398941214-572c25f4b1dc?q=80&w=400&auto=format&fit=crop" },
            { key: "age", unit: "yrs", color: "text-accent", img: "https://images.unsplash.com/photo-1551836022-d5d88e9218df?q=80&w=400&auto=format&fit=crop" }
          ].map((item, idx) => (
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1 + 0.4 }}
              key={item.key} 
              className="bg-surface-high px-4 py-3 rounded-2xl shadow-xl border border-white/5 flex flex-col items-center md:items-start min-w-[90px] transition-all hover:bg-surface-highest relative overflow-hidden group"
            >
              <div className="absolute inset-0 z-0 opacity-0 group-hover:opacity-10 transition-opacity">
                 <img src={item.img} className="w-full h-full object-cover scale-150 group-hover:scale-100 transition-transform duration-1000" alt={item.key} />
              </div>
              <span className="text-label-sm font-black text-slate-300 uppercase tracking-widest leading-none mb-1 relative z-10">{item.key}</span>
              <span className={cn("text-title-md font-black lowercase tracking-tight italic relative z-10", item.color)}>
                {profile[item.key as keyof UserProfile] as any} <span className="text-label-sm text-slate-200 font-bold">{item.unit}</span>
              </span>
            </motion.div>
          ))}
        </div>
      </motion.div>

      <AICoach 
        isOpen={isCoachOpen} 
        onClose={() => setIsCoachOpen(false)} 
        profile={profile} 
      />

      {/* Pro Activation Prompt */}
      {profile.subscription?.plan !== "PRO" && (
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-10 px-1"
        >
          <Card 
            onClick={onOpenSubscription}
            className="p-6 bg-secondary text-white rounded-[32px] border-none shadow-2xl shadow-secondary/20 relative overflow-hidden group cursor-pointer"
          >
            <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 blur-[80px] rounded-full pointer-events-none group-hover:scale-150 transition-transform duration-1000" />
            <div className="flex items-center justify-between gap-6 relative z-10">
               <div className="flex items-center gap-5">
                  <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center border border-white/10">
                    <Crown className="w-6 h-6 text-primary" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-xl font-black italic tracking-tighter uppercase whitespace-pre-line leading-none">Unlock Pro Matrix<br /><span className="text-primary text-[10px] tracking-widest opacity-80 uppercase">Advanced Genetic Protocols</span></h3>
                    <p className="text-[9px] font-bold opacity-60 lowercase italic">Total bio-synchronization & unlimited advisory.</p>
                  </div>
               </div>
               <div className="hidden md:flex items-center gap-2 px-6 py-3 rounded-xl bg-primary text-black font-black italic text-[10px] tracking-tighter hover:scale-105 transition-all">
                  Sync Now
                  <ArrowRight className="w-3 h-3" />
               </div>
            </div>
          </Card>
        </motion.div>
      )}

      {/* Main Stats Grid */}
      <motion.section 
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
        className="space-y-8"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-black text-secondary lowercase tracking-tighter italic">active training</h2>
          <Tooltip content="contiguous day count of successful protocol adherence. sustaining behavioral momentum.">
            <div className="px-4 py-1.5 bg-primary/10 text-primary text-[9px] font-black rounded-full uppercase tracking-widest shadow-xl border border-primary/20 flex items-center gap-2 italic cursor-help">
              <span className="w-1.5 h-1.5 bg-primary rounded-full animate-pulse" />
              {perf.streak} day streak
            </div>
          </Tooltip>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          <Tooltip content="cumulative physiological displacement measured in units of gait. optimized for neural motor efficiency.">
            <Card 
              className="wellness-card border-none bg-primary text-black p-4 md:p-6 flex flex-col justify-between h-36 md:h-44 group rounded-[32px] relative overflow-hidden shadow-[0_0_30px_rgba(0,255,148,0.3)] cursor-pointer w-full text-left"
              onClick={() => window.dispatchEvent(new CustomEvent('change-view', { detail: 'progress' }))}
            >
              <div className="absolute inset-0 z-0">
                 <ResponsiveImage src="https://images.unsplash.com/photo-1538805060514-97d9cc17730c?q=80&w=800&auto=format&fit=crop" className="w-full h-full object-cover opacity-40 scale-125 transition-transform duration-1000 group-hover:scale-110" alt="steps-bg" />
                 <div className="absolute inset-0 bg-gradient-to-t from-primary/80 to-transparent" />
              </div>
              <Activity size={ICONS.standard} className="w-5 h-5 md:w-6 md:h-6 opacity-100 relative z-10 drop-shadow-md" />
              <div className="relative z-10">
                <p className="text-headline-md font-black leading-none tracking-tighter italic">{perf.steps.toLocaleString()}</p>
                <p className="text-label-sm font-black uppercase tracking-[0.3em] opacity-80 mt-1 md:mt-2">biological steps</p>
              </div>
            </Card>
          </Tooltip>

          {/* New Bio-Scan Quick Action */}
          <Tooltip content="neural-engine food scanning. instant nutritional bio-extraction.">
            <Card 
              className="wellness-card border-none bg-surface-high text-white p-4 md:p-6 flex flex-col justify-between h-36 md:h-44 group rounded-[32px] relative overflow-hidden shadow-[0_0_30px_rgba(16,185,129,0.1)] cursor-pointer w-full text-left border-2 border-primary/20"
              onClick={() => window.dispatchEvent(new CustomEvent('change-view', { detail: 'scanner' }))}
            >
              <div className="absolute inset-0 z-0">
                 <ResponsiveImage src="https://images.unsplash.com/photo-1490645935967-10de6ba17061?q=80&w=800&auto=format&fit=crop" className="w-full h-full object-cover opacity-20 scale-125 transition-transform duration-1000 group-hover:scale-110" alt="scan-bg" />
                 <div className="absolute inset-0 bg-gradient-to-t from-surface-high/90 via-surface-high/40 to-transparent" />
              </div>
              <div className="relative z-10 flex justify-between items-start">
                <Camera size={ICONS.standard} className="w-5 h-5 md:w-6 md:h-6 text-primary opacity-100 drop-shadow-[0_0_8px_#10b981]" />
                <div className="px-2 py-0.5 bg-primary/20 rounded-full text-label-sm !text-[7px] font-black text-primary uppercase tracking-widest border border-primary/30 animate-pulse">Neural Active</div>
              </div>
              <div className="relative z-10">
                <p className="text-headline-md font-black leading-none tracking-tighter italic text-white group-hover:text-primary transition-colors">Bio-Scan</p>
                <p className="text-label-sm font-black uppercase tracking-[0.2em] opacity-60 mt-1 md:mt-2">instant fuel log</p>
              </div>
            </Card>
          </Tooltip>

          <Tooltip content="total metabolic energy expenditure calculated from bio-thermal regulation and physical intensity.">
            <Card 
              className="wellness-card border-none bg-surface-high text-white p-4 md:p-6 flex flex-col justify-between h-36 md:h-44 group rounded-[32px] relative overflow-hidden shadow-[0_0_30px_rgba(0,224,255,0.1)] cursor-pointer w-full text-left"
              onClick={() => window.dispatchEvent(new CustomEvent('change-view', { detail: 'reports' }))}
            >
              <div className="absolute inset-0 z-0">
                 <ResponsiveImage src="https://images.unsplash.com/photo-1526506118085-60ce8714f8c5?q=80&w=800&auto=format&fit=crop" className="w-full h-full object-cover opacity-20 scale-125 transition-transform duration-1000 group-hover:scale-110" alt="energy-bg" />
                 <div className="absolute inset-0 bg-gradient-to-t from-surface-high/90 to-transparent" />
              </div>
              <Flame size={ICONS.standard} className="w-5 h-5 md:w-6 md:h-6 text-secondary opacity-100 relative z-10 drop-shadow-[0_0_8px_rgba(0,224,255,0.8)]" />
              <div className="relative z-10">
                <p className="text-headline-md font-black leading-none tracking-tighter italic text-secondary group-hover:text-white transition-colors">{perf.caloriesBurned.toLocaleString()}</p>
                <p className="text-label-sm font-black uppercase tracking-[0.2em] opacity-60 mt-1 md:mt-2">metabolic output</p>
              </div>
            </Card>
          </Tooltip>

        </div>
      </motion.section>

      {/* Bio-Intelligence Quick Access */}
      <motion.section
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
      >
        <Card 
          className="p-5 md:p-8 bg-surface border border-white/5 rounded-[32px] md:rounded-[40px] relative overflow-hidden group cursor-pointer hover:bg-surface-high transition-all"
          onClick={() => window.dispatchEvent(new CustomEvent('change-view', { detail: 'bio-intelligence' }))}
        >
          {/* Elite Background Image Integration */}
          <div className="absolute inset-0 z-0">
             <img src="https://images.unsplash.com/photo-1507413245164-6160d8298b31?q=80&w=800&auto=format&fit=crop" className="w-full h-full object-cover opacity-[0.03] group-hover:opacity-[0.08] transition-all duration-1000 scale-105 group-hover:scale-100" alt="bio-bg" />
             <div className="absolute inset-0 bg-gradient-to-r from-surface via-surface/80 to-transparent" />
          </div>
          
          {/* Subtle Bio-Iconography */}
          <div className="absolute -right-12 -top-12 opacity-5 group-hover:rotate-12 group-hover:scale-110 transition-all duration-1000 relative z-10 pointer-events-none">
             <Dna className="w-32 h-32 md:w-64 md:h-64 text-primary" />
          </div>
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          
          <div className="flex flex-col md:flex-row items-center gap-6 md:gap-10 relative z-10">
            <div className="w-14 h-14 md:w-20 md:h-20 bg-primary/10 border border-primary/20 rounded-2xl md:rounded-3xl flex items-center justify-center text-primary relative shrink-0">
               <Activity size={ICONS.hero} className="w-7 h-7 md:w-10 md:h-10 animate-pulse" />
               <div className="absolute -top-1 -right-1 w-3 h-3 md:w-4 md:h-4 bg-primary rounded-full blur-sm" />
            </div>
            
            <div className="flex-1 text-center md:text-left min-w-0">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/5 text-slate-400 rounded-full border border-white/5 mb-3">
                 <Shield size={ICONS.tiny} className="w-3.5 h-3.5 md:w-4 md:h-4" />
                 <span className="text-label-sm !text-[7px] font-black uppercase tracking-widest italic">Micronutrient Matrix v2.0</span>
              </div>
              <h3 className="text-headline-lg font-black text-secondary lowercase tracking-tighter italic leading-tight md:leading-none mb-2 md:mb-3">Bio-Optimization Intelligence</h3>
              <p className="text-body-sm font-bold text-slate-400 max-w-lg lowercase italic leading-relaxed">
                 Personalized vitamin & mineral protocols calibrated to your {profile.bodyType || "Neural"} morphology and height-weight metrics.
              </p>
            </div>
            
            <div className="w-10 h-10 md:w-16 md:h-16 rounded-full bg-primary flex items-center justify-center text-black shadow-2xl shadow-primary/20 hover:scale-110 active:scale-95 transition-all shrink-0">
               <ArrowRight size={ICONS.standard} className="w-4 h-4 md:w-6 md:h-6" />
            </div>
          </div>
        </Card>
      </motion.section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <motion.section 
          initial={{ opacity: 0, x: -20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="space-y-4"
        >
          <h2 className="text-title-lg font-black text-secondary lowercase tracking-tighter italic">nexus intelligence</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              {
                title: "Neural-Sensing Training Methods",
                desc: "How Bio-Link v2 is revolutionizing recovery windows...",
                img: "https://images.unsplash.com/photo-1517838276537-9229614441df?q=80&w=800&auto=format&fit=crop",
                tag: "Deep Protocol",
                author: "Dr. Aris Thorne",
                authorImg: "https://images.unsplash.com/photo-1599566150163-29194dcaad36?q=80&w=100&auto=format&fit=crop"
              },
              {
                title: "Bio-Available Lipid Synergy",
                desc: "Optimizing MCT intake for cognitive fuel and oxidation...",
                img: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?q=80&w=800&auto=format&fit=crop",
                tag: "Nutri-Sync",
                author: "Eliot Vane",
                authorImg: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=100&auto=format&fit=crop"
              },
              {
                title: "Atmospheric VO2 Calibration",
                desc: "Breathwork protocols for high-altitude metabolic stress...",
                img: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?q=80&w=800&auto=format&fit=crop",
                tag: "Atmospheric",
                author: "Soran Jin",
                authorImg: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=100&auto=format&fit=crop"
              },
              {
                title: "Circadian Sleep Compression",
                desc: "Advanced protocols for REM density optimization...",
                img: "https://images.unsplash.com/photo-1511295744334-f44b2568478d?q=80&w=800&auto=format&fit=crop",
                tag: "Neural",
                author: "Marcus Low",
                authorImg: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=100&auto=format&fit=crop"
              }
            ].map((feed, i) => (
              <Card key={i} className="wellness-card group bg-surface p-0 relative overflow-hidden rounded-[32px] border border-white/5 hover:border-primary/20 transition-all duration-500">
                <div className="relative h-40 md:h-48 overflow-hidden">
                   <img src={feed.img} className="w-full h-full object-cover transition-transform duration-[4s] group-hover:scale-110" alt={feed.title} />
                   <div className="absolute inset-0 bg-gradient-to-t from-surface to-transparent" />
                   <div className="absolute bottom-4 left-6">
                      <span className="text-label-sm !text-[7px] font-black uppercase tracking-[0.5em] text-primary italic bg-black/40 px-3 py-1 rounded-full border border-primary/20 backdrop-blur-md">{feed.tag}</span>
                   </div>
                </div>
                <div className="p-6 space-y-3">
                   <h4 className="text-headline-md font-black text-secondary lowercase tracking-tighter italic leading-none">{feed.title}</h4>
                   <p className="text-body-sm font-bold text-slate-400 lowercase italic leading-relaxed">{feed.desc}</p>
                   <div className="flex items-center gap-2 pt-2">
                      <div className="w-6 h-6 rounded-full bg-surface-high border border-white/10 flex items-center justify-center overflow-hidden shrink-0">
                         <img src={feed.authorImg} className="w-full h-full object-cover" alt={feed.author} />
                      </div>
                      <span className="text-label-sm !text-[8px] font-black text-slate-500 uppercase tracking-widest italic truncate">{feed.author}</span>
                   </div>
                </div>
              </Card>
            ))}
          </div>
        </motion.section>
 
        <motion.section 
          initial={{ opacity: 0, x: -20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="space-y-4"
        >
          <h2 className="text-title-lg font-black text-secondary lowercase tracking-tighter italic">active training sessions</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                title: "Neural-Flow Strength",
                type: "Functional",
                time: "45 mins",
                progress: 65,
                img: "https://images.unsplash.com/photo-1541534741688-6078c65b5a33?q=80&w=800&auto=format&fit=crop",
                icon: Activity
              },
              {
                title: "Metabolic Precision",
                type: "Hypertrophy",
                time: "32 mins",
                progress: 20,
                img: "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?q=80&w=800&auto=format&fit=crop",
                icon: Zap
              },
              {
                title: "Vascular Expansion",
                type: "Cardio",
                time: "24 mins",
                progress: 5,
                img: "https://images.unsplash.com/photo-1552674605-db6ffd4facb5?q=80&w=800&auto=format&fit=crop",
                icon: Flame
              }
            ].map((session, i) => (
              <Card key={i} className="wellness-card group bg-surface p-6 md:p-8 relative overflow-hidden rounded-[40px] border border-white/5">
                <div className="absolute inset-0 z-0 opacity-10 group-hover:opacity-20 transition-all duration-1000">
                   <img src={session.img} className="w-full h-full object-cover scale-110 group-hover:scale-100" alt={session.title} />
                   <div className="absolute inset-0 bg-gradient-to-t from-surface via-surface/40 to-transparent" />
                </div>
                <div className="relative z-10">
                   <div className="flex justify-between items-start mb-6 md:mb-8 gap-4">
                      <div className="text-left space-y-2 min-w-0">
                        <h4 className="text-headline-md font-black text-secondary lowercase tracking-tighter italic truncate leading-tight">{session.title}</h4>
                        <div className="flex flex-wrap items-center gap-2 md:gap-3">
                          <span className="text-primary text-[7px] font-black uppercase py-1 px-2.5 bg-primary/10 border border-primary/20 rounded-full tracking-widest italic">{session.type}</span>
                          <span className="text-slate-300 text-label-sm !text-[8px] font-black flex items-center gap-1.5 uppercase tracking-widest italic shrink-0">
                            <Clock size={ICONS.tiny} className="w-3 h-3 md:w-4 md:h-4" /> {session.time}
                          </span>
                        </div>
                      </div>
                      <div className="w-8 h-8 md:w-10 md:h-10 bg-surface-high rounded-xl flex items-center justify-center text-primary border border-white/5 shadow-inner shrink-0">
                        <session.icon size={ICONS.small} className="w-4 h-4 md:w-5 md:h-5" />
                      </div>
                   </div>
                   
                   <div className="mb-6 md:mb-8 relative z-10">
                     <div className="flex justify-between text-label-sm !text-[8px] font-black uppercase text-slate-300 tracking-[0.2em] mb-3 italic">
                       <span>session progress</span>
                       <span className="text-primary italic">{session.progress}% complete</span>
                     </div>
                     <div className="w-full bg-background h-2 rounded-full overflow-hidden border border-white/5">
                       <motion.div 
                         initial={{ width: 0 }}
                         whileInView={{ width: `${session.progress}%` }}
                         viewport={{ once: true }}
                         transition={{ duration: 1.5, delay: 0.5 + i * 0.2, ease: "circOut" }}
                         className="bg-primary h-full rounded-full shadow-[0_0_10px_#10b981]"
                       />
                     </div>
                   </div>
                   <Button size="xl" className="w-full rounded-2xl py-3 md:py-4 text-label-sm font-black tracking-tighter italic bg-primary text-black">Resume Session</Button>
                </div>
              </Card>
            ))}
          </div>
        </motion.section>

        <motion.section 
          initial={{ opacity: 0, x: 20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="space-y-4"
        >
          <h2 className="text-title-lg font-black text-secondary lowercase tracking-tighter italic">fuel allocation</h2>
          <Card className="wellness-card bg-surface p-6 md:p-8 relative overflow-hidden rounded-3xl">
            <div className="absolute bottom-0 right-0 -z-10 opacity-[0.03] group-hover:opacity-[0.06] transition-opacity">
               <Sprout size={160} className="-mr-12 -mb-12" />
            </div>
            <div className="flex justify-between items-start mb-8">
              <h4 className="text-display-md font-black text-secondary lowercase tracking-tighter italic">Daily Profile</h4>
              <div className="p-2 md:p-3 bg-accent/10 border border-accent/20 rounded-xl shadow-xl shrink-0">
                <Activity size={ICONS.standard} className="w-4 h-4 md:w-6 md:h-6 text-accent" />
              </div>
            </div>
            <div className="space-y-6">
              <CircularMacronutrients profile={profile} />
              
              <div 
                className="flex items-center gap-4 p-4 bg-surface-high/50 rounded-2xl border border-white/5 group/meal cursor-pointer hover:bg-surface-highest transition-all duration-300"
                onClick={() => window.dispatchEvent(new CustomEvent('change-view', { detail: 'nutrition' }))}
              >
                <div className="w-8 h-8 md:w-10 md:h-10 bg-surface rounded-xl shadow-xl border border-white/5 flex items-center justify-center shrink-0">
                  <Clock size={ICONS.small} className="w-4 h-4 md:w-5 md:h-5 text-slate-300" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-label-sm !text-[7px] font-black text-slate-300 uppercase tracking-widest mb-0.5">Recent Log</p>
                  <p className="text-body-md font-black text-secondary truncate lowercase italic tracking-tight">
                    {profile.mealLogs?.length ? profile.mealLogs[profile.mealLogs.length - 1].name : "Ready for ingestion"}
                  </p>
                </div>
              </div>
            </div>
          </Card>
        </motion.section>
      </div>

      {/* AI Advisor Engagement Card */}
      <motion.section 
        initial={{ opacity: 0, y: 20, scale: 0.98 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, delay: 0.4 }}
        className="pt-2"
      >
        <Card 
          className="p-1 border border-white/5 cursor-pointer relative overflow-hidden bg-surface rounded-[2rem]"
          onClick={() => window.dispatchEvent(new CustomEvent('change-view', { detail: 'ai-coach' }))}
        >
          <div className="wellness-card bg-transparent border-none flex flex-col md:flex-row items-center gap-6 p-6 md:p-8 relative z-10">
            <div className="relative shrink-0">
              <div className="w-11 h-11 md:w-14 md:h-14 bg-primary/10 border border-primary/20 rounded-xl flex items-center justify-center relative z-10 text-primary transition-all duration-700 group-hover:scale-105">
                <Brain size={ICONS.hero} className="w-6 h-6 md:w-10 md:h-10" />
              </div>
              <div className="absolute -bottom-1 -right-1 bg-background p-1 rounded-full shadow-2xl z-20 border border-white/5">
                <div className="w-2.5 h-2.5 bg-primary rounded-full animate-pulse" />
              </div>
            </div>

            <div className="flex-1 text-center md:text-left space-y-2 md:space-y-3 min-w-0">
              <div className="inline-flex items-center gap-2 px-2 py-0.5 bg-primary/10 text-primary rounded-full border border-primary/20">
                <div className="w-1 h-1 bg-primary rounded-full animate-ping" />
                <span className="text-label-sm !text-[7px] font-black uppercase tracking-widest italic">Advisor Active</span>
              </div>
              <h3 className="text-display-md font-black text-secondary lowercase tracking-tighter leading-none italic">Agent Intelligence</h3>
              <div className="bg-surface-high p-3 md:p-4 rounded-xl border border-white/5 italic opacity-100">
                <p className="text-body-sm text-slate-100 font-bold leading-relaxed lowercase">
                  "Neural analysis synchronized. Tactical briefing ready for deployment."
                </p>
              </div>
            </div>

            <Button 
                size="lg"
                className="w-full md:w-40 py-3 md:py-4 rounded-lg font-black tracking-tighter italic bg-primary text-black text-label-sm"
              >
                Full Analysis
            </Button>
          </div>
        </Card>
      </motion.section>
    </AppScaffold>
  );
};
