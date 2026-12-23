import React, { useState } from "react";
import { UserProfile, WeightLog } from "@/src/types";
import { Card } from "@/src/components/Card";
import { 
  XAxis, YAxis, Tooltip, ResponsiveContainer,
  AreaChart, Area, BarChart, Bar, Cell, Radar, RadarChart, PolarGrid, PolarAngleAxis, 
  PieChart, Pie, Line, ComposedChart, Legend
} from "recharts";
import { 
  Activity, TrendingUp, Calendar, Zap, Target, Award, Dumbbell, 
  Brain, ShieldCheck, Clock, ArrowUpRight, Flame, BarChart3, ChevronRight, CheckCircle2, Scale
} from "lucide-react";
import { Button } from "@/src/components/Button";
import { cn } from "@/src/lib/utils";
import { motion, AnimatePresence } from "motion/react";
import { AppScaffold } from "../components/AppScaffold";
import { RollingCaloricChart } from "@/src/components/RollingCaloricChart";
import { ThirtyDayTrendsChart } from "@/src/components/ThirtyDayTrendsChart";
import { ICONS } from "../constants";
import { DEMO_MILESTONES } from "@/src/data/demoProfile";

interface ProgressProps {
  profile: UserProfile;
  onUpdateProfile: (profile: UserProfile) => void;
  demoMode?: boolean;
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
  { subject: "Strength", A: 120, fullMark: 150 },
  { subject: "Focus", A: 98, fullMark: 150 },
  { subject: "Metabolism", A: 86, fullMark: 150 },
  { subject: "Cardio", A: 99, fullMark: 150 },
  { subject: "Flexibility", A: 85, fullMark: 150 },
];

export const Progress = ({ profile, onUpdateProfile, demoMode = false }: ProgressProps) => {
  const [activeZone, setActiveZone] = useState<"PHYSICAL" | "MENTAL" | "METABOLIC">("PHYSICAL");
  const [weightInput, setWeightInput] = useState<string>(profile.weight ? String(profile.weight) : "");

  const isDemoActive = Boolean(demoMode || profile.isDemo);
  const weightLogs = profile.weightLogs || [];
  const totalWorkouts = (profile.workouts || []).length;
  const totalActiveMins = (profile.workouts || []).reduce((acc, w) => acc + (w.duration || 0), 0);
  const totalMeals = (profile.mealLogs || []).length;

  const targetGoalWeight = profile.goal === "fat-loss"
    ? Math.max(40, Number((profile.weight - 2.5).toFixed(1)))
    : profile.goal === "muscle-gain"
    ? Number((profile.weight + 2.5).toFixed(1))
    : profile.weight;

  const chartWeightSeries = isDemoActive
    ? (weightLogs.length > 0
        ? weightLogs.map((w) => ({ date: w.date, weight: w.weight, goal: targetGoalWeight }))
        : weightData)
    : weightLogs.map((w) => ({ date: w.date, weight: w.weight, goal: targetGoalWeight }));

  const handleLogWeight = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const parsed = parseFloat(weightInput);
    if (!parsed || parsed <= 0) return;
    const now = new Date();
    const dateLabel = `${String(now.getMonth() + 1).padStart(2, "0")}/${String(now.getDate()).padStart(2, "0")}`;
    const entry: WeightLog = {
      id: `wt-${Date.now()}`,
      date: dateLabel,
      weight: Math.round(parsed * 10) / 10,
    };
    onUpdateProfile({
      ...profile,
      weight: entry.weight,
      weightLogs: [...weightLogs, entry],
    });
  };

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
        initial={{ opacity: 0, x: -20 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="flex flex-col md:flex-row justify-between items-start md:items-end border-l-4 border-primary pl-5 py-2 relative z-10 gap-4"
      >
        <div className="space-y-1 min-w-0 flex-1">
          <h1 className="text-[20px] font-semibold text-secondary tracking-tight leading-snug not-italic">
            Your progress
          </h1>
          <p className="text-[12px] text-slate-400 not-italic">Bio-Sync Studio</p>
          <p className="text-[15px] text-slate-300 max-w-md pt-1 leading-relaxed not-italic">
            Track your weight history, active streak, and weekly nutrition and workout summary.
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <div className="p-3.5 bg-surface-high border border-white/10 rounded-2xl shadow-lg">
            <span className="text-[13px] font-medium text-slate-400 block not-italic">
              Streak
            </span>
            <div className="text-[20px] font-bold text-primary tabular-nums not-italic">
              {profile.performance?.streak || 0} days
            </div>
          </div>
          <div className="p-3.5 bg-surface-high border border-white/10 rounded-2xl shadow-lg">
            <span className="text-[13px] font-medium text-slate-400 block not-italic">
              Weekly summary
            </span>
            <div className="text-[20px] font-bold text-secondary tabular-nums not-italic">
              {totalMeals} meals · {totalWorkouts} workouts
            </div>
          </div>
        </div>
      </motion.header>

      {/* Interactive 30-Day Trends Graph */}
      <ThirtyDayTrendsChart profile={profile} demoMode={isDemoActive} />

      {/* Zone Selectors */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="bg-surface-high/60 backdrop-blur-xl p-1.5 rounded-2xl flex flex-wrap gap-1.5 w-full md:w-fit shadow-xl border border-white/10"
      >
        {[
          { id: "PHYSICAL", label: "Physical", icon: Activity },
          { id: "MENTAL", label: "Mind & sleep", icon: Brain },
          { id: "METABOLIC", label: "Energy", icon: Flame },
        ].map((zone) => {
          const Icon = zone.icon;
          const isActive = activeZone === zone.id;
          return (
            <button
              key={zone.id}
              type="button"
              onClick={() => setActiveZone(zone.id as any)}
              className={cn(
                "flex items-center gap-2.5 px-4 py-2.5 rounded-xl transition-all duration-300 text-[13px] font-semibold not-italic",
                isActive
                  ? "bg-surface-highest text-secondary shadow-md border border-white/10"
                  : "text-slate-400 hover:text-secondary hover:bg-white/5"
              )}
            >
              <Icon className={cn("w-4 h-4 transition-all", isActive ? "text-primary" : "text-slate-400")} />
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
          transition={{ duration: 0.4 }}
          className="space-y-8"
        >
          {activeZone === "PHYSICAL" && (
              <div className="space-y-8">
                {/* Main Stats Row */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {[
                    {
                      icon: TrendingUp,
                      val: String(isDemoActive ? (weightLogs[weightLogs.length - 1]?.weight ?? profile.weight) : profile.weight || 0),
                      unit: "kg",
                      label: "Current weight",
                      color: "text-primary",
                      bg: "bg-surface-high",
                      cardBg: "bg-surface",
                    },
                    {
                      icon: Dumbbell,
                      val: isDemoActive ? "4,850" : String(totalWorkouts),
                      unit: isDemoActive ? "kg" : "sessions",
                      label: isDemoActive ? "Weekly volume" : "Workouts logged",
                      color: "text-secondary",
                      bg: "bg-surface-high",
                      cardBg: "bg-surface",
                    },
                    {
                      icon: Clock,
                      val: isDemoActive ? "210" : String(totalActiveMins),
                      unit: "min",
                      label: "Active minutes",
                      color: "text-accent",
                      bg: "bg-surface-high",
                      cardBg: "bg-surface",
                    },
                    {
                      icon: Target,
                      val: String(profile.dailyGoals.kcal),
                      unit: "kcal",
                      label: "Daily target",
                      color: "text-emerald-500",
                      bg: "bg-surface-high",
                      cardBg: "bg-surface",
                    },
                  ].map((stat, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.4, delay: i * 0.1 }}
                    >
                      <Card className={cn("p-5 border border-white/10 shadow-xl rounded-3xl flex flex-col justify-between hover:bg-surface-high transition-all min-h-[130px]", stat.cardBg)}>
                        <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center mb-3", stat.bg)}>
                          <stat.icon className={cn("w-5 h-5", stat.color)} />
                        </div>
                        <div>
                          <p className={cn("text-[20px] font-bold leading-none mb-1 tabular-nums not-italic", stat.color)}>
                            {stat.val} <span className="text-[13px] text-slate-400 font-medium">{stat.unit}</span>
                          </p>
                          <p className="text-[13px] font-medium text-slate-400 not-italic">{stat.label}</p>
                        </div>
                      </Card>
                    </motion.div>
                  ))}
                </div>

                <Card className="wellness-card p-6 md:p-8 bg-surface border border-white/10 shadow-xl overflow-hidden relative group rounded-3xl">
                  <div className="flex flex-col md:flex-row justify-between md:items-center gap-4 mb-6 relative z-10">
                     <div className="text-left border-l-4 border-primary pl-4">
                        <h3 className="text-[20px] font-semibold text-secondary leading-none not-italic">Weight progress</h3>
                        <p className="text-slate-400 text-[13px] mt-1 not-italic">Track your weigh-ins over time</p>
                     </div>
                     <form onSubmit={handleLogWeight} className="flex items-center gap-2">
                       <input
                         type="number"
                         step="0.1"
                         min="20"
                         max="350"
                         placeholder="kg"
                         value={weightInput}
                         onChange={(e) => setWeightInput(e.target.value)}
                         className="w-24 bg-background border border-white/10 rounded-xl px-3 py-2 text-[15px] font-medium text-white focus:border-primary focus:outline-none"
                       />
                       <Button type="submit" size="sm" className="px-4 py-2 rounded-xl font-semibold text-[13px]">
                         Log weight
                       </Button>
                     </form>
                  </div>

                  {chartWeightSeries.length === 0 ? (
                    <div className="py-16 px-4 rounded-2xl bg-background/40 border border-dashed border-white/10 text-center space-y-3">
                      <Scale className="w-10 h-10 text-primary/70 mx-auto" />
                      <p className="text-base font-bold text-slate-200">
                        Log your weight to see your graph.
                      </p>
                    </div>
                  ) : (
                    <div className="h-[280px] w-full relative z-10 mt-4">
                      <ResponsiveContainer width="100%" height="100%">
                        <ComposedChart data={chartWeightSeries}>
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
                            animationDuration={1200} 
                          />
                          <Line 
                            name="goal target"
                            type="monotone" 
                            dataKey="goal" 
                            stroke="#fbbf24" 
                            strokeWidth={2} 
                            strokeDasharray="5 5" 
                            dot={false}
                            animationDuration={1000}
                          />
                        </ComposedChart>
                      </ResponsiveContainer>
                    </div>
                  )}
                </Card>
              </div>
            )}

            {activeZone === "MENTAL" && (
              <motion.div className="space-y-12">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                   <Card className="wellness-card p-8 bg-surface border border-white/10 shadow-xl h-full rounded-3xl">
                      <div className="flex justify-between items-center mb-6">
                         <div className="text-left border-l-4 border-secondary pl-4">
                            <h3 className="text-[20px] font-semibold text-secondary not-italic">Recovery depth</h3>
                            <p className="text-slate-400 text-[13px] not-italic">Quality of sleep and rest periods</p>
                         </div>
                         <div className="w-12 h-12 rounded-2xl bg-surface-high border border-primary/40 flex items-center justify-center">
                            <Brain className="text-primary w-6 h-6" />
                         </div>
                      </div>
                      <div className="h-[220px] w-full">
                         <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={sleepData} layout="vertical" barSize={12}>
                               <XAxis type="number" hide />
                               <YAxis dataKey="name" type="category" stroke="#334155" fontSize={11} axisLine={false} tickLine={false} tick={{ fontWeight: 700, fill: '#94a3b8' }} width={40} />
                               <Tooltip
                                 cursor={{ fill: 'rgba(255,255,255,0.02)' }}
                                 contentStyle={{ backgroundColor: "#1e293b", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "16px" }}
                               />
                               <Bar dataKey="deep" stackId="a" fill="#10B981" radius={[10, 0, 0, 10]} />
                               <Bar dataKey="rem" stackId="a" fill="#F8FAFC" />
                               <Bar dataKey="light" stackId="a" fill="#1e293b" radius={[0, 10, 10, 0]} />
                            </BarChart>
                         </ResponsiveContainer>
                      </div>
                      <div className="mt-6 flex justify-center gap-6 text-[13px] font-semibold text-slate-400 not-italic">
                         <span className="flex items-center gap-2"><div className="w-2.5 h-2.5 rounded-full bg-primary" /> Deep</span>
                         <span className="flex items-center gap-2"><div className="w-2.5 h-2.5 rounded-full bg-secondary" /> REM</span>
                         <span className="flex items-center gap-2"><div className="w-2.5 h-2.5 rounded-full bg-surface-highest" /> Light</span>
                      </div>
                   </Card>

                   <Card className="wellness-card p-8 bg-surface border border-white/10 shadow-xl rounded-3xl">
                      <div className="flex justify-between items-center mb-6">
                         <div className="text-left border-l-4 border-accent pl-4">
                            <h3 className="text-[20px] font-semibold text-secondary not-italic">Energy profile</h3>
                            <p className="text-slate-400 text-[13px] not-italic">Balance of output and recovery</p>
                         </div>
                         <div className="w-12 h-12 rounded-2xl bg-accent/10 border border-accent/20 flex items-center justify-center">
                            <Zap className="text-accent w-6 h-6" />
                         </div>
                      </div>
                      <div className="h-[220px] w-full flex items-center justify-center">
                         <ResponsiveContainer width="100%" height="100%">
                            <RadarChart cx="50%" cy="50%" outerRadius="80%" data={muscleFocusData}>
                              <PolarGrid stroke="#1e293b" />
                              <PolarAngleAxis dataKey="subject" tick={{ fill: "#94a3b8", fontSize: 11, fontWeight: 600 }} />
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
                 <RollingCaloricChart profile={profile} demoMode={isDemoActive} />

                 <Card className="wellness-card p-8 bg-surface border border-white/10 shadow-xl rounded-3xl">
                    <div className="flex justify-between items-center mb-6">
                       <div className="text-left border-l-4 border-primary pl-4">
                          <h3 className="text-[20px] font-semibold text-secondary not-italic">Macro split</h3>
                          <p className="text-slate-400 text-[13px] not-italic">Balanced macro distribution</p>
                       </div>
                       <div className="w-12 h-12 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center">
                          <Flame className="text-primary w-6 h-6" />
                       </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                       <div className="h-[240px] w-full">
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
                                  animationDuration={1200}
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
                       <div className="space-y-3">
                          {macroDistribution.map(m => (
                             <div key={m.name} className="flex justify-between items-center bg-surface-high/50 border border-white/5 p-4 rounded-2xl">
                                <div className="flex items-center gap-3">
                                   <div className="w-3.5 h-3.5 rounded-full" style={{ backgroundColor: m.color }} />
                                   <span className="text-[15px] font-medium text-secondary">{m.name.charAt(0) + m.name.slice(1).toLowerCase()}</span>
                                </div>
                                <span className={cn("text-[18px] font-bold not-italic", m.name === 'PROTEIN' ? 'text-primary' : 'text-slate-300')}>{m.value}%</span>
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
      <section className="space-y-4">
        <h3 className="text-[20px] font-semibold text-secondary flex items-center gap-4 not-italic">
           Milestones <div className="flex-1 h-px bg-white/10" />
        </h3>
        {isDemoActive ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {DEMO_MILESTONES.map((m, i) => {
              const IconComp = m.tag === "Strength" ? TrendingUp : m.tag === "Rest" ? Brain : Zap;
              const color = m.tag === "Strength" ? "text-primary" : m.tag === "Rest" ? "text-secondary" : "text-accent";
              return (
                <Card
                  key={i}
                  className={cn(
                    "p-6 bg-surface border border-white/10 shadow-xl flex flex-col items-center text-center rounded-3xl",
                    m.completed ? "hover:bg-surface-high transition-colors" : "opacity-50"
                  )}
                >
                  <div className="w-12 h-12 rounded-xl border border-white/10 bg-surface-high flex items-center justify-center mb-3">
                    <IconComp className={cn("w-6 h-6", color)} />
                  </div>
                  <p className="text-[13px] font-medium text-slate-400 mb-1 not-italic">{m.tag}</p>
                  <h4 className="text-[16px] font-semibold text-secondary leading-snug mb-3 not-italic">{m.title}</h4>
                  {m.completed ? (
                    <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
                      <CheckCircle2 className="text-black w-4 h-4" />
                    </div>
                  ) : (
                    <div className="h-1.5 w-24 bg-background rounded-full overflow-hidden border border-white/5">
                      <div className="h-full w-2/3 bg-secondary rounded-full" />
                    </div>
                  )}
                </Card>
              );
            })}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { tag: "Nutrition", title: totalMeals > 0 ? `${totalMeals} meal${totalMeals === 1 ? "" : "s"} logged` : "Log your first meal", icon: Zap, color: "text-primary", completed: totalMeals > 0 },
              { tag: "Training", title: totalWorkouts > 0 ? `${totalWorkouts} workout${totalWorkouts === 1 ? "" : "s"} logged` : "Log your first workout", icon: Dumbbell, color: "text-secondary", completed: totalWorkouts > 0 },
              { tag: "Weight", title: weightLogs.length > 0 ? `${weightLogs.length} weigh-in${weightLogs.length === 1 ? "" : "s"} saved` : "Log your weight to start", icon: Scale, color: "text-accent", completed: weightLogs.length > 0 },
            ].map((m, i) => (
              <Card
                key={i}
                className={cn(
                  "p-6 bg-surface border border-white/10 shadow-xl flex flex-col items-center text-center rounded-3xl",
                  m.completed ? "border-primary/25" : "opacity-70"
                )}
              >
                <div className="w-12 h-12 rounded-xl border border-white/10 bg-surface-high flex items-center justify-center mb-3">
                  <m.icon className={cn("w-6 h-6", m.color)} />
                </div>
                <p className="text-[13px] font-medium text-slate-400 mb-1 not-italic">{m.tag}</p>
                <h4 className="text-[16px] font-semibold text-secondary leading-snug mb-3 not-italic">{m.title}</h4>
                {m.completed ? (
                  <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
                    <CheckCircle2 className="text-black w-4 h-4" />
                  </div>
                ) : (
                  <span className="text-[13px] font-medium text-slate-400">Pending</span>
                )}
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* CTA */}
      <Card className="wellness-card p-6 md:p-10 bg-surface border border-white/10 shadow-xl relative overflow-hidden rounded-3xl">
         <div className="relative z-10 text-center space-y-4">
            <h3 className="text-[20px] font-semibold text-secondary not-italic">Keep going</h3>
            <p className="text-slate-300 max-w-xl mx-auto text-[15px] leading-relaxed not-italic">
               Log your meals, workouts, and weekly weigh-ins to track your steady progress.
            </p>
         </div>
      </Card>
    </AppScaffold>
  );
};

