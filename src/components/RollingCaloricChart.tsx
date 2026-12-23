import React, { useState } from "react";
import { UserProfile } from "@/src/types";
import { useRollingCaloricAverage } from "@/src/hooks/useRollingCaloricAverage";
import { Card } from "@/src/components/Card";
import { 
  ResponsiveContainer, 
  ComposedChart, 
  Bar, 
  Line, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ReferenceLine,
  Cell
} from "recharts";
import { Flame, TrendingUp, TrendingDown, Target, Zap, ShieldCheck, HelpCircle, Activity } from "lucide-react";
import { cn } from "@/src/lib/utils";

interface RollingCaloricChartProps {
  profile: UserProfile;
  demoMode?: boolean;
}

export const RollingCaloricChart: React.FC<RollingCaloricChartProps> = ({ profile, demoMode = false }) => {
  const [timeWindow, setTimeWindow] = useState<7 | 14>(7);
  const {
    current7DayAvg,
    dailyTarget,
    diffFromTarget,
    percentDiff,
    highestDay,
    lowestDay,
    consistencyScore,
    trendStatus,
    chartData
  } = useRollingCaloricAverage(profile, 7, 14, demoMode);

  return (
    <Card className="wellness-card p-6 md:p-8 bg-surface border border-white/5 shadow-2xl rounded-[32px] md:rounded-[48px] overflow-hidden relative">
      {/* Background Subtle Gradient Glow */}
      <div className="absolute top-0 right-0 w-80 h-80 bg-primary/10 blur-[100px] rounded-full pointer-events-none" />

      {/* Header & Status */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6 relative z-10 border-b border-white/5 pb-6">
        <div className="border-l-[6px] border-primary pl-4">
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-[10px] font-black uppercase tracking-wider italic">
              Nutritional Trend Model
            </span>
            <span className="text-[10px] font-mono text-slate-500">7-Day Rolling Filter</span>
          </div>
          <h3 className="text-xl md:text-2xl font-black text-slate-100 lowercase tracking-tighter italic">
            7-day rolling <span className="text-primary italic">caloric average</span>
          </h3>
          <p className="text-slate-400 text-xs font-medium leading-relaxed">
            Smoothes daily intake fluctuations to identify long-term metabolic trends and compliance.
          </p>
        </div>

        {/* KPI Highlight Badge */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="p-3.5 bg-slate-900/90 border border-white/10 rounded-2xl shadow-xl flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-primary/10 text-primary">
              <Flame size={20} />
            </div>
            <div>
              <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest block italic">7-Day Rolling Avg</span>
              <div className="flex items-baseline gap-1.5">
                <span className="text-2xl font-black text-slate-100 italic">{current7DayAvg.toLocaleString()}</span>
                <span className="text-xs text-slate-400 font-bold">kcal/day</span>
              </div>
            </div>
          </div>

          <div className={cn(
            "p-3.5 rounded-2xl border shadow-xl flex items-center gap-2",
            trendStatus === "DEFICIT" 
              ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400" 
              : trendStatus === "SURPLUS" 
              ? "bg-amber-500/10 border-amber-500/20 text-amber-400" 
              : "bg-blue-500/10 border-blue-500/20 text-blue-400"
          )}>
            {trendStatus === "DEFICIT" ? (
              <TrendingDown size={18} />
            ) : trendStatus === "SURPLUS" ? (
              <TrendingUp size={18} />
            ) : (
              <Activity size={18} />
            )}
            <div>
              <span className="text-[9px] font-black uppercase tracking-wider block italic">
                {trendStatus === "DEFICIT" ? "Caloric Deficit" : trendStatus === "SURPLUS" ? "Caloric Surplus" : "On Target"}
              </span>
              <span className="text-xs font-mono font-bold">
                {diffFromTarget > 0 ? `+${diffFromTarget}` : diffFromTarget} kcal ({percentDiff > 0 ? `+${percentDiff}` : percentDiff}%)
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Interactive Chart */}
      <div className="h-[280px] w-full relative z-10 mb-6">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={chartData} margin={{ top: 15, right: 10, left: -10, bottom: 0 }}>
            <defs>
              <linearGradient id="rollingAvgGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#10b981" stopOpacity={0.8} />
                <stop offset="100%" stopColor="#10b981" stopOpacity={0.1} />
              </linearGradient>
            </defs>

            <XAxis 
              dataKey="date" 
              stroke="#64748b" 
              fontSize={10} 
              tickLine={false} 
              axisLine={false} 
              tick={{ fill: "#94a3b8", fontWeight: 700 }} 
              dy={10} 
            />
            <YAxis 
              stroke="#64748b" 
              fontSize={10} 
              tickLine={false} 
              axisLine={false} 
              domain={['dataMin - 300', 'dataMax + 300']}
              tick={{ fill: "#64748b", fontWeight: 700 }}
            />
            <Tooltip 
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  const data = payload[0].payload;
                  const diff = data.rollingAvg - data.target;
                  return (
                    <div className="bg-slate-900 border border-white/10 p-3 rounded-2xl shadow-2xl text-xs space-y-1.5">
                      <p className="font-black text-slate-200 border-b border-white/10 pb-1 flex justify-between gap-4">
                        <span>{data.date}</span>
                        {data.isToday && <span className="text-primary uppercase tracking-wider text-[9px] font-bold">Today</span>}
                      </p>
                      <div className="flex justify-between gap-4 text-slate-300">
                        <span>Daily Intake:</span>
                        <span className="font-mono font-bold text-slate-100">{data.dailyCalories} kcal</span>
                      </div>
                      <div className="flex justify-between gap-4 text-primary font-bold">
                        <span>7-Day Rolling Avg:</span>
                        <span className="font-mono">{data.rollingAvg} kcal</span>
                      </div>
                      <div className="flex justify-between gap-4 text-slate-400 text-[10px]">
                        <span>Target Goal:</span>
                        <span className="font-mono">{data.target} kcal</span>
                      </div>
                      <div className="text-[10px] pt-1 border-t border-white/5 font-mono text-right">
                        <span className={diff > 0 ? "text-amber-400" : "text-emerald-400"}>
                          {diff > 0 ? `+${diff}` : diff} kcal vs goal
                        </span>
                      </div>
                    </div>
                  );
                }
                return null;
              }}
            />

            <ReferenceLine 
              y={dailyTarget} 
              stroke="#f59e0b" 
              strokeDasharray="4 4" 
              label={{ 
                value: `Goal: ${dailyTarget} kcal`, 
                fill: '#f59e0b', 
                fontSize: 10, 
                position: 'top',
                fontWeight: 800
              }} 
            />

            {/* Daily Intake Bars */}
            <Bar dataKey="dailyCalories" name="Daily Intake" radius={[6, 6, 0, 0]} barSize={16}>
              {chartData.map((entry, index) => (
                <Cell 
                  key={`cell-${index}`} 
                  fill={entry.dailyCalories > dailyTarget + 200 ? "#f59e0b" : "#3b82f6"} 
                  fillOpacity={0.35}
                />
              ))}
            </Bar>

            {/* 7-Day Rolling Average Line */}
            <Line 
              type="monotone" 
              dataKey="rollingAvg" 
              name="7-Day Rolling Avg"
              stroke="#10b981" 
              strokeWidth={3} 
              dot={{ fill: "#10b981", r: 4, strokeWidth: 2, stroke: "#0f172a" }}
              activeDot={{ r: 7, fill: "#10b981", stroke: "#ffffff", strokeWidth: 2 }}
              animationDuration={1500}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      {/* Legend & Analytics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 relative z-10">
        <div className="p-3 bg-slate-900/60 border border-white/5 rounded-2xl flex flex-col justify-between">
          <span className="text-[9px] font-black uppercase text-slate-500 tracking-wider">Target Caloric Goal</span>
          <p className="text-base font-black text-slate-200 mt-1 italic font-mono">{dailyTarget} <span className="text-[10px] font-normal text-slate-400">kcal/day</span></p>
        </div>

        <div className="p-3 bg-slate-900/60 border border-white/5 rounded-2xl flex flex-col justify-between">
          <span className="text-[9px] font-black uppercase text-slate-500 tracking-wider">Highest Day (7d)</span>
          <p className="text-base font-black text-amber-400 mt-1 italic font-mono">{highestDay.calories} <span className="text-[10px] font-normal text-slate-400">({highestDay.date})</span></p>
        </div>

        <div className="p-3 bg-slate-900/60 border border-white/5 rounded-2xl flex flex-col justify-between">
          <span className="text-[9px] font-black uppercase text-slate-500 tracking-wider">Lowest Day (7d)</span>
          <p className="text-base font-black text-blue-400 mt-1 italic font-mono">{lowestDay.calories} <span className="text-[10px] font-normal text-slate-400">({lowestDay.date})</span></p>
        </div>

        <div className="p-3 bg-slate-900/60 border border-white/5 rounded-2xl flex flex-col justify-between">
          <span className="text-[9px] font-black uppercase text-slate-500 tracking-wider">Caloric Consistency</span>
          <p className="text-base font-black text-emerald-400 mt-1 italic font-mono">{consistencyScore}% <span className="text-[10px] font-normal text-slate-400">compliance</span></p>
        </div>
      </div>
    </Card>
  );
};
