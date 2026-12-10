import React from 'react';
import { Flame, Target, Sparkles, CheckCircle2, AlertCircle, RefreshCw, SlidersHorizontal, Scale, Zap } from 'lucide-react';
import { cn } from '@/src/lib/utils';

interface MacroGoalFilterCardProps {
  consumed: { kcal: number; protein: number; carbs: number; fats: number };
  targetGoals: { kcal: number; protein: number; carbs: number; fats: number };
  remaining: { kcal: number; protein: number; carbs: number; fats: number };
  macroFilter: 'all' | 'fits-kcal' | 'fits-protein' | 'fits-carbs' | 'fits-fats' | 'fits-all';
  setMacroFilter: (filter: 'all' | 'fits-kcal' | 'fits-protein' | 'fits-carbs' | 'fits-fats' | 'fits-all') => void;
  maxKcalOverride: number | null;
  setMaxKcalOverride: (val: number | null) => void;
  filteredCount: number;
  totalCount: number;
}

export const MacroGoalFilterCard: React.FC<MacroGoalFilterCardProps> = ({
  consumed,
  targetGoals,
  remaining,
  macroFilter,
  setMacroFilter,
  maxKcalOverride,
  setMaxKcalOverride,
  filteredCount,
  totalCount,
}) => {
  const effectiveMaxKcal = maxKcalOverride !== null ? maxKcalOverride : remaining.kcal;

  // Percentage calculations
  const kcalPct = Math.min(100, Math.round((consumed.kcal / Math.max(1, targetGoals.kcal)) * 100));
  const proPct = Math.min(100, Math.round((consumed.protein / Math.max(1, targetGoals.protein)) * 100));
  const carbsPct = Math.min(100, Math.round((consumed.carbs / Math.max(1, targetGoals.carbs)) * 100));
  const fatsPct = Math.min(100, Math.round((consumed.fats / Math.max(1, targetGoals.fats)) * 100));

  return (
    <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-950 border border-emerald-500/20 text-white rounded-3xl p-5 md:p-6 shadow-2xl relative overflow-hidden my-6">
      {/* Background glow effects */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Header with Title & Goal Mode Indicator */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-5">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center text-emerald-400 shadow-inner">
            <Target size={24} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg md:text-xl font-black tracking-tight text-white flex items-center gap-2">
                Daily Remaining Goal Matcher
              </h3>
              <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-400/20 border border-emerald-400/40 text-emerald-300 uppercase tracking-wider">
                Smart Filter
              </span>
            </div>
            <p className="text-xs text-slate-300 font-medium mt-0.5">
              Filter suggested recipes that fit directly inside today's leftover calories & macros.
            </p>
          </div>
        </div>

        {/* Counter Badge */}
        <div className="flex items-center gap-2 self-start md:self-auto bg-white/10 border border-white/10 px-3.5 py-2 rounded-2xl">
          <Sparkles size={14} className="text-emerald-400" />
          <span className="text-xs font-bold text-slate-200">
            Showing <strong className="text-emerald-400 font-black">{filteredCount}</strong> of {totalCount} recipes
          </span>
        </div>
      </div>

      {/* Daily Progress Overview Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 my-5">
        {/* Calories Remaining */}
        <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md relative overflow-hidden">
          <div className="flex justify-between items-center text-xs text-slate-300 mb-1">
            <span className="font-bold flex items-center gap-1.5 text-emerald-400">
              <Flame size={14} /> Calories
            </span>
            <span className="text-[11px] font-semibold text-slate-400">{consumed.kcal} / {targetGoals.kcal} kcal</span>
          </div>
          <div className="text-lg md:text-xl font-black text-white">
            {remaining.kcal} <span className="text-xs font-normal text-slate-300">kcal left</span>
          </div>
          <div className="w-full bg-slate-700/50 h-2 rounded-full mt-2 overflow-hidden">
            <div 
              className={cn("h-full transition-all duration-500 rounded-full", kcalPct >= 100 ? "bg-amber-400" : "bg-emerald-400")} 
              style={{ width: `${kcalPct}%` }} 
            />
          </div>
        </div>

        {/* Protein Remaining */}
        <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md">
          <div className="flex justify-between items-center text-xs text-slate-300 mb-1">
            <span className="font-bold flex items-center gap-1.5 text-cyan-400">
              <Zap size={14} /> Protein
            </span>
            <span className="text-[11px] font-semibold text-slate-400">{consumed.protein}g / {targetGoals.protein}g</span>
          </div>
          <div className="text-lg md:text-xl font-black text-white">
            {remaining.protein}g <span className="text-xs font-normal text-slate-300">left</span>
          </div>
          <div className="w-full bg-slate-700/50 h-2 rounded-full mt-2 overflow-hidden">
            <div className="h-full bg-cyan-400 transition-all duration-500 rounded-full" style={{ width: `${proPct}%` }} />
          </div>
        </div>

        {/* Carbs Remaining */}
        <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md">
          <div className="flex justify-between items-center text-xs text-slate-300 mb-1">
            <span className="font-bold flex items-center gap-1.5 text-amber-400">
              <Scale size={14} /> Carbs
            </span>
            <span className="text-[11px] font-semibold text-slate-400">{consumed.carbs}g / {targetGoals.carbs}g</span>
          </div>
          <div className="text-lg md:text-xl font-black text-white">
            {remaining.carbs}g <span className="text-xs font-normal text-slate-300">left</span>
          </div>
          <div className="w-full bg-slate-700/50 h-2 rounded-full mt-2 overflow-hidden">
            <div className="h-full bg-amber-400 transition-all duration-500 rounded-full" style={{ width: `${carbsPct}%` }} />
          </div>
        </div>

        {/* Fats Remaining */}
        <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md">
          <div className="flex justify-between items-center text-xs text-slate-300 mb-1">
            <span className="font-bold flex items-center gap-1.5 text-purple-400">
              <SlidersHorizontal size={14} /> Fats
            </span>
            <span className="text-[11px] font-semibold text-slate-400">{consumed.fats}g / {targetGoals.fats}g</span>
          </div>
          <div className="text-lg md:text-xl font-black text-white">
            {remaining.fats}g <span className="text-xs font-normal text-slate-300">left</span>
          </div>
          <div className="w-full bg-slate-700/50 h-2 rounded-full mt-2 overflow-hidden">
            <div className="h-full bg-purple-400 transition-all duration-500 rounded-full" style={{ width: `${fatsPct}%` }} />
          </div>
        </div>
      </div>

      {/* Filter Selection Chips */}
      <div className="space-y-3 pt-2">
        <div className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center justify-between">
          <span>Target Filter Mode</span>
          {macroFilter !== 'all' && (
            <button 
              onClick={() => {
                setMacroFilter('all');
                setMaxKcalOverride(null);
              }}
              className="text-emerald-400 hover:underline flex items-center gap-1 text-[11px] font-extrabold normal-case"
            >
              <RefreshCw size={12} /> Reset Goal Filters
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            { id: 'all', label: 'All Recipes', desc: 'Show full collection' },
            { id: 'fits-kcal', label: `≤ ${effectiveMaxKcal} Calories`, desc: 'Fits remaining energy' },
            { id: 'fits-protein', label: `≤ ${remaining.protein}g Protein`, desc: 'Fits remaining protein' },
            { id: 'fits-carbs', label: `≤ ${remaining.carbs}g Carbs`, desc: 'Fits remaining carbs' },
            { id: 'fits-fats', label: `≤ ${remaining.fats}g Fats`, desc: 'Fits remaining fats' },
            { id: 'fits-all', label: 'Strict Macro Match', desc: 'Fits ALL remaining targets' },
          ].map((f) => {
            const isActive = macroFilter === f.id;
            return (
              <button
                key={f.id}
                onClick={() => setMacroFilter(f.id as any)}
                className={cn(
                  "px-3.5 py-2 rounded-xl text-xs font-extrabold transition-all border flex items-center gap-2",
                  isActive 
                    ? "bg-emerald-400 text-slate-950 border-emerald-300 shadow-lg scale-102" 
                    : "bg-white/5 border-white/15 text-slate-200 hover:bg-white/10 hover:border-white/30"
                )}
              >
                {isActive && <CheckCircle2 size={14} className="shrink-0 text-slate-950" />}
                <span>{f.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Calorie Allowance Slider if 'fits-kcal' or 'fits-all' is chosen */}
      {(macroFilter === 'fits-kcal' || macroFilter === 'fits-all') && (
        <div className="mt-4 pt-4 border-t border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-3 bg-white/5 p-3.5 rounded-2xl">
          <div className="text-xs text-slate-300">
            <span className="font-bold text-emerald-400">Custom Calorie Allowance Cap:</span> {effectiveMaxKcal} kcal max per recipe
          </div>
          <div className="flex items-center gap-3 w-full md:w-auto">
            <input 
              type="range" 
              min={150} 
              max={Math.max(1000, targetGoals.kcal)} 
              step={25}
              value={effectiveMaxKcal}
              onChange={(e) => setMaxKcalOverride(Number(e.target.value))}
              className="w-full md:w-48 accent-emerald-400 cursor-pointer"
            />
            <button
              onClick={() => setMaxKcalOverride(remaining.kcal)}
              className="px-2.5 py-1 text-[11px] font-bold bg-white/10 hover:bg-white/20 text-slate-200 rounded-lg shrink-0 border border-white/10"
            >
              Reset to Remaining ({remaining.kcal})
            </button>
          </div>
        </div>
      )}

      {/* Warning if no recipes match active filter */}
      {filteredCount === 0 && (
        <div className="mt-4 p-4 rounded-2xl bg-amber-500/20 border border-amber-500/30 text-amber-200 text-xs flex items-center gap-3">
          <AlertCircle size={18} className="shrink-0 text-amber-400" />
          <div className="flex-1">
            <p className="font-bold">No recipes match your strict remaining budget!</p>
            <p className="text-[11px] text-amber-300/80 mt-0.5">
              Try increasing your calorie allowance slider above, or switch to "All Recipes".
            </p>
          </div>
          <button
            onClick={() => {
              setMacroFilter('all');
              setMaxKcalOverride(null);
            }}
            className="px-3 py-1.5 rounded-xl bg-amber-400 text-slate-950 font-black text-xs hover:bg-amber-300 shrink-0"
          >
            Show All Recipes
          </button>
        </div>
      )}
    </div>
  );
};
