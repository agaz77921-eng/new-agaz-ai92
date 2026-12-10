import React, { useState } from "react";
import { UserProfile } from "@/src/types";
import { Card } from "@/src/components/Card";
import { 
  XAxis, YAxis, Tooltip, ResponsiveContainer,
  AreaChart, Area, BarChart, Bar, Cell, Radar, RadarChart, PolarGrid, PolarAngleAxis, 
  PieChart, Pie, Line, ComposedChart, Legend
} from "recharts";
import { 
  Activity, TrendingUp, Calendar, Zap, Target, Award, Dumbbell, 
  Brain, ShieldCheck, Clock, ArrowUpRight, Flame, BarChart3, ChevronRight, CheckCircle2
} from "lucide-react";
import { Button } from "@/src/components/Button";
import { cn } from "@/src/lib/utils";
import { motion, AnimatePresence } from "motion/react";
import { generateReport } from "@/src/services/trackingService";
import { AppScaffold } from "../components/AppScaffold";
import { RollingCaloricChart } from "@/src/components/RollingCaloricChart";
import { ThirtyDayTrendsChart } from "@/src/components/ThirtyDayTrendsChart";
import { ICONS } from "../constants";

interface ProgressProps {
  profile: UserProfile;
  onUpdateProfile: (profile: UserProfile) => void;
}

const weightData = [
  { date: "04/01", weight: 82.5, goal: 78 },
  { date: "04/08", weight: 81.8, goal: 78 },
  { date: "04/15", weight: 81.2, goal: 78 },
  { date: "04/22", weight: 80.5, goal: 78 },
  { date: "04/29", weight: 79.8, goal: 78 },
  { date: "05/06", weight: 79.2, goal: 78 },
];

const sleepData = [
  { name: "MON", rem: 20, deep: 40, light: 40 },
  { name: "TUE", rem: 15, deep: 35, light: 50 },
  { name: "WED", rem: 25, deep: 45, light: 30 },
  { name: "THU", rem: 30, deep: 30, light: 40 },
  { name: "FRI", rem: 20, deep: 50, light: 30 },
  { name: "SAT", rem: 10, deep: 40, light: 50 },
  { name: "SUN", rem: 25, deep: 55, light: 20 },
];

const macroDistribution = [
  { name: "PROTEIN", value: 40, color: "#4AFF70" },
  { name: "CARBS", value: 35, color: "#FFFFFF" },
  { name: "FATS", value: 25, color: "#9EF5C1" },
];

const muscleFocusData = [
  { subject: "PHYSICAL_POWER", A: 120, fullMark: 150 },
  { subject: "NEURAL_SYNC", A: 98, fullMark: 150 },
  { subject: "METABOLIC_FLUX", A: 86, fullMark: 150 },
  { subject: "VO2_DENSITY", A: 99, fullMark: 150 },
  { subject: "FLEX_RANGE", A: 85, fullMark: 150 },
];

export const Progress = ({ profile, onUpdateProfile }: ProgressProps) => {
  const [activeZone, setActiveZone] = useState<"PHYSICAL" | "MENTAL" | "METABOLIC">("PHYSICAL");
  const [isSyncing, setIsSyncing] = useState(false);

  return (
    <AppScaffold className="pb-32 relative">
      {/* Journey Background Mesh & Image */}
      <div className="fixed inset-0 -z-30 overflow-hidden pointer-events-none">
        <div className="absolute inset-0 opacity-[0.15] transition-opacity duration-1000">
          <img 
            src="https://images.unsplash.com/photo-1540206351-d6465b3ac5c1?q=80&w=2000&auto=format&fit=crop" 
            className="w-full h-full object-cover grayscale brightness-[0.4] contrast-125" 
            alt="progress-bg" 
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/90 to-transparent" />
        </div>
        
        <div className="absolute top-[-10%] right-[-10%] w-[50%] h-[50%] bg-primary/20 blur-[120px] rounded-full animate-pulse" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] bg-secondary/10 blur-[120px] rounded-full" />

        {/* Neural Circuit Overlays */}
        <div className="absolute top-[20%] left-[5%] opacity-[0.03] text-primary -rotate-12 scale-150">
           <Brain className="w-96 h-96" />
        </div>

        <svg className="absolute inset-0 w-full h-full opacity-[0.05]" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="grid-progress-v2" width="60" height="60" patternUnits="userSpaceOnUse">
              <path d="M 60 0 L 0 0 0 60" fill="none" stroke="currentColor" strokeWidth="0.5" />
              <circle cx="30" cy="30" r="1" fill="currentColor" fillOpacity="0.2" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid-progress-v2)" />
        </svg>
      </div>

      <motion.header 
        initial={{ opacity: 0, x: -30 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
        className="flex flex-col md:flex-row justify-between items-start md:items-end border-l-[12px] border-primary pl-8 py-4 relative z-10"
      >
        <div className="space-y-4 min-w-0 flex-1">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-primary/10 text-primary rounded-full border border-primary/20">
             <TrendingUp size={ICONS.tiny} className="w-3 h-3 md:w-4 md:h-4 animate-bounce" />
             <span className="text-label-sm !text-[8px] font-black uppercase tracking-widest italic">Matrix Synchronized</span>
          </div>
          <h1 className="text-display-lg font-black text-secondary lowercase tracking-tighter leading-[1.1] md:leading-[0.8] italic">
            bio-sync <span className="text-primary italic">matrix</span>
          </h1>
          <p className="text-body-md text-slate-400 font-bold lowercase tracking-tight max-w-md italic leading-tight">
             Calibrated evolution mapping. Your physical and neural journey visualized through the <span className="text-primary italic">Elisarmosi</span> protocol.
          </p>
        </div>
        <div className="text-right mt-6 md:mt-0 shrink-0">
           <div className="p-4 bg-surface-high border border-white/5 rounded-2xl shadow-2xl backdrop-blur-md">
             <span className="text-label-sm !text-[7px] font-black text-slate-500 uppercase tracking-widest block mb-2 italic">Neural Load Efficiency</span>
             <div className="flex items-center gap-3">
               <div className="text-headline-lg font-black text-secondary italic">98.4<span className="text-xs text-primary">%</span></div>
               <div className="w-12 h-6 bg-background rounded-full overflow-hidden border border-white/5 p-1">
                 <motion.div initial={{width:0}} animate={{width:"98%"}} className="h-full bg-primary rounded-full shadow-[0_0_8px_#10b981]" />
               </div>
             </div>
           </div>
        </div>
      </motion.header>

      {/* Interactive 30-Day Biometric & Caloric & Micronutrient Trends Graph */}
      <ThirtyDayTrendsChart profile={profile} />

      {/* Zone Selectors */}
      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6, delay: 0.1 }}
        className="bg-surface-high/50 backdrop-blur-xl p-1.5 rounded-2xl flex flex-wrap gap-1.5 w-full md:w-fit shadow-2xl border border-white/5"
      >
        {[
          { id: "PHYSICAL", label: "physical.matrix", icon: Activity },
          { id: "MENTAL", label: "neural.state", icon: Brain },
          { id: "METABOLIC", label: "energy.flux", icon: Flame },
        ].map((zone) => {
          const Icon = zone.icon;
          const isActive = activeZone === zone.id;
          return (
            <button
              key={zone.id}
              onClick={() => setActiveZone(zone.id as any)}
              className={cn(
                "flex items-center gap-3 px-5 py-3 rounded-xl transition-all duration-500 text-[10px] font-black lowercase tracking-tight",
                isActive 
                  ? "bg-surface-highest text-secondary shadow-xl border border-white/10" 
                  : "text-slate-600 hover:text-secondary hover:bg-white/5"
              )}
            >
              <Icon className={cn("w-4 h-4 transition-all duration-500", isActive ? "text-primary scale-110" : "text-slate-800")} />
              <span>{zone.label}</span>
            </button>
          );
        })}
      </motion.div>

      <AnimatePresence mode="wait">
        <motion.div 
          key={activeZone} 
          initial={{ opacity: 0, y: 20 }} 
          animate={{ opacity: 1, y: 0 }} 
          exit={{ opacity: 0, y: -20 }} 
          transition={{ duration: 0.5, ease: "circOut" }}
          className="space-y-12"
        >
          {activeZone === "PHYSICAL" && (
              <div className="space-y-8">
                {/* Main Stats Row */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {[
                    { icon: TrendingUp, val: "79.2", unit: "kg", label: "current weight", color: "text-primary", bg: "bg-surface-high", cardBg: "bg-surface" },
                    { icon: Dumbbell, val: "4,850", unit: "kg", label: "weekly volume", color: "text-secondary", bg: "bg-surface-high", cardBg: "bg-surface" },
                    { icon: Clock, val: "210", unit: "min", label: "active minutes", color: "text-accent", bg: "bg-surface-high", cardBg: "bg-surface" },
                    { icon: Target, val: "-2.5", unit: "kg", label: "to target", color: "text-emerald-500", bg: "bg-surface-high", cardBg: "bg-surface" },
                  ].map((stat, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.4, delay: i * 0.1 }}
                    >
                      <Card className={cn("p-6 border border-white/5 shadow-2xl rounded-3xl flex flex-col justify-between hover:bg-surface-high transition-all duration-500 min-h-[140px]", stat.cardBg)}>
                        <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center mb-4 transition-all shadow-inner", stat.bg)}>
                          <stat.icon className={cn("w-5 h-5", stat.color)} />
                        </div>
                        <div>
                          <p className={cn("text-2xl font-black tracking-tighter leading-none mb-1 italic", stat.color)}>
                            {stat.val} <span className="text-[8px] text-slate-400 uppercase tracking-widest leading-none block mt-1 italic font-bold">{stat.unit}</span>
                          </p>
                          <p className="text-[7px] font-black uppercase tracking-widest text-slate-700 italic">{stat.label}</p>
                        </div>
                      </Card>
                    </motion.div>
                  ))}
                </div>

                <Card className="wellness-card p-8 bg-surface border border-white/5 shadow-2xl overflow-hidden relative group rounded-3xl">
                  <div className="absolute top-0 right-0 p-8 opacity-[0.02] text-secondary pointer-events-none group-hover:scale-110 transition-transform duration-1000">
                    <TrendingUp className="w-48 h-48" />
                  </div>
                  <div className="flex flex-col md:flex-row justify-between md:items-center gap-6 mb-8 relative z-10">
                     <div className="text-left border-l-[6px] border-primary pl-4">
                        <h3 className="text-xl font-black text-secondary lowercase tracking-tighter italic leading-none">biometric mass sync</h3>
                        <p className="text-slate-600 text-[10px] font-bold lowercase tracking-tight mt-1">linear progression vs goal targets</p>
                     </div>
                     <div className="flex gap-4">
                       <div className="flex items-center gap-2">
                         <div className="w-2 h-2 rounded-full bg-primary shadow-lg shadow-primary/40 animate-pulse" />
                         <span className="text-[8px] font-black text-slate-800 uppercase tracking-widest italic">active metrics</span>
                       </div>
                     </div>
                  </div>
                  <div className="h-[280px] w-full relative z-10 mt-4">
                    <ResponsiveContainer width="100%" height="100%">
                      <ComposedChart data={weightData}>
                        <defs>
                          <linearGradient id="colorWeight" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#10B981" stopOpacity={0.2}/>
                            <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <XAxis 
                          dataKey="date" 
                          stroke="#64748b" 
                          fontSize={10} 
                          tickLine={false} 
                          axisLine={false} 
                          tick={{ fill: "#64748b", fontWeight: 700 }} 
                          dy={10} 
                        />
                        <YAxis 
                          domain={["dataMin - 2", "dataMax + 2"]} 
                          stroke="#64748b"
                          fontSize={10}
                          tickLine={false}
                          axisLine={false}
                          tick={{ fill: "#64748b", fontWeight: 700 }}
                        />
                        <Tooltip 
                          contentStyle={{ 
                            backgroundColor: "#0f172a", 
                            border: "1px solid rgba(255,255,255,0.1)", 
                            borderRadius: "12px", 
                            padding: "12px", 
                            boxShadow: "0 20px 25px -5px rgb(0 0 0 / 0.1)" 
                          }}
                          itemStyle={{ fontWeight: 800, fontSize: "11px" }}
                          labelStyle={{ fontWeight: 900, color: "#94a3b8", marginBottom: "4px", fontSize: "10px", textTransform: 'uppercase' }}
                        />
                        <Legend 
                          verticalAlign="top" 
                          align="right" 
                          height={36}
                          iconType="circle"
                          formatter={(value) => <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 mr-4 italic">{value}</span>}
                        />
                        <Area 
                          name="actual weight"
                          type="monotone" 
                          dataKey="weight" 
                          stroke="#10B981" 
                          strokeWidth={3} 
                          fillOpacity={1} 
                          fill="url(#colorWeight)" 
                          animationDuration={2000} 
                        />
                        <Line 
                          name="goal target"
                          type="monotone" 
                          dataKey="goal" 
                          stroke="#fbbf24" 
                          strokeWidth={2} 
                          strokeDasharray="5 5" 
                          dot={false}
                          animationDuration={1500}
                        />
                      </ComposedChart>
                    </ResponsiveContainer>
                  </div>
                </Card>
              </div>
            )}

            {activeZone === "MENTAL" && (
              <motion.div className="space-y-12">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                   <Card className="wellness-card p-10 bg-surface border border-white/5 shadow-2xl h-full rounded-[48px]">
                      <div className="flex justify-between items-center mb-8">
                         <div className="text-left border-l-8 border-secondary pl-5">
                            <h3 className="text-2xl font-extrabold text-secondary lowercase tracking-tighter italic">Recovery Depth</h3>
                            <p className="text-slate-500 text-sm font-bold opacity-80">Quality of sleep and restorative periods</p>
                         </div>
                         <div className="w-16 h-16 rounded-3xl bg-surface-high border-2 border-primary/50 flex items-center justify-center shadow-[0_0_30px_rgba(0,255,148,0.4)] animate-float">
                            <Brain className="text-primary w-10 h-10 drop-shadow-[0_0_15px_rgba(0,255,148,0.8)]" />
                         </div>
                      </div>
                      <div className="h-[220px] w-full">
                         <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={sleepData} layout="vertical" barSize={12}>
                               <XAxis type="number" hide />
                               <YAxis dataKey="name" type="category" stroke="#334155" fontSize={10} axisLine={false} tickLine={false} tick={{ fontWeight: 800, fill: '#64748b' }} width={40} />
                               <Tooltip 
                                 cursor={{ fill: 'rgba(255,255,255,0.02)' }}
                                 contentStyle={{ backgroundColor: "#1e293b", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "24px", boxShadow: "0 20px 40px -10px rgba(0,0,0,0.5)" }}
                               />
                               <Bar dataKey="deep" stackId="a" fill="#10B981" radius={[10, 0, 0, 10]} />
                               <Bar dataKey="rem" stackId="a" fill="#F8FAFC" />
                               <Bar dataKey="light" stackId="a" fill="#1e293b" radius={[0, 10, 10, 0]} />
                            </BarChart>
                         </ResponsiveContainer>
                      </div>
                      <div className="mt-8 flex justify-center gap-6 text-[10px] font-extrabold uppercase tracking-[0.2em] text-slate-700 italic">
                         <span className="flex items-center gap-2"><div className="w-2.5 h-2.5 rounded-full bg-primary shadow-[0_0_8px_#10b981]" /> DEEP</span>
                         <span className="flex items-center gap-2"><div className="w-2.5 h-2.5 rounded-full bg-secondary shadow-[0_0_8px_#ffffff]" /> REM</span>
                         <span className="flex items-center gap-2"><div className="w-2.5 h-2.5 rounded-full bg-surface-highest" /> LIGHT</span>
                      </div>
                   </Card>

                   <Card className="wellness-card p-10 bg-surface border border-white/5 shadow-2xl rounded-[48px]">
                      <div className="flex justify-between items-center mb-8">
                         <div className="text-left border-l-8 border-accent pl-5">
                            <h3 className="text-2xl font-extrabold text-secondary lowercase tracking-tighter italic">Energy Profile</h3>
                            <p className="text-slate-500 text-sm font-bold opacity-80">Holistic balance of output and resilience</p>
                         </div>
                         <div className="w-14 h-14 rounded-2xl bg-accent/10 border border-accent/20 flex items-center justify-center shadow-xl">
                            <Zap className="text-accent w-7 h-7" />
                         </div>
                      </div>
                      <div className="h-[220px] w-full flex items-center justify-center">
                         <ResponsiveContainer width="100%" height="100%">
                            <RadarChart cx="50%" cy="50%" outerRadius="80%" data={muscleFocusData}>
                              <PolarGrid stroke="#1e293b" />
                              <PolarAngleAxis dataKey="subject" tick={{ fill: "#64748b", fontSize: 9, fontWeight: 800, style: { textTransform: 'lowercase' } }} />
                              <Radar name="Wellness" dataKey="A" stroke="#10B981" fill="#10B981" fillOpacity={0.3} />
                            </RadarChart>
                         </ResponsiveContainer>
                      </div>
                   </Card>
                </div>
              </motion.div>
            )}

            {activeZone === "METABOLIC" && (
              <motion.div className="space-y-8">
                 {/* 7-Day Rolling Caloric Average Chart */}
                 <RollingCaloricChart profile={profile} />

                 <Card className="wellness-card p-10 bg-surface border border-white/5 shadow-2xl rounded-[48px]">
                    <div className="flex justify-between items-center mb-8">
                       <div className="text-left border-l-8 border-primary pl-5">
                          <h3 className="text-2xl font-extrabold text-secondary lowercase tracking-tighter italic">Nutrient Allocation</h3>
                          <p className="text-slate-500 text-sm font-bold opacity-80">Balanced macro distribution for peak efficiency</p>
                       </div>
                       <div className="w-14 h-14 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center shadow-xl">
                          <Flame className="text-primary w-7 h-7" />
                       </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
                       <div className="h-[250px] w-full">
                          <ResponsiveContainer width="100%" height="100%">
                             <PieChart>
                                <Pie
                                  data={macroDistribution}
                                  cx="50%"
                                  cy="50%"
                                  innerRadius={70}
                                  outerRadius={100}
                                  paddingAngle={8}
                                  dataKey="value"
                                  animationDuration={1500}
                                >
                                  {macroDistribution.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
                                  ))}
                                </Pie>
                                <Tooltip 
                                  contentStyle={{ backgroundColor: "#1e293b", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "16px", color: '#fff' }}
                                />
                             </PieChart>
                          </ResponsiveContainer>
                       </div>
                       <div className="space-y-4">
                          {macroDistribution.map(m => (
                             <div key={m.name} className="flex justify-between items-center bg-surface-high/50 border border-white/5 p-5 rounded-[28px] hover:bg-surface-high transition-colors shadow-xl">
                                <div className="flex items-center gap-4">
                                   <div className="w-3.5 h-3.5 rounded-full shadow-[0_0_10px_currentColor]" style={{ backgroundColor: m.color, color: m.color }} />
                                   <span className="text-sm font-extrabold lowercase text-secondary tracking-tight">{m.name}</span>
                                </div>
                                <span className={cn("text-xl font-black italic", m.name === 'PROTEIN' ? 'text-primary' : 'text-slate-600')}>{m.value}%</span>
                             </div>
                          ))}
                       </div>
                    </div>
                 </Card>
              </motion.div>
            )}
          </motion.div>
      </AnimatePresence>

      {/* Achievement / Milestones System */}
      <section className="space-y-6">
        <h3 className="text-[8px] font-black text-slate-800 uppercase tracking-widest flex items-center gap-4 italic opacity-60">
           Recent Achievements <div className="flex-1 h-px bg-white/5" />
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { tag: "Strength", title: "100kg Squat reached", date: "COMPLETED", icon: TrendingUp, color: "text-primary", bg: "bg-surface-high", completed: true },
            { tag: "Rest", title: "8h Sleep streak", date: "ACTIVE", icon: Brain, color: "text-secondary", bg: "bg-surface-high", completed: false },
            { tag: "Nutrition", title: "7-Day clean eating", date: "COMPLETED", icon: Zap, color: "text-accent", bg: "bg-surface-high", completed: true },
          ].map((m, i) => (
            <Card 
              key={i} 
              className={cn(
                "p-6 bg-surface border border-white/5 shadow-2xl flex flex-col items-center text-center group transition-all rounded-3xl",
                m.completed ? "hover:bg-surface-high transition-colors" : "opacity-30 grayscale saturate-0"
              )}
            >
              <div className={cn("w-12 h-12 rounded-xl border border-white/10 flex items-center justify-center mb-4 transition-all duration-500", m.bg)}>
                <m.icon className={cn("w-6 h-6", m.color)} />
              </div>
              <p className="text-[7px] font-black uppercase tracking-widest text-slate-800 mb-1 italic">{m.tag}</p>
              <h4 className="text-base font-black text-secondary lowercase tracking-tighter italic leading-none mb-4">{m.title}</h4>
              
              {m.completed ? (
                <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center shadow-[0_0_15px_rgba(16,185,129,0.2)]">
                  <CheckCircle2 className="text-black w-4 h-4" />
                </div>
              ) : (
                <div className="h-1.5 w-24 bg-background rounded-full overflow-hidden border border-white/5">
                   <motion.div 
                     initial={{ width: 0 }}
                     whileInView={{ width: "65%" }}
                     className="h-full bg-secondary rounded-full" 
                   />
                </div>
              )}
            </Card>
          ))}
        </div>
      </section>

      {/* CTA For Engagement */}
      <Card className="wellness-card p-8 md:p-16 bg-surface border border-white/5 shadow-[0_64px_128px_-12px_rgba(0,0,0,0.8)] relative overflow-hidden group mt-8 md:mt-16 rounded-[40px] md:rounded-[64px]">
         <div className="absolute top-0 right-0 p-4 opacity-[0.05] text-secondary pointer-events-none group-hover:scale-125 transition-transform duration-1000">
           <Activity size={320} className="md:w-96 md:h-96" />
         </div>
         <div className="relative z-10 text-center space-y-4 md:space-y-8">
            <h3 className="text-headline-lg font-black text-secondary lowercase tracking-tighter italic leading-[1.1] md:leading-none"><span className="text-primary text-glow-primary">Ready</span> for your next breakthrough?</h3>
            <p className="text-slate-500 font-bold max-w-2xl mx-auto text-label-lg md:text-body-md lowercase leading-relaxed opacity-80 italic">
               Sync your daily performance metrics to see how your body responds to your evolving routine. Calibrate for peak human performance.
            </p>
            <div className="flex justify-center pt-4 md:pt-6">
              <Button size="xl" className="w-full md:w-auto px-8 md:px-16 py-4 md:py-7 rounded-2xl md:rounded-[32px] text-white shadow-2xl shadow-primary/20 bg-primary hover:bg-primary-dark border-none text-label-lg font-black italic tracking-tighter transition-all hover:md:px-20">
                 Sync Life Stats <ArrowUpRight size={ICONS.standard} className="w-4 h-4 md:w-6 md:h-6 ml-2 md:ml-4 animate-bounce" />
              </Button>
            </div>
         </div>
      </Card>
    </AppScaffold>
  );
};

