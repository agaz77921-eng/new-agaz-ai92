import React, { useState } from "react";
import { UserProfile } from "../types";
import { Card } from "../components/Card";
import { Button } from "../components/Button";
import { 
  BarChart3, 
  Calendar, 
  TrendingUp, 
  CheckCircle2, 
  ArrowUpRight, 
  Target, 
  Award,
  Flame, 
  Zap,
  ChevronRight,
  ShieldAlert
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { cn } from "../lib/utils";
import { generateReport } from "../services/trackingService";
import { AppScaffold } from "../components/AppScaffold";
import { ICONS } from "../constants";

interface ReportsProps {
  profile: UserProfile;
  onUpdateProfile: (profile: UserProfile) => void;
}

export const Reports = ({ profile, onUpdateProfile }: ReportsProps) => {
  const [isSyncing, setIsSyncing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerateReport = (period: "WEEKLY" | "MONTHLY") => {
    setIsSyncing(true);
    setError(null);
    // Mimic deep neural analysis delay
    setTimeout(() => {
      try {
        const report = generateReport(profile, period);
        const currentReports = profile.reports || [];
        // Prevent duplicates for same date range if possible, or just keep history
        const updatedReports = [report, ...currentReports].slice(0, 10);
        onUpdateProfile({ ...profile, reports: updatedReports });
      } catch (e: any) {
        console.error("Neural analysis failed:", e);
        setError(e.message || "NEURAL_SYNAPSE_FAILURE");
      }
      setIsSyncing(false);
    }, 2000);
  };

  return (
    <AppScaffold className="pb-40 relative">
      {/* Bio-Insights Background Mesh & Image */}
      <div className="fixed inset-0 -z-30 overflow-hidden pointer-events-none">
        <div className="absolute inset-0 opacity-[0.12] transition-opacity duration-1000">
          <img 
            src="https://images.unsplash.com/photo-1460925895917-afdab827c52f?q=80&w=2000&auto=format&fit=crop" 
            className="w-full h-full object-cover grayscale brightness-[0.5]" 
            alt="reports-bg" 
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/70 to-transparent" />
        </div>
        
        <div className="absolute top-[-10%] right-[-10%] w-[50%] h-[50%] bg-primary/5 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] bg-secondary/5 blur-[120px] rounded-full animate-pulse" />

        {/* Global Hub Pattern Overload */}
        <div className="absolute inset-0 bg-primary/5 opacity-[0.05]" />

        <svg className="absolute inset-0 w-full h-full opacity-[0.02]" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="grid-reports" width="120" height="120" patternUnits="userSpaceOnUse">
              <path d="M 120 0 L 0 0 0 120" fill="none" stroke="currentColor" strokeWidth="0.5" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid-reports)" />
        </svg>
      </div>

      <motion.header 
        initial={{ opacity: 0, x: -50 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
        className="text-left mt-8 mb-16 border-l-[12px] border-primary pl-8 py-3"
      >
        <h1 className="text-display-lg font-black text-secondary lowercase tracking-tighter leading-[0.85] mb-6">
          wellness <span className="text-primary italic text-glow-primary">insights</span>
        </h1>
        <p className="text-body-md text-slate-200 font-bold lowercase tracking-tight">high-fidelity performance analysis <span className="text-slate-700 px-2">//</span> calibrated growth protocols.</p>
      </motion.header>

      {/* Error Module */}
      <AnimatePresence>
        {error && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: -20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -20 }}
            className="overflow-hidden mb-12 shadow-2xl shadow-red-500/10 rounded-[40px]"
          >
            <div className="p-8 bg-surface border border-white/5 rounded-[40px] flex items-center gap-8 relative overflow-hidden">
              <div className="absolute top-0 left-0 w-2 h-full bg-red-500 opacity-40 shadow-[0_0_15px_rgba(239,68,68,0.3)]" />
              <div className="w-16 h-16 bg-red-500/10 border border-red-500/20 rounded-[24px] flex items-center justify-center shrink-0 shadow-2xl shadow-red-500/10">
                <ShieldAlert className="text-red-500 w-8 h-8" />
              </div>
              <div className="flex-1">
                <p className="text-red-500 font-extrabold text-xs uppercase tracking-[0.4em] leading-none mb-2">Protocol Warning</p>
                <p className="text-slate-300 font-bold text-base mt-2 leading-relaxed italic lowercase tracking-tight opacity-90">
                  {error === "INSUFFICIENT_DATA_FOR_REPORT" 
                    ? "to provide meaningful insights, our system requires at least 3 active daily logs. please continue tracking your progress." 
                    : error.toLowerCase()}
                </p>
              </div>
              <button onClick={() => setError(null)} className="text-slate-400 hover:text-white transition-all duration-500 uppercase font-extrabold text-[11px] tracking-widest px-6 py-3 hover:bg-white/5 rounded-2xl">DISMISS</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Action Module: Generate New Intel */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {[
          { 
            id: "WEEKLY", 
            type: "WEEKLY" as const,
            title: "Weekly Sync", 
            desc: "Execute a comprehensive 7-day nutritional and metabolic analysis.",
            tag: "7d performance",
            icon: Calendar,
            color: "primary",
            accent: "emerald",
            btn: "Generate Sync"
          },
          { 
            id: "MONTHLY", 
            type: "MONTHLY" as const,
            title: "Master Recap", 
            desc: "Deep-dive into your monthly trends and long-term habits.",
            tag: "30d deep-dive",
            icon: TrendingUp,
            color: "secondary",
            accent: "slate",
            btn: "Begin Deep Dive"
          }
        ].map((action, idx) => (
          <motion.div
            key={action.id}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 + (idx * 0.1) }}
          >
            <Card 
              className={cn(
                "wellness-card p-6 md:p-12 bg-surface border border-white/5 shadow-[0_32px_64px_-12px_rgba(0,0,0,0.5)] relative group overflow-hidden cursor-pointer rounded-[40px] md:rounded-[56px] hover:shadow-primary/10 hover:border-white/10 hover:-translate-y-2 transition-all duration-700",
                isSyncing && "opacity-50 pointer-events-none"
              )}
              onClick={() => !isSyncing && handleGenerateReport(action.type)}
            >
              <div className="absolute -top-12 -right-12 p-10 opacity-[0.05] group-hover:opacity-[0.1] group-hover:scale-125 transition-all duration-1000">
                <action.icon className={cn("w-64 h-64", `text-${action.color}`)} />
              </div>
              <div className="relative z-10 space-y-8">
                <div className="flex items-center gap-4">
                   <div className={cn("w-3.5 h-3.5 rounded-full animate-pulse shadow-2xl", `bg-${action.color}`, `shadow-${action.color}/40`)} />
                   <span className={cn("text-[11px] font-extrabold uppercase tracking-[0.5em] opacity-60", `text-${action.color}`)}>{action.tag}</span>
                </div>
                <div className="space-y-3">
                  <h3 className="text-4xl font-extrabold text-secondary lowercase tracking-tighter leading-none">{action.title}</h3>
                  <p className="text-slate-300 font-bold lowercase leading-relaxed text-lg italic pr-4">{action.desc}</p>
                </div>
                <Button 
                    variant={action.color as any}
                    size="xl" 
                    className="rounded-[28px] shadow-2xl py-7 px-10 transition-all duration-500 group-hover:px-12 border-none"
                    disabled={isSyncing}
                >
                  {isSyncing ? "Analyzing Bio-Data..." : action.btn}
                </Button>
              </div>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Reports Feed */}
      <section className="space-y-12">
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          className="flex items-center justify-between mt-24 pb-6 border-b border-white/5"
        >
           <h2 className="text-3xl font-extrabold text-secondary lowercase tracking-tighter italic">verified reports</h2>
           <span className="text-[11px] font-extrabold text-slate-400 uppercase tracking-[0.5em] italic">Historical Accuracy</span>
        </motion.div>

        {profile.reports && profile.reports.length > 0 ? (
          <div className="grid grid-cols-1 gap-12">
            <AnimatePresence>
              {profile.reports.map((report, idx) => (
                <motion.div
                  key={report.id}
                  initial={{ opacity: 0, y: 50 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.8 }}
                >
                  <Card className="wellness-card bg-surface border border-white/5 shadow-[0_64px_128px_-12px_rgba(0,0,0,0.6)] hover:shadow-primary/5 hover:border-white/10 transition-all duration-1000 group p-0 overflow-hidden rounded-[64px]">
                    <div className={cn(
                      "h-3 w-full opacity-40",
                      report.period === "WEEKLY" ? "bg-primary shadow-[0_0_20px_rgba(16,185,129,0.3)]" : "bg-accent shadow-[0_0_20px_rgba(245,158,11,0.3)]"
                    )} />
                    
                    <div className="p-10 md:p-16">
                       <div className="flex flex-col xl:flex-row justify-between xl:items-center gap-12 mb-16">
                          <div className="flex items-center gap-8">
                             <div className={cn(
                               "w-20 h-20 rounded-[32px] flex items-center justify-center text-white shadow-2xl transition-transform duration-700 group-hover:scale-110 border border-white/10",
                               report.period === "WEEKLY" ? "bg-primary shadow-primary/20 rotate-3" : "bg-accent shadow-accent/20 -rotate-3"
                             )}>
                               {report.period === "WEEKLY" ? <Calendar className="w-10 h-10" /> : <TrendingUp className="w-10 h-10" />}
                             </div>
                             <div>
                                <h4 className="text-4xl md:text-5xl font-extrabold text-secondary lowercase tracking-tighter leading-none mb-3 italic">{report.period.toLowerCase()} performance</h4>
                                <p className="text-[12px] font-extrabold text-slate-400 tracking-[0.25em] uppercase flex items-center gap-3">
                                   {report.startDate} <span className="text-primary animate-pulse italic font-black">//</span> {report.endDate}
                                </p>
                             </div>
                          </div>
                          
                          <div className="flex items-center gap-12 bg-surface-high p-8 rounded-[48px] shadow-2xl border border-white/5 backdrop-blur-xl">
                             <div className="text-center group/stat">
                                <p className="text-[11px] font-black text-slate-200 uppercase tracking-widest mb-3 group-hover/stat:text-primary transition-colors italic">ADHERENCE</p>
                                <p className="text-5xl font-black text-secondary tracking-tighter leading-none italic">{Math.round(report.summary.avgNutritionCompliance)}%</p>
                             </div>
                             <div className="w-px h-12 bg-white/5 shadow-[0_0_10px_rgba(255,255,255,0.05)]" />
                             <div className="text-center group/stat">
                                <p className="text-[11px] font-black text-slate-200 uppercase tracking-widest mb-3 group-hover/stat:text-primary transition-colors italic">WEIGHT VAR</p>
                                <p className={cn(
                                  "text-5xl font-black tracking-tighter leading-none italic",
                                  report.summary.weightDelta <= 0 ? "text-primary text-glow-primary" : "text-amber-500"
                                )}>
                                  {report.summary.weightDelta > 0 ? "+" : ""}{report.summary.weightDelta} <span className="text-sm uppercase not-italic opacity-40">kg</span>
                                </p>
                             </div>
                          </div>
                       </div>

                       {/* Insights Grid */}
                       <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 py-12 border-t border-white/5">
                          <div className="lg:col-span-7 space-y-10">
                             <div className="flex items-center gap-4 border-l-4 border-primary pl-6">
                                <div className="p-3 bg-primary/10 border border-primary/20 rounded-2xl shadow-xl">
                                  <Zap className="w-6 h-6 text-primary" />
                                </div>
                                <span className="text-lg font-extrabold text-secondary lowercase tracking-tight italic opacity-90">Bio-Analysis Protocol</span>
                             </div>
                             <div className="grid gap-6">
                               {report.insights.map((insight, i) => (
                                 <motion.div 
                                   key={i} 
                                   initial={{ opacity: 0, x: -20 }}
                                   whileInView={{ opacity: 1, x: 0 }}
                                   viewport={{ once: true }}
                                   transition={{ duration: 0.5, delay: i * 0.1 }}
                                   className="flex gap-6 items-start p-8 bg-surface-high/50 border border-white/5 group/insight hover:bg-primary/5 hover:border-primary/20 transition-all duration-500 rounded-[36px] shadow-xl"
                                 >
                                    <div className="h-2 w-2 rounded-full bg-primary mt-3 shrink-0 opacity-20 group-hover/insight:opacity-100 group-hover/insight:scale-150 transition-all shadow-[0_0_10px_#10b981]" />
                                    <p className="text-lg font-bold text-slate-400 lowercase leading-relaxed italic group-hover:text-secondary transition-colors tracking-tight opacity-80 group-hover:opacity-100">{insight.toLowerCase()}</p>
                                 </motion.div>
                               ))}
                             </div>
                          </div>

                          <div className="lg:col-span-5 space-y-12">
                             <div className="space-y-8">
                               <div className="flex items-center gap-4 border-l-4 border-accent pl-6">
                                  <div className="p-3 bg-accent/10 border border-accent/20 rounded-2xl shadow-xl">
                                    <Award className="w-6 h-6 text-accent" />
                                  </div>
                                  <span className="text-lg font-extrabold text-secondary lowercase tracking-tight italic opacity-90">Achievement Milestones</span>
                               </div>
                               <div className="grid grid-cols-1 gap-4">
                                  {report.achievements.map((ach, idx) => (
                                    <motion.div 
                                      key={ach} 
                                      initial={{ opacity: 0, scale: 0.95 }}
                                      whileInView={{ opacity: 1, scale: 1 }}
                                      viewport={{ once: true }}
                                      transition={{ duration: 0.5, delay: idx * 0.1 }}
                                      className="p-6 bg-surface-high border border-white/5 rounded-[32px] flex items-center gap-5 hover:border-primary/20 hover:shadow-primary/5 transition-all duration-500 cursor-default group"
                                    >
                                       <div className="w-10 h-10 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center flex-shrink-0 group-hover:rotate-12 transition-transform shadow-xl">
                                          <CheckCircle2 className="w-5 h-5 text-primary" />
                                       </div>
                                       <span className="text-sm font-extrabold text-slate-400 lowercase tracking-tight italic leading-snug group-hover:text-secondary transition-colors">{ach.toLowerCase()}</span>
                                    </motion.div>
                                  ))}
                               </div>
                             </div>
                             
                             {/* Stats mini bar */}
                             <div className="pt-12 border-t border-white/5 flex justify-between items-end gap-10">
                                <div className="flex-1 group">
                                   <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-4 leading-none truncate italic">Energy Flux</p>
                                   <div className="flex items-baseline gap-2">
                                      <span className="text-5xl font-black text-secondary tracking-tighter leading-none italic group-hover:text-primary transition-colors">{report.summary.totalCalBurned.toLocaleString()}</span>
                                      <span className="text-[12px] font-black text-slate-400 uppercase tracking-widest italic">Kcal</span>
                                   </div>
                                </div>
                                <div className="text-right flex-1 group">
                                   <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-4 leading-none truncate italic">Mass Velocity</p>
                                   <div className="flex items-baseline gap-2 justify-end">
                                      <span className="text-5xl font-black text-secondary tracking-tighter leading-none italic group-hover:text-primary transition-colors">{Math.round(report.summary.avgSteps).toLocaleString()}</span>
                                      <span className="text-[12px] font-black text-slate-400 uppercase tracking-widest italic">Steps</span>
                                   </div>
                                </div>
                             </div>
                          </div>
                       </div>
                       
                       <div className="mt-12 pt-10 border-t border-white/5 flex justify-between items-center text-slate-700">
                          <div className="flex items-center gap-3">
                             <div className="w-5 h-5 opacity-20 border border-current rounded" />
                             <span className="text-[9px] font-black uppercase tracking-[0.4em] opacity-40">Protocol Signature: {report.id.slice(-16)}</span>
                          </div>
                          <span className="text-[9px] font-black uppercase tracking-[0.4em] italic opacity-20">System Core V9.1 // Verified Insight</span>
                       </div>
                    </div>
                  </Card>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        ) : (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="py-40 px-16 bg-surface-high/50 rounded-[80px] border border-white/5 flex flex-col items-center justify-center text-center max-w-3xl mx-auto shadow-[0_64px_128px_-12px_rgba(0,0,0,0.4)] relative overflow-hidden group"
          >
             <div className="absolute top-0 left-0 w-full h-full opacity-[0.02] pointer-events-none group-hover:opacity-[0.05] transition-opacity duration-1000">
                <BarChart3 className="w-full h-full scale-150" />
             </div>
             <div className="relative mb-12">
                <div className="w-40 h-40 bg-surface rounded-[48px] border border-white/10 flex items-center justify-center shadow-[0_32px_64px_-12px_rgba(16,185,129,0.1)] flex-shrink-0 animate-pulse group-hover:animate-none group-hover:scale-110 transition-transform duration-700">
                  <BarChart3 className="text-slate-800 w-20 h-20" />
                </div>
                <div className="absolute -bottom-4 -right-4 bg-surface-high p-5 rounded-full shadow-2xl border border-white/10">
                  <ShieldAlert className="text-amber-500/80 w-10 h-10 animate-pulse" />
                </div>
             </div>
             <h2 className="text-4xl font-extrabold text-secondary lowercase tracking-tighter mb-6 italic pr-4 pr-0 opacity-90">Insufficient Protocol Data</h2>
             <p className="text-lg text-slate-500 font-bold lowercase tracking-tight max-w-md leading-relaxed mb-16 italic px-8 opacity-80">
               our neural analytical engine requires a steady bio-stream of daily metrics to calibrate a professional performance baseline. continue your logs to initialize.
             </p>
             <Button onClick={() => handleGenerateReport("WEEKLY")} className="py-8 px-16 rounded-[32px] shadow-2xl shadow-primary/20 text-xl font-extrabold lowercase transition-all hover:px-24 duration-500 border-none">
               Sync Performance Vector
             </Button>
          </motion.div>
        )}
      </section>
      </AppScaffold>
    );
  };
