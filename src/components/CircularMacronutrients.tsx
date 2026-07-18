import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { UserProfile } from "@/src/types";
import { Dumbbell, Zap, Flame, Sparkles, Sprout, Info } from "lucide-react";
import { cn } from "@/src/lib/utils";

interface CircularMacronutrientsProps {
  profile: UserProfile;
}

// Reusable Circular Ring for Individual Macro-Gauge
const CircularRing = ({
  percentage,
  color,
  bgColor,
  glowColor,
  size = 72,
  strokeWidth = 6,
  label,
  current,
  goal,
  unit = "g",
  icon: Icon,
  isActive,
  onHover,
}: {
  percentage: number;
  color: string;
  bgColor: string;
  glowColor: string;
  size?: number;
  strokeWidth?: number;
  label: string;
  current: number;
  goal: number;
  unit?: string;
  icon?: any;
  isActive: boolean;
  onHover: () => void;
}) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (Math.min(percentage, 100) / 100) * circumference;

  return (
    <div 
      onMouseEnter={onHover}
      className={cn(
        "flex flex-col items-center text-center p-3 rounded-2xl border transition-all duration-300 cursor-pointer relative overflow-hidden group/ring",
        isActive 
          ? "bg-surface-high/60 border-white/10 shadow-[0_4px_20px_rgba(255,255,255,0.02)]" 
          : "bg-transparent border-transparent hover:bg-surface-high/20"
      )}
    >
      <div className="relative" style={{ width: size, height: size }}>
        {/* Glow effect */}
        <div 
          className={cn(
            "absolute inset-0 rounded-full blur-md transition-opacity duration-300 pointer-events-none",
            isActive ? "opacity-15 animate-pulse" : "opacity-0 group-hover/ring:opacity-10"
          )} 
          style={{ backgroundColor: glowColor }}
        />
        <svg width={size} height={size} className="transform -rotate-90 relative z-10">
          {/* Background Track */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="transparent"
            stroke={bgColor}
            strokeWidth={strokeWidth}
          />
          {/* Active Progress */}
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="transparent"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset }}
            transition={{ duration: 1.2, ease: "easeOut" }}
            strokeLinecap="round"
          />
        </svg>
        {/* Center label */}
        <div className="absolute inset-0 flex flex-col items-center justify-center z-20">
          <span className="text-[10px] font-mono font-black text-white">{percentage}%</span>
        </div>
      </div>
      <div className="mt-2 text-center space-y-0.5">
        <div className="flex items-center justify-center gap-1">
          {Icon && <Icon className="w-3 h-3 opacity-80" style={{ color }} />}
          <span className="text-[9px] font-black uppercase tracking-wider text-slate-300 group-hover/ring:text-white transition-colors">
            {label}
          </span>
        </div>
        <div className="text-[10px] font-mono text-slate-400 italic">
          <span style={{ color }} className="font-bold">{Math.round(current)}</span>
          <span className="text-slate-600 text-[8px] mx-0.5">/</span>
          <span>{goal}{unit}</span>
        </div>
      </div>
    </div>
  );
};

// Triple concentric concentric SVG visualization (Apple Watch-like visual)
const TripleConcentricRings = ({
  proteinPct,
  carbsPct,
  fatsPct,
  proteinColor,
  carbsColor,
  fatsColor,
  size = 130,
  activeMacro,
  setActiveMacro,
}: {
  proteinPct: number;
  carbsPct: number;
  fatsPct: number;
  proteinColor: string;
  carbsColor: string;
  fatsColor: string;
  size?: number;
  activeMacro: string;
  setActiveMacro: (macro: string) => void;
}) => {
  const strokeWidth = 8;
  const gap = 3;
  
  // Outer circle (Protein)
  const r1 = size / 2 - strokeWidth;
  const c1 = 2 * Math.PI * r1;
  const o1 = c1 - (Math.min(proteinPct, 100) / 100) * c1;

  // Middle circle (Carbs)
  const r2 = r1 - strokeWidth - gap;
  const c2 = 2 * Math.PI * r2;
  const o2 = c2 - (Math.min(carbsPct, 100) / 100) * c2;

  // Inner circle (Fats)
  const r3 = r2 - strokeWidth - gap;
  const c3 = 2 * Math.PI * r3;
  const o3 = c3 - (Math.min(fatsPct, 100) / 100) * c3;

  const totalAvg = Math.round((proteinPct + carbsPct + fatsPct) / 3);

  return (
    <div className="relative flex items-center justify-center select-none" style={{ width: size, height: size }}>
      {/* Decorative Outer Rings */}
      <div className="absolute inset-[-4px] border border-white/[0.02] rounded-full pointer-events-none" />
      <div className="absolute inset-[-8px] border border-white/[0.01] rounded-full pointer-events-none" />
      
      <svg width={size} height={size} className="transform -rotate-90 relative z-10">
        {/* Track 1 (Protein) */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r1}
          fill="transparent"
          stroke="#1e293b"
          strokeWidth={strokeWidth}
          opacity={0.3}
          onClick={() => setActiveMacro("protein")}
          className="cursor-pointer hover:stroke-slate-700 transition-colors"
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r1}
          fill="transparent"
          stroke={proteinColor}
          strokeWidth={strokeWidth}
          strokeDasharray={c1}
          initial={{ strokeDashoffset: c1 }}
          animate={{ strokeDashoffset: o1 }}
          transition={{ duration: 1.2, ease: "easeOut" }}
          strokeLinecap="round"
          onClick={() => setActiveMacro("protein")}
          className={cn(
            "cursor-pointer transition-all duration-300",
            activeMacro === "protein" ? "stroke-[10px]" : "hover:stroke-[9px]"
          )}
        />

        {/* Track 2 (Carbs) */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r2}
          fill="transparent"
          stroke="#1e293b"
          strokeWidth={strokeWidth}
          opacity={0.3}
          onClick={() => setActiveMacro("carbs")}
          className="cursor-pointer hover:stroke-slate-700 transition-colors"
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r2}
          fill="transparent"
          stroke={carbsColor}
          strokeWidth={strokeWidth}
          strokeDasharray={c2}
          initial={{ strokeDashoffset: c2 }}
          animate={{ strokeDashoffset: o2 }}
          transition={{ duration: 1.2, ease: "easeOut", delay: 0.1 }}
          strokeLinecap="round"
          onClick={() => setActiveMacro("carbs")}
          className={cn(
            "cursor-pointer transition-all duration-300",
            activeMacro === "carbs" ? "stroke-[10px]" : "hover:stroke-[9px]"
          )}
        />

        {/* Track 3 (Fats) */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r3}
          fill="transparent"
          stroke="#1e293b"
          strokeWidth={strokeWidth}
          opacity={0.3}
          onClick={() => setActiveMacro("fats")}
          className="cursor-pointer hover:stroke-slate-700 transition-colors"
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r3}
          fill="transparent"
          stroke={fatsColor}
          strokeWidth={strokeWidth}
          strokeDasharray={c3}
          initial={{ strokeDashoffset: c3 }}
          animate={{ strokeDashoffset: o3 }}
          transition={{ duration: 1.2, ease: "easeOut", delay: 0.2 }}
          strokeLinecap="round"
          onClick={() => setActiveMacro("fats")}
          className={cn(
            "cursor-pointer transition-all duration-300",
            activeMacro === "fats" ? "stroke-[10px]" : "hover:stroke-[9px]"
          )}
        />
      </svg>
      
      {/* Visual motif in the center */}
      <div className="absolute inset-0 flex flex-col items-center justify-center z-20 pointer-events-none">
        <span className="text-[8px] font-black uppercase text-slate-500 tracking-[0.25em] leading-none mb-0.5">FUELS</span>
        <span className="text-sm font-mono font-black text-white italic tracking-tighter">{totalAvg}%</span>
      </div>
    </div>
  );
};

export const CircularMacronutrients = ({ profile }: CircularMacronutrientsProps) => {
  const [activeMacro, setActiveMacro] = useState<string>("protein");

  const goals = profile.dailyGoals || { protein: 140, carbs: 220, fats: 70, kcal: 2000 };
  const current = (profile.mealLogs || []).reduce((acc, log) => ({
    protein: acc.protein + (log.protein || 0),
    carbs: acc.carbs + (log.carbs || 0),
    fats: acc.fats + (log.fats || 0),
    kcal: acc.kcal + (log.kcal || 0),
  }), { protein: 0, carbs: 0, fats: 0, kcal: 0 });

  const proteinPct = Math.round((current.protein / goals.protein) * 100) || 0;
  const carbsPct = Math.round((current.carbs / goals.carbs) * 100) || 0;
  const fatsPct = Math.round((current.fats / goals.fats) * 100) || 0;

  const macroDetails: Record<string, {
    name: string;
    desc: string;
    cur: number;
    goal: number;
    pct: number;
    color: string;
    glow: string;
    icon: any;
    purpose: string;
  }> = {
    protein: {
      name: "Protein",
      desc: "Crucial for biological repair, tissue recovery, and lean muscle synchronization.",
      cur: current.protein,
      goal: goals.protein,
      pct: proteinPct,
      color: "#10B981", // primary
      glow: "rgba(16, 185, 129, 0.4)",
      icon: Dumbbell,
      purpose: "cellular structural reconstruction & nitrogen equilibrium"
    },
    carbs: {
      name: "Carbohydrates",
      desc: "Metabolic energy substrate. Replenishes hepatic and muscular glycogen levels.",
      cur: current.carbs,
      goal: goals.carbs,
      pct: carbsPct,
      color: "#3B82F6", // secondary
      glow: "rgba(59, 130, 246, 0.4)",
      icon: Zap,
      purpose: "glycogen synthesis & strategic cognitive glucose supply"
    },
    fats: {
      name: "Fats",
      desc: "Hormonal synthesis cofactors and essential protective barrier lipids.",
      cur: current.fats,
      goal: goals.fats,
      pct: fatsPct,
      color: "#F59E0B", // accent
      glow: "rgba(245, 158, 11, 0.4)",
      icon: Flame,
      purpose: "neural membrane integrity & lipidic endocrinological balance"
    }
  };

  const activeInfo = macroDetails[activeMacro];

  return (
    <div id="macro-circular-widget" className="w-full space-y-5">
      {/* Main visualization container */}
      <div className="flex flex-col md:flex-row items-center gap-6 p-4 bg-background/50 border border-white/5 rounded-2xl">
        {/* Concentric visualization column */}
        <div className="flex flex-col items-center justify-center md:border-r md:border-white/5 md:pr-6 shrink-0 py-2 w-full md:w-auto">
          <TripleConcentricRings 
            proteinPct={proteinPct}
            carbsPct={carbsPct}
            fatsPct={fatsPct}
            proteinColor="#10B981"
            carbsColor="#3B82F6"
            fatsColor="#F59E0B"
            activeMacro={activeMacro}
            setActiveMacro={setActiveMacro}
          />
          <div className="mt-3 flex items-center gap-3.5">
            <span className="text-[8px] font-black uppercase text-slate-500 tracking-wider flex items-center gap-1 cursor-pointer" onClick={() => setActiveMacro("protein")}>
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: "#10B981" }} /> PRO
            </span>
            <span className="text-[8px] font-black uppercase text-slate-500 tracking-wider flex items-center gap-1 cursor-pointer" onClick={() => setActiveMacro("carbs")}>
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: "#3B82F6" }} /> CHO
            </span>
            <span className="text-[8px] font-black uppercase text-slate-500 tracking-wider flex items-center gap-1 cursor-pointer" onClick={() => setActiveMacro("fats")}>
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: "#F59E0B" }} /> FAT
            </span>
          </div>
        </div>

        {/* Dynamic description column */}
        <div className="flex-1 min-w-0 space-y-2 md:space-y-3 w-full">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div 
                className="w-7 h-7 rounded-lg border flex items-center justify-center"
                style={{ borderColor: `${activeInfo.color}33`, backgroundColor: `${activeInfo.color}11`, color: activeInfo.color }}
              >
                <activeInfo.icon size={13} />
              </div>
              <h5 className="text-sm font-black italic tracking-tight lowercase text-white">
                {activeInfo.name} Status
              </h5>
            </div>
            <div 
              className="text-xs font-mono font-black italic"
              style={{ color: activeInfo.color }}
            >
              {activeInfo.pct}%
            </div>
          </div>
          
          <p className="text-[11px] text-slate-300 font-medium lowercase italic leading-relaxed">
            {activeInfo.desc}
          </p>

          <div className="border-t border-white/5 pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
            <span className="text-[8px] font-black uppercase tracking-widest text-slate-500 flex items-center gap-1">
              <Info className="w-2.5 h-2.5" /> {activeInfo.purpose}
            </span>
            <span className="text-[10px] font-mono text-slate-400">
              <strong style={{ color: activeInfo.color }} className="font-bold">{Math.round(activeInfo.cur)}g</strong> of {activeInfo.goal}g goal
            </span>
          </div>
        </div>
      </div>

      {/* Individual selectors side-by-side */}
      <div className="grid grid-cols-3 gap-2">
        <CircularRing
          percentage={proteinPct}
          color="#10B981"
          bgColor="rgba(16, 185, 129, 0.08)"
          glowColor="#10B981"
          label="Protein"
          current={current.protein}
          goal={goals.protein}
          icon={Dumbbell}
          isActive={activeMacro === "protein"}
          onHover={() => setActiveMacro("protein")}
        />
        <CircularRing
          percentage={carbsPct}
          color="#3B82F6"
          bgColor="rgba(59, 130, 246, 0.08)"
          glowColor="#3B82F6"
          label="Carbs"
          current={current.carbs}
          goal={goals.carbs}
          icon={Zap}
          isActive={activeMacro === "carbs"}
          onHover={() => setActiveMacro("carbs")}
        />
        <CircularRing
          percentage={fatsPct}
          color="#F59E0B"
          bgColor="rgba(245, 158, 11, 0.08)"
          glowColor="#F59E0B"
          label="Fats"
          current={current.fats}
          goal={goals.fats}
          icon={Flame}
          isActive={activeMacro === "fats"}
          onHover={() => setActiveMacro("fats")}
        />
      </div>

      {/* Calories Context Summary */}
      <div className="flex justify-between items-center bg-surface-high/20 px-4 py-2.5 rounded-xl border border-white/5 text-[10px] font-mono text-slate-400">
        <span className="flex items-center gap-1.5 font-bold uppercase tracking-wider text-slate-300">
          <Sparkles className="w-3 h-3 text-primary" /> Total Daily Ingestion
        </span>
        <span>
          <strong className="text-secondary font-bold">{Math.round(current.kcal)} kcal</strong> / {goals.kcal} kcal
        </span>
      </div>
    </div>
  );
};
