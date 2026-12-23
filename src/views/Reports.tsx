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
        console.error("Report generation failed:", e);
        setError(e.message || "Could not generate report");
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
        <h1 className="text-[20px] font-semibold text-secondary not-italic mb-2">
          Weekly & monthly reports
        </h1>
        <p className="text-[15px] text-slate-300 font-normal not-italic">Track your calorie adherence, steps, and progress over time.</p>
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
                <p className="text-red-500 font-semibold text-[15px] leading-none mb-2">Notice</p>
                <p className="text-slate-300 font-normal text-[15px] mt-2 leading-relaxed not-italic">
                  {error === "INSUFFICIENT_DATA_FOR_REPORT" 
                    ? "Log at least 3 days of meals or workouts to unlock your first report." 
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
           <h2 className="text-[20px] font-semibold text-secondary not-italic">Saved reports</h2>
           <span className="text-[13px] font-medium text-slate-400 not-italic">History</span>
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
                                <h4 className="text-[20px] font-semibold text-secondary leading-snug mb-2 not-italic">
                                  {report.period === "WEEKLY" ? "Weekly summary" : "Monthly summary"}
                                </h4>
                                <p className="text-[13px] text-slate-400 flex items-center gap-2 not-italic">
                                   {report.startDate} <span className="text-primary font-semibold">–</span> {report.endDate}
                                </p>
                             </div>
                          </div>
                          
                          <div className="flex items-center gap-8 bg-surface-high p-6 rounded-3xl shadow-2xl border border-white/5 backdrop-blur-xl">
                             <div className="text-center group/stat">
                                <p className="text-[13px] font-medium text-slate-300 mb-2 group-hover/stat:text-primary transition-colors not-italic">Consistency</p>
                                <p className="text-3xl font-bold text-secondary tracking-tight leading-none not-italic">{Math.round(report.summary.avgNutritionCompliance)}%</p>
                             </div>
                             <div className="w-px h-10 bg-white/10" />
                             <div className="text-center group/stat">
                                <p className="text-[13px] font-medium text-slate-300 mb-2 group-hover/stat:text-primary transition-colors not-italic">Weight change</p>
                                <p className={cn(
                                  "text-3xl font-bold tracking-tight leading-none not-italic",
                                  report.summary.weightDelta <= 0 ? "text-primary" : "text-amber-500"
                                )}>
                                  {report.summary.weightDelta > 0 ? "+" : ""}{report.summary.weightDelta} <span className="text-[13px] font-normal text-slate-400">kg</span>
                                </p>
                             </div>
                          </div>
                       </div>

                       {/* Insights Grid */}
                       <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 py-10 border-t border-white/5">
                          <div className="lg:col-span-7 space-y-6">
                             <div className="flex items-center gap-4 border-l-4 border-primary pl-5">
                                <div className="p-2.5 bg-primary/10 border border-primary/20 rounded-xl">
                                  <Zap className="w-5 h-5 text-primary" />
                                </div>
                                <span className="text-[16px] font-semibold text-secondary not-italic">Key insights</span>
                             </div>
                             <div className="grid gap-4">
                               {report.insights.map((insight, i) => (
                                 <motion.div 
                                   key={i} 
                                   initial={{ opacity: 0, x: -20 }}
                                   whileInView={{ opacity: 1, x: 0 }}
                                   viewport={{ once: true }}
                                   transition={{ duration: 0.5, delay: i * 0.1 }}
                                   className="flex gap-4 items-start p-5 bg-surface-high/50 border border-white/5 group/insight hover:bg-primary/5 hover:border-primary/20 transition-all duration-300 rounded-2xl"
                                 >
                                    <div className="h-2 w-2 rounded-full bg-primary mt-2 shrink-0" />
                                    <p className="text-[15px] text-slate-300 leading-relaxed not-italic">{insight}</p>
                                 </motion.div>
                               ))}
                             </div>
                          </div>

                          <div className="lg:col-span-5 space-y-8">
                             <div className="space-y-4">
                               <div className="flex items-center gap-4 border-l-4 border-accent pl-5">
                                  <div className="p-2.5 bg-accent/10 border border-accent/20 rounded-xl">
                                    <Award className="w-5 h-5 text-accent" />
                                  </div>
                                  <span className="text-[16px] font-semibold text-secondary not-italic">Milestones</span>
                               </div>
                               <div className="grid grid-cols-1 gap-3">
                                  {report.achievements.map((ach, idx) => (
                                    <motion.div 
                                      key={ach} 
                                      initial={{ opacity: 0, scale: 0.95 }}
                                      whileInView={{ opacity: 1, scale: 1 }}
                                      viewport={{ once: true }}
                                      transition={{ duration: 0.5, delay: idx * 0.1 }}
                                      className="p-4 bg-surface-high border border-white/5 rounded-2xl flex items-center gap-4 hover:border-primary/20 transition-all duration-300 cursor-default group"
                                    >
                                       <div className="w-9 h-9 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center flex-shrink-0">
                                          <CheckCircle2 className="w-4 h-4 text-primary" />
                                       </div>
                                       <span className="text-[15px] text-slate-300 leading-snug not-italic">{ach}</span>
                                    </motion.div>
                                  ))}
                               </div>
                             </div>
                             
                             {/* Stats mini bar */}
                             <div className="pt-8 border-t border-white/5 flex justify-between items-end gap-8">
                                <div className="flex-1 group">
                                   <p className="text-[13px] font-medium text-slate-400 mb-2 leading-none truncate not-italic">Calories burned</p>
                                   <div className="flex items-baseline gap-2">
                                      <span className="text-3xl font-bold text-secondary tracking-tight leading-none not-italic">{report.summary.totalCalBurned.toLocaleString()}</span>
                                      <span className="text-[13px] text-slate-400 not-italic">kcal</span>
                                   </div>
                                </div>
                                <div className="text-right flex-1 group">
                                   <p className="text-[13px] font-medium text-slate-400 mb-2 leading-none truncate not-italic">Average steps</p>
                                   <div className="flex items-baseline gap-2 justify-end">
                                      <span className="text-3xl font-bold text-secondary tracking-tight leading-none not-italic">{Math.round(report.summary.avgSteps).toLocaleString()}</span>
                                      <span className="text-[13px] text-slate-400 not-italic">steps</span>
                                   </div>
                                </div>
                             </div>
                          </div>
                       </div>
                       
                       <div className="mt-8 pt-6 border-t border-white/5 flex justify-between items-center text-slate-500">
                          <span className="text-[12px] not-italic">Report ID: {report.id.slice(-12)}</span>
                          <span className="text-[12px] not-italic">FittGenZ</span>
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
             <h2 className="text-[20px] font-semibold text-secondary mb-4 not-italic">Not enough data yet</h2>
             <p className="text-[15px] text-slate-400 font-normal max-w-md leading-relaxed mb-10 not-italic px-4">
               Keep logging your daily meals and workouts for a few days to generate your weekly report.
             </p>
             <Button onClick={() => handleGenerateReport("WEEKLY")} className="py-4 px-8 rounded-[24px] shadow-2xl shadow-primary/20 text-[15px] font-semibold border-none">
               Generate weekly report
             </Button>
          </motion.div>
        )}
      </section>
      </AppScaffold>
    );
  };
