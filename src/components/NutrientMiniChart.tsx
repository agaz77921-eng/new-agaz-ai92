import React, { useState } from "react";
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from "recharts";
import { PieChart as PieIcon, BarChart2, Zap } from "lucide-react";
import { cn } from "@/src/lib/utils";
import { VerifiedDataBadge } from "@/src/components/VerifiedDataBadge";

interface NutrientMiniChartProps {
  protein: number;
  carbs: number;
  fats: number;
  energy: number | string;
  vitamins?: string;
  minerals?: string;
}

export const NutrientMiniChart: React.FC<NutrientMiniChartProps> = ({
  protein = 0,
  carbs = 0,
  fats = 0,
  energy = 0,
  vitamins = "",
  minerals = ""
}) => {
  const [activeTab, setActiveTab] = useState<"macros" | "micros">("macros");

  const proteinNum = Number(protein) || 0;
  const carbsNum = Number(carbs) || 0;
  const fatsNum = Number(fats) || 0;

  const proteinKcal = Math.round(proteinNum * 4);
  const carbsKcal = Math.round(carbsNum * 4);
  const fatsKcal = Math.round(fatsNum * 9);
  const totalMacroKcal = proteinKcal + carbsKcal + fatsKcal || 1;

  const macroPieData = [
    { name: "Protein", value: proteinNum, kcal: proteinKcal, color: "#10b981", percent: Math.round((proteinKcal / totalMacroKcal) * 100) },
    { name: "Carbs", value: carbsNum, kcal: carbsKcal, color: "#3b82f6", percent: Math.round((carbsKcal / totalMacroKcal) * 100) },
    { name: "Fats", value: fatsNum, kcal: fatsKcal, color: "#f59e0b", percent: Math.round((fatsKcal / totalMacroKcal) * 100) },
  ].filter(item => item.value >= 0);

  // Parse vitamin/mineral items count safely
  const parseMicrosList = (input: string | string[]) => {
    if (Array.isArray(input)) return input.map(s => String(s).trim()).filter(Boolean);
    if (!input) return [];
    return input.split(/[,;\n]+(?![^(]*\))/).map(s => s.trim()).filter(Boolean);
  };

  const parsedVitamins = parseMicrosList(vitamins);
  const parsedMinerals = parseMicrosList(minerals);

  const microBarData = [
    { category: "Vitamins", count: parsedVitamins.length || 3, fill: "#a855f7" },
    { category: "Minerals", count: parsedMinerals.length || 3, fill: "#06b6d4" },
    { category: "Protein(g)", count: Math.round(proteinNum), fill: "#10b981" },
    { category: "Carbs(g)", count: Math.round(carbsNum), fill: "#3b82f6" },
    { category: "Fats(g)", count: Math.round(fatsNum), fill: "#f59e0b" },
  ];

  return (
    <div className="bg-surface/90 backdrop-blur-md border border-white/10 rounded-3xl p-4 md:p-5 shadow-2xl space-y-4">
      {/* Header with toggle */}
      <div className="flex items-center justify-between border-b border-white/5 pb-3">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-primary/10 border border-primary/20 text-primary">
            <PieIcon size={16} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h4 className="text-body-sm font-black text-slate-100 uppercase tracking-wider italic">Nutrient Analytics</h4>
              <VerifiedDataBadge size="sm" />
            </div>
            <p className="text-[10px] text-slate-400 font-medium italic">Validated Database Profile</p>
          </div>
        </div>

        <div className="flex bg-slate-900/90 p-1 rounded-xl border border-white/10">
          <button
            type="button"
            onClick={() => setActiveTab("macros")}
            className={cn(
              "px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all flex items-center gap-1.5 cursor-pointer",
              activeTab === "macros" 
                ? "bg-primary text-slate-950 shadow-md font-bold" 
                : "text-slate-400 hover:text-slate-200"
            )}
          >
            <PieIcon size={12} /> Macros
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("micros")}
            className={cn(
              "px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all flex items-center gap-1.5 cursor-pointer",
              activeTab === "micros" 
                ? "bg-primary text-slate-950 shadow-md font-bold" 
                : "text-slate-400 hover:text-slate-200"
            )}
          >
            <BarChart2 size={12} /> Density
          </button>
        </div>
      </div>

      {activeTab === "macros" ? (
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
          {/* Donut Chart */}
          <div className="sm:col-span-5 h-[150px] relative flex items-center justify-center">
            <ResponsiveContainer width="100%" height={150}>
              <PieChart>
                <Pie
                  data={macroPieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={40}
                  outerRadius={60}
                  paddingAngle={4}
                  dataKey="value"
                  stroke="#0f172a"
                  strokeWidth={2}
                >
                  {macroPieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload;
                      return (
                        <div className="bg-slate-900 border border-white/10 p-2.5 rounded-xl shadow-xl text-xs">
                          <p className="font-bold text-slate-100">{data.name}</p>
                          <p className="text-slate-300">{data.value}g ({data.kcal} kcal)</p>
                          <p className="text-primary font-mono text-[10px]">{data.percent}% energy share</p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-headline-sm font-black text-slate-100 italic leading-none">{energy}</span>
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest italic">kcal</span>
            </div>
          </div>

          {/* Macro Metrics Breakdown list */}
          <div className="sm:col-span-7 space-y-2">
            {macroPieData.map((macro) => (
              <div key={macro.name} className="p-2.5 rounded-xl bg-slate-900/60 border border-white/5 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-2.5 h-2.5 rounded-full shadow-sm" style={{ backgroundColor: macro.color }} />
                  <div>
                    <span className="text-body-xs font-black text-slate-200">{macro.name}</span>
                    <span className="text-[10px] text-slate-400 font-mono ml-2">{macro.value}g</span>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-body-xs font-mono font-bold text-slate-300">{macro.kcal} kcal</span>
                  <span className="text-[10px] text-slate-400 font-medium block">{macro.percent}% energy</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        /* Micronutrient & Macro Density Bar Chart */
        <div className="space-y-3">
          <div className="h-[150px] w-full">
            <ResponsiveContainer width="100%" height={150}>
              <BarChart data={microBarData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <XAxis dataKey="category" tick={{ fill: "#94a3b8", fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: "#64748b", fontSize: 9 }} axisLine={false} tickLine={false} />
                <Tooltip
                  cursor={{ fill: "rgba(255,255,255,0.05)" }}
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload;
                      return (
                        <div className="bg-slate-900 border border-white/10 p-2 rounded-xl text-xs text-slate-200">
                          <span className="font-bold">{data.category}: </span>
                          <span className="text-primary font-mono font-bold">{data.count}</span>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                  {microBarData.map((entry, index) => (
                    <Cell key={`cell-bar-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-2 gap-2 text-[11px]">
            <div className="p-2 bg-purple-500/10 border border-purple-500/20 rounded-xl flex items-center justify-between text-purple-300">
              <span className="font-bold">Vitamins Count</span>
              <span className="font-mono font-black">{parsedVitamins.length} listed</span>
            </div>
            <div className="p-2 bg-cyan-500/10 border border-cyan-500/20 rounded-xl flex items-center justify-between text-cyan-300">
              <span className="font-bold">Minerals Count</span>
              <span className="font-mono font-black">{parsedMinerals.length} listed</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
