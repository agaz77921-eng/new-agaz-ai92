import React, { useState, useMemo } from "react";
import { Card } from "@/src/components/Card";
import { Button } from "@/src/components/Button";
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from "recharts";
import { Utensils, Droplets, Egg, Cookie, ChevronRight, Activity, Settings2, Check, X, Search, PlusCircle, FlaskConical, Zap, Shield, Microscope, Sprout, Dna, Flame, Camera } from "lucide-react";
import { cn } from "@/src/lib/utils";
import { motion, AnimatePresence } from "motion/react";
import { UserProfile, MealLog } from "../types";
import { searchNutrition } from "../services/aiService";
import { SuccessFeedback } from "@/src/components/SuccessFeedback";
import { getFoodImg } from "../lib/food";
import { AppScaffold } from "@/src/components/AppScaffold";
import { ICONS } from "../constants";
import { Scanner } from "./Scanner";
import { FoodPattern } from "@/src/components/FoodPattern";

interface NutritionProps {
  profile: UserProfile;
  onUpdateProfile: (p: UserProfile) => void;
}

export const Nutrition = ({ profile, onUpdateProfile }: NutritionProps) => {
  const [isEditingGoals, setIsEditingGoals] = useState(false);
  const [mealSearch, setMealSearch] = useState("");
  const [isSearchingAI, setIsSearchingAI] = useState(false);
  const [showScanner, setShowScanner] = useState(false);
  const [searchResult, setSearchResult] = useState<any>(null);
  const [selectedMealType, setSelectedMealType] = useState<"BREAKFAST" | "LUNCH" | "DINNER" | "SNACK">("LUNCH");
  const [editingMicros, setEditingMicros] = useState(false);
  const [newMicro, setNewMicro] = useState("");
  const [showSuccess, setShowSuccess] = useState(false);
  
  const goals = profile.dailyGoals;
  const [tempGoals, setTempGoals] = useState(goals);
  const [selectedGoal, setSelectedGoal] = useState<UserProfile['goal']>(profile.goal);

  const GOAL_PRESETS: Record<UserProfile['goal'], { protein: number, carbs: number, fats: number }> = useMemo(() => {
    const base = {
      "fat-loss": { protein: 180, carbs: 150, fats: 50 },
      "muscle-gain": { protein: 200, carbs: 350, fats: 80 },
      "maintain": { protein: 160, carbs: 250, fats: 70 },
      "endurance": { protein: 140, carbs: 450, fats: 60 },
      "rehab": { protein: 120, carbs: 200, fats: 50 }
    };

    // Adjust based on Body Type
    if (profile.bodyType === "Ectomorph") {
      Object.keys(base).forEach(key => {
        (base as any)[key].carbs += 50; // Higher carb tolerance
        (base as any)[key].protein += 10;
      });
    } else if (profile.bodyType === "Endomorph") {
      Object.keys(base).forEach(key => {
        (base as any)[key].carbs -= 30; // Lower carb tolerance
        (base as any)[key].fats += 10;
      });
    }

    // Adjust based on Health Conditions (simplified logic)
    if (profile.conditions?.includes("Diabetes")) {
      Object.keys(base).forEach(key => {
        (base as any)[key].carbs -= 40;
        (base as any)[key].protein += 10;
      });
    }

    if (profile.conditions?.includes("Keto")) {
      Object.keys(base).forEach(key => {
        const totalKcal = (base as any)[key].protein * 4 + (base as any)[key].carbs * 4 + (base as any)[key].fats * 9;
        (base as any)[key].carbs = Math.min((base as any)[key].carbs, 30);
        (base as any)[key].fats = Math.round((totalKcal - ((base as any)[key].protein * 4) - ((base as any)[key].carbs * 4)) / 9);
      });
    }

    if (profile.conditions?.includes("Vegan") || profile.conditions?.includes("Vegetarian")) {
      Object.keys(base).forEach(key => {
        (base as any)[key].carbs += 20;
        (base as any)[key].fats -= 5;
      });
    }

    if (profile.conditions?.includes("Hypertension")) {
       Object.keys(base).forEach(key => {
        (base as any)[key].fats += 5; // Focus on healthy fats
      });
    }

    return base as Record<UserProfile['goal'], { protein: number, carbs: number, fats: number }>;
  }, [profile.bodyType, profile.conditions]);

  const isManualTarget = useMemo(() => {
    const currentPreset = GOAL_PRESETS[profile.goal];
    return goals.protein !== currentPreset.protein || 
           goals.carbs !== currentPreset.carbs || 
           goals.fats !== currentPreset.fats;
  }, [goals, profile.goal, GOAL_PRESETS]);

  const today = new Date().toISOString().split('T')[0];
  
  const mealLogs = useMemo(() => {
    return (profile.mealLogs || []).filter(log => log.timestamp.startsWith(today));
  }, [profile.mealLogs, today]);

  const currentMacros = useMemo(() => {
    return mealLogs.reduce((acc, log) => ({
      protein: acc.protein + (log.protein || 0),
      carbs: acc.carbs + (log.carbs || 0),
      fats: acc.fats + (log.fats || 0),
      kcal: acc.kcal + (log.kcal || 0),
    }), { protein: 0, carbs: 0, fats: 0, kcal: 0 });
  }, [mealLogs]);

  const allVitamins = useMemo(() => {
    const vits = new Set<string>();
    mealLogs.forEach(log => log.micros?.vitamins?.forEach(v => vits.add(v)));
    return Array.from(vits);
  }, [mealLogs]);

  const allMinerals = useMemo(() => {
    const mins = new Set<string>();
    mealLogs.forEach(log => log.micros?.minerals?.forEach(m => mins.add(m)));
    return Array.from(mins);
  }, [mealLogs]);

  const totalKcalGoal = goals.protein * 4 + goals.carbs * 4 + goals.fats * 9;
  const currentKcal = currentMacros.kcal;
  const kcalRemaining = totalKcalGoal - currentKcal;

  const handleGoalChange = (newGoal: UserProfile['goal']) => {
    setSelectedGoal(newGoal);
    const preset = GOAL_PRESETS[newGoal];
    const newKcal = preset.protein * 4 + preset.carbs * 4 + preset.fats * 9;
    onUpdateProfile({
      ...profile,
      goal: newGoal,
      dailyGoals: {
        ...preset,
        kcal: newKcal
      }
    });
  };

  const macroData = [
    { name: "protein", value: currentMacros.protein || 1, color: "#00FF94" },
    { name: "carbs", value: currentMacros.carbs || 1, color: "#00E0FF" },
    { name: "fats", value: currentMacros.fats || 1, color: "#FFF500" },
  ];

  const barData = [
    { name: "protein", current: Math.round(currentMacros.protein), goal: goals.protein, fill: "#00FF94" },
    { name: "carbs", current: Math.round(currentMacros.carbs), goal: goals.carbs, fill: "#00E0FF" },
    { name: "fats", current: Math.round(currentMacros.fats), goal: goals.fats, fill: "#FFF500" },
  ];

  const handleAISearch = async () => {
    if (!mealSearch.trim()) return;
    
    // Check Subscription Limits
    const plan = profile.subscription?.plan || "FREE";
    const limits = { FREE: 3, BASIC: 10, PRO: Infinity };
    const maxScans = (limits as any)[plan];
    
    // Check how many AI meal logs we have today
    const aiMealsToday = mealLogs.filter(m => m.id.startsWith("ai-")).length;
    
    if (aiMealsToday >= maxScans) {
      alert(`Limit reached. Your ${plan} protocol allows ${maxScans} scans/day. Upgrade to remove limits.`);
      return;
    }

    setIsSearchingAI(true);
    const result = await searchNutrition(mealSearch);
    if (result) {
      setSearchResult(result);
    }
    setIsSearchingAI(false);
  };

  const handleSaveGoals = () => {
    onUpdateProfile({
      ...profile,
      dailyGoals: {
        ...tempGoals,
        kcal: tempGoals.protein * 4 + tempGoals.carbs * 4 + tempGoals.fats * 9
      }
    });
    setIsEditingGoals(false);
  };

  const handleConfirmLog = (data: any) => {
    if (!data) return;
    const log: MealLog = {
      id: "ai-" + Math.random().toString(36).substring(7),
      name: data.name,
      kcal: Number(data.kcal),
      protein: Number(data.protein),
      carbs: Number(data.carbs),
      fats: Number(data.fats),
      micros: data.micros,
      type: selectedMealType,
      timestamp: new Date().toISOString()
    };

    onUpdateProfile({
      ...profile,
      mealLogs: [...(profile.mealLogs || []), log]
    });

    setShowSuccess(true);
    setSearchResult(null);
    setMealSearch("");
  };

  const handleUpdateSearchResult = (field: string, value: any) => {
    if (!searchResult) return;
    setSearchResult({
      ...searchResult,
      [field]: value
    });
  };

  const handleRemoveMicro = (type: 'vitamins' | 'minerals', value: string) => {
    if (!searchResult) return;
    setSearchResult({
      ...searchResult,
      micros: {
        ...searchResult.micros,
        [type]: searchResult.micros[type].filter((v: string) => v !== value)
      }
    });
  };

  const handleAddMicro = (type: 'vitamins' | 'minerals') => {
    if (!searchResult || !newMicro.trim()) return;
    setSearchResult({
      ...searchResult,
      micros: {
        ...searchResult.micros,
        [type]: [...new Set([...searchResult.micros[type], newMicro.trim().toUpperCase()])]
      }
    });
    setNewMicro("");
  };

  const micronutrientTargets = useMemo(() => {
    const { bodyType, goal, conditions } = profile;
    const targets = [
      { name: "Vitamin D3", amount: goal === "muscle-gain" ? "4000 IU" : "2000 IU", importance: "Hormonal Support" },
      { name: "Magnesium", amount: bodyType === "Endomorph" ? "500 mg" : "420 mg", importance: "Neural Recovery" },
      { name: "Zinc", amount: goal === "muscle-gain" ? "15 mg" : "11 mg", importance: "Protein Synthesis" },
      { name: "Omega-3", amount: conditions?.includes("Hypertension") ? "4000 mg" : "2000 mg", importance: "Anti-Inflammatory" },
    ];

    if (conditions?.includes("Diabetes")) {
      targets.push({ name: "Chromium", amount: "200 mcg", importance: "Glucose Control" });
    }

    if (conditions?.includes("Vegan") || conditions?.includes("Vegetarian")) {
      targets.push({ name: "Vitamin B12", amount: "250 mcg", importance: "Neural Support" });
      targets.push({ name: "Iron", amount: "18 mg", importance: "Oxygenation" });
    }

    if (conditions?.includes("Gluten-Free")) {
      targets.push({ name: "Folate", amount: "400 mcg", importance: "Cellular Sync" });
    }

    if (conditions?.includes("Hypertension")) {
      targets.push({ name: "Potassium", amount: "4700 mg", importance: "Vascular Relax" });
    }

    return targets;
  }, [profile.bodyType, profile.goal, profile.conditions]);

  return (
    <AppScaffold className="pb-40 relative">
      {/* Precision Bio-Matrix Background */}
      <div className="fixed inset-0 -z-30 overflow-hidden pointer-events-none">
        <div className="absolute inset-0 opacity-[0.08] transition-opacity duration-1000">
           <img 
            src="https://images.unsplash.com/photo-1547527223-0df63a23334c?q=80&w=2000&auto=format&fit=crop" 
            className="w-full h-full object-cover grayscale brightness-50" 
            alt="app-background" 
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/90 to-transparent" />
        </div>
        
        <div className="absolute top-[-20%] right-[-10%] w-[50%] h-[50%] bg-primary/15 blur-[150px] rounded-full animate-pulse" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] bg-accent/10 blur-[120px] rounded-full" />
        <div className="absolute top-[30%] left-[20%] w-[30%] h-[30%] bg-secondary/5 blur-[100px] rounded-full" />
        
        {/* Stylized Bio-Icons */}
        <div className="absolute -top-20 -left-20 opacity-[0.04] text-primary rotate-45 scale-150">
          <Utensils className="w-40 h-40 md:w-96 md:h-96" />
        </div>
        <div className="absolute bottom-40 -right-20 opacity-[0.04] text-accent -rotate-12 scale-125">
          <Sprout className="w-32 h-32 md:w-80 md:h-80" />
        </div>
        
        <svg className="absolute inset-0 w-full h-full opacity-[0.04]" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="grid-nutri" width="80" height="80" patternUnits="userSpaceOnUse">
              <path d="M 80 0 L 0 0 0 80" fill="none" stroke="currentColor" strokeWidth="0.5" />
              <circle cx="40" cy="40" r="1.5" fill="currentColor" fillOpacity="0.2" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid-nutri)" />
        </svg>

        {/* Global Carbon Texture Layer */}
        <div className="absolute inset-0 bg-primary/5 opacity-[0.05]" />
      </div>

      {/* Scanner Overlay Modal */}
      <AnimatePresence>
        {showScanner && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-background/95 backdrop-blur-2xl flex flex-col pt-12 overflow-y-auto"
          >
            <div className="flex-1">
              <Scanner 
                profile={profile} 
                onUpdateProfile={onUpdateProfile} 
                isModal={true}
                onClose={() => setShowScanner(false)}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Scan Access Button */}
      <motion.button
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        whileHover={{ scale: 1.1, rotate: 5 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setShowScanner(true)}
        className="fixed bottom-24 right-6 z-[60] w-16 h-16 bg-primary text-black rounded-full shadow-[0_0_30px_rgba(0,255,148,0.3)] flex items-center justify-center group md:hidden"
      >
        <div className="absolute inset-0 bg-primary rounded-full animate-ping opacity-20" />
        <Camera className="w-8 h-8 group-hover:rotate-12 transition-transform" />
      </motion.button>

      <motion.section 
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
        className="mt-4"
      >
        <Card className="wellness-card p-4 md:p-6 bg-surface border-white/5 shadow-2xl flex flex-col md:flex-row items-center gap-6 md:gap-8 overflow-hidden relative rounded-3xl">
          <div className="absolute top-0 right-0 p-6 opacity-[0.03] pointer-events-none">
            <Activity size={160} className="text-primary h-24 w-24 md:h-48 md:w-48" />
          </div>
          
          <div className="relative w-36 h-36 md:w-40 md:h-40 flex items-center justify-center shrink-0">
            <div className="absolute inset-0 bg-primary/20 blur-[40px] rounded-full animate-pulse" />
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={macroData}
                  innerRadius={60}
                  outerRadius={75}
                  paddingAngle={6}
                  dataKey="value"
                  animationDuration={1500}
                >
                  {macroData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} stroke="none" className="drop-shadow-[0_0_10px_rgba(0,0,0,0.5)]" />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-label-sm !text-[6px] font-black uppercase tracking-widest text-slate-400 mb-0.5">Remaining</span>
              <span className="text-headline-md font-black text-white tracking-tighter leading-none italic drop-shadow-lg">
                {Math.max(0, totalKcalGoal - currentKcal)}
              </span>
              <span className="text-label-sm !text-[7px] font-black text-primary uppercase tracking-widest mt-1 italic animate-pulse">kcal balance</span>
            </div>
          </div>

          <div className="flex-1 space-y-6 w-full relative z-10 min-w-0">
            <div className="flex justify-between items-start">
              <div className="space-y-1.5 w-full min-w-0">
                <div className="flex justify-between items-center w-full gap-2">
                  <div className="flex items-center gap-3 min-w-0">
                    <h2 className="text-headline-md font-black text-secondary lowercase tracking-tighter leading-none italic truncate">energy <span className="text-primary italic">allocation</span></h2>
                    {isManualTarget && (
                      <div className="px-2 py-0.5 bg-primary/10 border border-primary/20 rounded-md flex items-center gap-1.5 animate-pulse shrink-0">
                        <Settings2 size={ICONS.tiny} className="text-primary" />
                        <span className="text-label-sm !text-[7px] font-black text-primary uppercase tracking-widest italic">Manual Protocol</span>
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <select 
                      value={selectedGoal}
                      onChange={(e) => handleGoalChange(e.target.value as any)}
                      className="bg-background/50 border border-white/10 rounded-lg text-label-sm !text-[10px] font-black uppercase tracking-widest p-2 text-primary focus:outline-none focus:ring-1 focus:ring-primary"
                    >
                      <option value="fat-loss">Fat Loss</option>
                      <option value="muscle-gain">Muscle Gain</option>
                      <option value="maintain">Maintain</option>
                      <option value="endurance">Endurance</option>
                      <option value="rehab">Rehab</option>
                    </select>
                  </div>
                </div>
                
                <div className="flex flex-col gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className={cn("w-1.5 h-1.5 rounded-full animate-pulse", currentKcal >= totalKcalGoal ? "bg-amber-500 shadow-[0_0_8px_#f59e0b]" : "bg-primary")} />
                    <span className="text-label-sm !text-[8px] font-black text-slate-400 uppercase tracking-widest leading-none">
                      Status: {currentKcal >= totalKcalGoal ? "Target Completed" : "Optimal"}
                    </span>
                  </div>

                  {currentKcal >= totalKcalGoal ? (
                    <motion.div 
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="bg-primary/10 border border-primary/20 px-3 py-2 rounded-lg"
                    >
                      <p className="text-label-sm font-black text-primary uppercase tracking-widest italic">
                        🎯 Calorie goal completed! Exceptional work.
                      </p>
                    </motion.div>
                  ) : (
                    <motion.div 
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="bg-slate-800/30 border border-white/5 px-3 py-2 rounded-lg"
                    >
                      <p className="text-label-sm font-black text-slate-300 uppercase tracking-widest italic">
                        ⚡ You are <span className="text-primary">{kcalRemaining.toLocaleString()} kcal</span> short to your daily target.
                      </p>
                    </motion.div>
                  )}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-0.5">
                <span className="text-label-sm !text-[7px] font-black text-slate-300 uppercase tracking-widest italic">current intake</span>
                <p className="text-headline-md font-black text-secondary tracking-tight italic">{currentMacros.kcal.toLocaleString()} <span className="text-label-sm !text-[9px] opacity-30 not-italic">kcal</span></p>
              </div>
              <div className="space-y-0.5 text-right md:text-left">
                <span className="text-label-sm !text-[7px] font-black text-slate-300 uppercase tracking-widest italic">target ceiling</span>
                <p className="text-headline-md font-black text-slate-400 tracking-tight italic">{totalKcalGoal.toLocaleString()} <span className="text-label-sm !text-[9px] opacity-30 not-italic">limit</span></p>
              </div>
            </div>

            <div className="h-2 w-full bg-background rounded-full overflow-hidden relative border border-white/5">
              <motion.div 
                initial={{ width: 0 }}
                whileInView={{ width: `${Math.min(100, (currentKcal / totalKcalGoal) * 100)}%` }}
                viewport={{ once: true }}
                className="h-full bg-primary rounded-full shadow-[0_0_12px_rgba(16,185,129,0.3)]" 
                transition={{ duration: 1.5, delay: 0.5, ease: "circOut" }}
              />
            </div>
          </div>
        </Card>
      </motion.section>

      {/* NEW: Micronutrient Matrix Section */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ delay: 0.2 }}
        className="space-y-6"
      >
        <div className="flex justify-between items-baseline px-2">
          <h2 className="text-xl font-black text-secondary lowercase tracking-tighter italic">bio-chemical targets</h2>
          <span className="text-[8px] font-black text-primary uppercase tracking-widest italic">Personalized Protocol</span>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="wellness-card p-6 bg-surface-high/40 border-white/5 backdrop-blur-xl rounded-[32px] overflow-hidden relative group">
            <div className="absolute inset-0 bg-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
            <div className="relative z-10 space-y-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-primary/10 rounded-xl">
                  <Zap className="w-5 h-5 text-primary" />
                </div>
                <h3 className="text-sm font-black text-white uppercase tracking-[0.2em] italic">Vitamins <span className="text-primary italic">Matrix</span></h3>
              </div>
              
              <div className="flex flex-wrap gap-2">
                {allVitamins.length > 0 ? (
                  allVitamins.map((v, i) => (
                    <span key={i} className="px-3 py-1.5 bg-background/60 border border-white/5 rounded-full text-[10px] font-black text-primary uppercase tracking-widest flex items-center gap-1.5 shadow-xl">
                      <span className="w-1 h-1 bg-primary rounded-full animate-pulse" />
                      {v}
                    </span>
                  ))
                ) : (
                  <div className="w-full text-center py-4 bg-background/20 rounded-2xl border border-dashed border-white/5">
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest italic">No vitamins logged today</p>
                  </div>
                )}
              </div>
            </div>
          </Card>

          <Card className="wellness-card p-6 bg-surface-high/40 border-white/5 backdrop-blur-xl rounded-[32px] overflow-hidden relative group">
            <div className="absolute inset-0 bg-secondary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
            <div className="relative z-10 space-y-4">
              <div className="flex items-center gap-3">
                <div className="p-1.5 bg-secondary/10 rounded-lg">
                  <Dna className="w-4 h-4 text-secondary" />
                </div>
                <h3 className="text-[10px] font-black text-white uppercase tracking-[0.2em] italic">Minerals <span className="text-secondary italic">Spectrum</span></h3>
              </div>
              
              <div className="flex flex-wrap gap-2">
                {allMinerals.length > 0 ? (
                  allMinerals.map((m, i) => (
                    <span key={i} className="px-3 py-1.5 bg-background/60 border border-white/5 rounded-full text-[10px] font-black text-secondary uppercase tracking-widest flex items-center gap-1.5 shadow-xl">
                      <span className="w-1 h-1 bg-secondary rounded-full animate-pulse" />
                      {m}
                    </span>
                  ))
                ) : (
                  <div className="w-full text-center py-4 bg-background/20 rounded-2xl border border-dashed border-white/5">
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest italic">No minerals logged today</p>
                  </div>
                )}
              </div>
            </div>
          </Card>
        </div>

        <Card className="p-8 bg-surface-high/40 border-white/5 backdrop-blur-xl rounded-[40px] overflow-hidden relative group">
           <div className="flex items-center gap-3 mb-6">
              <div className="p-1.5 bg-primary/10 rounded-lg">
                <Shield className="w-4 h-4 text-primary" />
              </div>
              <h3 className="text-[10px] font-black text-white uppercase tracking-[0.2em] italic">Precision <span className="text-primary italic">Nutrient Targets</span></h3>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {micronutrientTargets.map((t, i) => (
                <div key={i} className="p-4 bg-background/40 border border-white/5 rounded-[24px] group/item hover:bg-background/60 transition-all">
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest">{t.importance}</span>
                    <div className="w-1.5 h-1.5 rounded-full bg-primary/40 animate-pulse" />
                  </div>
                  <p className="text-lg font-black text-secondary italic lowercase tracking-tight">{t.name}</p>
                  <p className="text-2xl font-black text-primary tracking-tighter italic">{t.amount}</p>
                </div>
              ))}
            </div>
        </Card>
      </motion.section>

      {/* Macro Goal Comparison Chart */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <motion.section
          initial={{ opacity: 0, x: -20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.2 }}
        >
          <Card className="wellness-card p-8 bg-surface border-white/5 shadow-2xl h-full rounded-3xl relative overflow-hidden group">
            <div className="absolute top-0 left-0 -z-10 opacity-[0.03] group-hover:opacity-[0.05] transition-opacity">
               <Zap className="w-16 h-16 md:w-32 md:h-32 -ml-8 -mt-8" />
            </div>
            <div className="flex justify-between items-center mb-8">
              <div>
                <h3 className="text-lg font-black text-secondary lowercase tracking-tighter italic">macro performance</h3>
                <p className="text-[7px] font-black text-slate-400 uppercase tracking-widest mt-1">active vs target mapping</p>
              </div>
              <div className="flex gap-4">
                 <div className="flex items-center gap-2">
                   <div className="w-2 h-2 rounded-full bg-slate-700" />
                   <span className="text-[7px] font-black text-slate-400 uppercase tracking-widest">Goal</span>
                 </div>
                 <div className="flex items-center gap-2">
                   <div className="w-2 h-2 rounded-full bg-primary" />
                   <span className="text-[7px] font-black text-slate-400 uppercase tracking-widest">Actual</span>
                 </div>
              </div>
            </div>
            
            <div className="space-y-6">
              {barData.map((macro, idx) => {
                const percentage = Math.min(100, (macro.current / macro.goal) * 100);
                const isOver = macro.current > macro.goal;
                
                return (
                  <div key={macro.name} className="space-y-2">
                    <div className="flex justify-between items-end">
                      <span className="text-[10px] font-black text-secondary uppercase tracking-tight italic">
                        {macro.name} <span className="text-slate-400 not-italic ml-2">{macro.current} / {macro.goal}g</span>
                      </span>
                      <span className={cn("text-[9px] font-black italic", isOver ? "text-amber-500" : "text-primary")}>
                        {Math.round(percentage)}%
                      </span>
                    </div>
                    <div className="relative h-4 w-full bg-background/50 rounded-full border border-white/5 overflow-hidden">
                      {/* Goal Track */}
                      <div className="absolute inset-0 bg-slate-900/50" />
                      
                      {/* Segmented Markers */}
                      <div className="absolute inset-0 flex justify-between px-1 pointer-events-none opacity-20">
                        {[...Array(10)].map((_, i) => (
                          <div key={i} className="w-[1px] h-full bg-white/20" />
                        ))}
                      </div>

                      {/* Actual Progress */}
                      <motion.div 
                        initial={{ width: 0 }}
                        whileInView={{ width: `${percentage}%` }}
                        viewport={{ once: true }}
                        transition={{ duration: 1.5, delay: 0.2 + (idx * 0.1), ease: "circOut" }}
                        className={cn(
                          "absolute h-full rounded-full transition-all duration-300 shadow-[0_0_15px_rgba(0,0,0,0.5)]",
                          isOver ? "bg-amber-500 shadow-[0_0_10px_#f59e0b40]" : ""
                        )}
                        style={{ backgroundColor: isOver ? undefined : macro.fill }}
                      />

                      {/* Goal Target Point */}
                      <div className="absolute top-0 bottom-0 w-[2px] bg-white/40 shadow-sm" style={{ left: '100%' }} />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-8 pt-6 border-t border-white/5 flex justify-around">
               {[
                 { label: "Optimal", color: "bg-primary" },
                 { label: "Critical", color: "bg-amber-500" },
                 { label: "Remaining", color: "bg-slate-800" }
               ].map(l => (
                 <div key={l.label} className="flex items-center gap-2">
                    <div className={cn("w-1.5 h-1.5 rounded-full", l.color)} />
                    <span className="text-[7px] font-black text-slate-600 uppercase tracking-widest">{l.label}</span>
                 </div>
               ))}
            </div>
          </Card>
        </motion.section>

        {/* Detailed Progress Grid */}
        <div className="grid grid-cols-1 gap-4">
          {[
            { label: "Protein", val: currentMacros.protein, target: goals.protein, color: "text-primary", bg: "bg-primary/5", bar: "bg-primary", icon: Egg, img: "https://images.unsplash.com/photo-1532550907401-aefe2f0ec405?q=80&w=400&auto=format&fit=crop" },
            { label: "Carbs", val: currentMacros.carbs, target: goals.carbs, color: "text-secondary", bg: "bg-secondary/5", bar: "bg-secondary", icon: Utensils, img: "https://images.unsplash.com/photo-1586190848861-99aa4a171e90?q=80&w=400&auto=format&fit=crop" },
            { label: "Fats", val: currentMacros.fats, target: goals.fats, color: "text-accent", bg: "bg-accent/5", bar: "bg-accent", icon: Droplets, img: "https://images.unsplash.com/photo-1543362906-acfc16c67564?q=80&w=400&auto=format&fit=crop" },
          ].map((m, idx) => {
            const pct = Math.round((m.val / m.target) * 100);
            return (
              <motion.div
                key={m.label}
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.3 + (idx * 0.1) }}
              >
                <Card className="p-4 bg-surface-high border border-white/5 rounded-2xl flex items-center gap-4 hover:bg-surface-highest transition-all duration-300 group relative overflow-hidden">
                  <div className="absolute inset-0 z-0">
                    <img src={m.img} className="w-full h-full object-cover opacity-[0.03] group-hover:opacity-[0.08] group-hover:scale-110 transition-all duration-1000" alt={m.label} />
                  </div>
                  <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center transition-transform z-10", m.bg, m.color)}>
                    <m.icon className="w-5 h-5" />
                  </div>
                  <div className="flex-1 space-y-1.5 z-10">
                    <div className="flex justify-between items-end mb-0.5">
                      <span className="text-xs font-black text-secondary lowercase tracking-tight italic">{m.label} <span className="text-[7px] text-slate-400 tracking-widest uppercase ml-2 italic not-italic font-bold">Source Integration</span></span>
                      <span className={cn("text-[10px] font-black italic", m.color)}>{Math.round(m.val)}g <span className="opacity-20 text-slate-300 not-italic">/</span> {m.target}g</span>
                    </div>
                    <div className="h-2 w-full bg-background rounded-full overflow-hidden border border-white/5 relative">
                      {/* Segmented Markers */}
                      <div className="absolute inset-0 flex justify-between px-1 pointer-events-none opacity-20">
                        {[...Array(10)].map((_, i) => (
                          <div key={i} className="w-[1px] h-full bg-white/10" />
                        ))}
                      </div>
                      <motion.div 
                        initial={{ width: 0 }}
                        whileInView={{ width: `${Math.min(100, pct)}%` }}
                        viewport={{ once: true }}
                        transition={{ duration: 1.2, delay: 0.8, ease: "circOut" }}
                        className={cn("h-full rounded-full transition-all shadow-[0_0_8px_rgba(0,0,0,0.3)]", m.bar, pct > 100 ? "bg-amber-500" : "")} 
                      />
                    </div>
                  </div>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* AI Nutrition Search Section */}
      <section className="space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <motion.div
            whileHover={{ y: -5 }}
            onClick={() => setShowScanner(true)}
            className="cursor-pointer"
          >
            <Card className="p-8 bg-primary/10 border-primary/20 hover:bg-primary/20 transition-all rounded-[32px] group relative overflow-hidden h-full">
              <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-all group-hover:scale-110">
                <Camera className="w-16 h-16 md:w-32 md:h-32 text-primary" />
              </div>
              <div className="relative z-10 flex flex-col justify-center h-full">
                <div className="w-14 h-14 bg-primary/20 rounded-2xl flex items-center justify-center mb-6 shadow-xl shadow-primary/10">
                  <Camera className="w-8 h-8 text-primary" />
                </div>
                <h3 className="text-2xl font-black text-white italic lowercase tracking-tighter leading-none mb-2">Neural Bio-Scanner</h3>
                <p className="text-[10px] font-black text-primary uppercase tracking-[0.2em] italic">Instant Nutritional Extraction</p>
                <div className="mt-6 flex items-center gap-2 group-hover:translate-x-2 transition-transform">
                  <span className="text-xs font-black text-white uppercase tracking-widest italic">Start Scanning</span>
                  <ChevronRight className="w-4 h-4 text-primary" />
                </div>
              </div>
            </Card>
          </motion.div>

          <Card className="p-8 bg-surface-high/40 border-white/5 backdrop-blur-xl rounded-[32px] flex flex-col justify-center relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-8 opacity-[0.03] group-hover:opacity-[0.08] transition-all">
              <Search className="w-16 h-16 md:w-32 md:h-32 text-secondary" />
            </div>
            <div className="relative z-10">
              <div className="w-14 h-14 bg-secondary/10 rounded-2xl flex items-center justify-center mb-6">
                <Search className="w-8 h-8 text-secondary" />
              </div>
              <h3 className="text-2xl font-black text-white italic lowercase tracking-tighter leading-none mb-2">Manual Entry</h3>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] italic">AI Assisted Text Input</p>
              <div className="mt-6 flex items-center gap-2 text-slate-500 font-bold text-xs">
                <span>Use the input field below</span>
              </div>
            </div>
          </Card>
        </div>

        <div className="text-center px-4 pt-4">
          <h2 className="text-xl font-black text-secondary lowercase italic leading-none tracking-tighter">neural nutrition sync</h2>
          <p className="text-slate-400 text-[10px] tracking-tight mt-1 font-bold">Input meal for comprehensive bio-analysis</p>
        </div>
        
        <div className="relative group max-w-2xl mx-auto px-4">
          <div className="bg-surface-high p-2 rounded-[32px] border border-white/10 shadow-2xl backdrop-blur-xl relative">
            <div className="absolute left-6 md:left-8 top-1/2 -translate-y-1/2 flex items-center gap-2 md:gap-3">
              <Search className="w-4 h-4 md:w-5 md:h-5 text-slate-400 group-focus-within:text-primary transition-colors" />
              <div className="h-4 w-[1px] bg-white/10 hidden md:block" />
              <button 
                onClick={() => setShowScanner(true)}
                className="p-2 md:p-2.5 bg-primary/10 rounded-xl hover:bg-primary/20 transition-all text-primary group/cam flex items-center justify-center shadow-lg shadow-primary/5 hover:scale-105 active:scale-95"
                title="Scan Food"
              >
                <Camera className="w-4 h-4 md:w-5 md:h-5 group-hover/cam:rotate-6 transition-all" />
              </button>
            </div>
            <input 
              type="text" 
              placeholder="e.g. 'Avocado toast with 2 poached eggs'..."
              value={mealSearch}
              spellCheck="false"
              autoComplete="off"
              onChange={(e) => setMealSearch(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && handleAISearch()}
              className="w-full bg-transparent border-none p-4 md:p-5 pl-24 md:pl-32 pr-32 md:pr-64 font-bold text-sm md:text-base text-secondary focus:outline-none transition-all placeholder:text-slate-700 placeholder:italic"
            />
            
            <div className="absolute right-2 md:right-4 top-1/2 -translate-y-1/2 flex items-center gap-1 md:gap-3">
              <AnimatePresence>
                {mealSearch && (
                  <motion.button
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    onClick={() => setMealSearch("")}
                    className="p-2 md:p-3 text-slate-500 hover:text-white transition-colors"
                  >
                    <X className="w-4 h-4 md:w-5 md:h-5" />
                  </motion.button>
                )}
              </AnimatePresence>
              
              <button 
                onClick={handleAISearch}
                disabled={isSearchingAI || !mealSearch.trim()}
                className={cn(
                  "px-4 md:px-8 py-2 md:py-3 bg-primary text-black font-black text-[10px] md:text-xs rounded-xl md:rounded-2xl transition-all flex items-center gap-1.5 md:gap-2 shadow-lg shadow-primary/20",
                  "hover:scale-[1.02] active:scale-95 disabled:opacity-50 disabled:grayscale disabled:hover:scale-100",
                  "uppercase tracking-widest italic"
                )}
              >
                {isSearchingAI ? (
                  <>
                    <div className="w-3 h-3 border-2 border-black/30 border-t-black rounded-full animate-spin" />
                    Analyzing
                  </>
                ) : (
                  <>
                    <Zap className="w-3.5 h-3.5" />
                    Analyze
                  </>
                )}
              </button>
            </div>
          </div>
          
             <div className="flex justify-center gap-8 mt-6">
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-primary/40 animate-pulse" />
                <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest italic">Bio-Analysis Protocol</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-secondary/40" />
                <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest italic">Neural Mapping</span>
              </div>
          </div>
        </div>

        <AnimatePresence>
          {searchResult && (
            <motion.div 
              initial={{ height: 0, opacity: 0, scale: 0.95 }}
              animate={{ height: "auto", opacity: 1, scale: 1 }}
              exit={{ height: 0, opacity: 0, scale: 0.95 }}
              className="overflow-hidden"
            >
              <Card className="wellness-card p-0 bg-white border-2 border-emerald-50 shadow-xl mt-6 overflow-hidden">
                <div className="relative h-44 md:h-56 overflow-hidden group">
                  <FoodPattern className="w-full h-full" />
                  <div className="absolute inset-0 bg-gradient-to-t from-white via-white/10 to-transparent" />
                  <div className="absolute bottom-6 left-8 right-8 flex justify-between items-end">
                    <div>
                      <h3 className="text-2xl font-black text-slate-800 lowercase leading-tight">{searchResult.name}</h3>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-primary text-[9px] font-black uppercase tracking-[0.2em]">{searchResult.servingSize}</span>
                        <div className="px-1.2 py-0.5 bg-primary/20 border border-primary/30 rounded-md flex items-center gap-1">
                          <FlaskConical className="w-2.5 h-2.5 text-primary" />
                          <span className="text-[6px] font-black text-primary uppercase tracking-widest italic">AI Verified</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-8 space-y-8">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-secondary font-black text-sm uppercase tracking-widest italic flex items-center gap-2">
                        <Shield className="w-4 h-4 text-primary" /> Step 1: Review & Finalize
                      </h4>
                      <p className="text-[9px] text-slate-400 font-bold uppercase tracking-tight mt-1">Adjust values if the AI estimate requires precision calibration</p>
                    </div>
                    <div className="text-right shrink-0">
                       <span className="text-[10px] font-black text-primary uppercase tracking-widest animate-pulse whitespace-nowrap">Ready for sync</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 md:gap-4">
                    {[
                      { label: "Energy", key: "kcal", unit: "kcal", color: "text-slate-900", bg: "bg-slate-100", icon: Flame },
                      { label: "Protein", key: "protein", unit: "g", color: "text-emerald-900", bg: "bg-emerald-100", icon: Egg },
                      { label: "Carbs", key: "carbs", unit: "g", color: "text-blue-900", bg: "bg-blue-100", icon: Utensils },
                      { label: "Fats", key: "fats", unit: "g", color: "text-amber-900", bg: "bg-amber-100", icon: Droplets },
                    ].map(item => (
                      <div key={item.label} className={cn("p-4 rounded-2xl shadow-sm transition-all hover:shadow-md group border border-white/10", item.bg)}>
                        <div className="flex items-center gap-1.5 mb-1 opacity-100">
                          <item.icon size={ICONS.tiny} className={cn("opacity-70", item.color)} />
                          <span className={cn("text-label-sm !text-[9px] font-black uppercase tracking-widest italic", item.color)}>{item.label}</span>
                        </div>
                        <div className="flex items-baseline gap-1 mt-0.5 md:mt-1">
                          <input 
                            type="number"
                            value={searchResult[item.key as keyof typeof searchResult] || 0}
                            onChange={(e) => handleUpdateSearchResult(item.key, e.target.value)}
                            className={cn(
                              "w-full bg-transparent border-none p-0 font-black text-headline-md tracking-tighter focus:ring-0 italic",
                              item.color
                            )}
                          />
                          <span className={cn("text-label-sm !text-[10px] font-bold uppercase opacity-60", item.color)}>{item.unit}</span>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
                    <div className="p-5 md:p-6 bg-slate-100/50 rounded-[24px] md:rounded-[32px] border border-slate-200/50">
                      <div className="flex items-center gap-2 md:gap-3 mb-3 md:mb-4">
                        <Zap className="w-3.5 h-3.5 md:w-4 md:h-4 text-primary" />
                        <h4 className="text-[10px] md:text-sm font-black text-slate-800 uppercase tracking-wider">Vitamins</h4>
                      </div>
                      <div className="flex flex-col gap-1.5">
                        {searchResult.micros.vitamins.map((v: string) => (
                          <div key={v} className="px-3 py-2 rounded-xl bg-white border border-slate-200 shadow-sm flex items-center justify-between group/chip">
                            <span className="text-[10px] md:text-xs font-bold text-slate-700 italic">{v}</span>
                            <div className="w-1.5 h-1.5 rounded-full bg-primary/40 animate-pulse" />
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="p-5 md:p-6 bg-slate-100/50 rounded-[24px] md:rounded-[32px] border border-slate-200/50">
                      <div className="flex items-center gap-2 md:gap-3 mb-3 md:mb-4">
                        <Activity className="w-3.5 h-3.5 md:w-4 md:h-4 text-accent" />
                        <h4 className="text-[10px] md:text-sm font-black text-slate-800 uppercase tracking-wider">Minerals</h4>
                      </div>
                      <div className="flex flex-col gap-1.5">
                        {searchResult.micros.minerals.map((m: string) => (
                          <div key={m} className="px-3 py-2 rounded-xl bg-white border border-slate-200 shadow-sm flex items-center justify-between group/chip">
                            <span className="text-[10px] md:text-xs font-bold text-slate-700 italic">{m}</span>
                            <div className="w-1.5 h-1.5 rounded-full bg-accent/40 animate-pulse" />
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>


                  <div className="flex flex-col md:flex-row items-center justify-between gap-6 pt-4">
                    <div className="flex flex-wrap justify-center gap-2">
                      {(["BREAKFAST", "LUNCH", "DINNER", "SNACK"] as const).map(type => (
                        <button
                          key={type}
                          onClick={() => setSelectedMealType(type)}
                          className={cn(
                            "px-3 py-2 md:px-4 md:py-2 rounded-xl text-[9px] md:text-[10px] font-extrabold transition-all border-2",
                            selectedMealType === type 
                              ? "bg-secondary text-white border-secondary shadow-lg scale-105" 
                              : "bg-white text-slate-400 border-slate-50 hover:bg-slate-50"
                          )}
                        >
                          {type}
                        </button>
                      ))}
                    </div>
                    <div className="flex gap-3 w-full md:w-auto">
                      <Button 
                        variant="ghost" 
                        className="flex-1 md:flex-none py-4 md:py-6 px-6 md:px-8 rounded-2xl text-red-500 border-red-500/20 hover:bg-red-500/10 font-black uppercase text-[10px] tracking-widest flex items-center justify-center gap-2" 
                        onClick={() => setSearchResult(null)}
                      >
                        <X className="w-4 h-4" /> Discard
                      </Button>
                      <Button 
                        size="xl" 
                        className="flex-1 md:flex-none py-4 md:py-6 px-8 md:px-12 rounded-2xl shadow-lg shadow-primary/20 flex items-center justify-center gap-2 text-[10px] md:text-sm font-black whitespace-nowrap" 
                        onClick={() => handleConfirmLog(searchResult)}
                      >
                        <Check className="w-4 h-4 md:w-5 md:h-5" /> Log Food
                      </Button>
                    </div>
                  </div>
                </div>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      {/* Session Logs */}
      <section className="space-y-6 pb-12">
          <div className="flex justify-between items-baseline mb-2 px-2">
            <h2 className="text-xl font-black text-secondary lowercase tracking-tighter italic">daily logs</h2>
            <span className="text-[8px] font-black text-slate-300 uppercase tracking-widest italic">{mealLogs.length} Entries Today</span>
          </div>
        
        <div className="grid gap-4">
          {mealLogs.length > 0 ? [...mealLogs].reverse().map((meal) => {
            return (
              <Card key={meal.id} className="wellness-card p-4 bg-surface-high border-white/5 shadow-2xl flex flex-col md:flex-row md:items-center gap-4 group rounded-2xl relative overflow-hidden">
                <div className="absolute inset-0 z-0 opacity-[0.05] group-hover:opacity-[0.12] transition-all duration-700">
                  <img src={getFoodImg(meal.name)} className="w-full h-full object-cover scale-110 group-hover:scale-100" alt={meal.name} />
                  <div className="absolute inset-0 bg-gradient-to-r from-surface-high via-surface-high/80 to-transparent" />
                </div>
                
                <div className="flex items-center gap-4 flex-1 relative z-10">
                   <div className="w-12 h-12 bg-background rounded-xl flex items-center justify-center text-slate-500 transition-all group-hover:text-primary border border-white/5 shadow-inner">
                     <Utensils className="w-5 h-5" />
                   </div>
                   <div className="text-left">
                     <h4 className="text-lg font-black text-secondary lowercase italic group-hover:text-primary transition-colors tracking-tight leading-none">{meal.name}</h4>
                    <div className="flex items-center gap-2 mt-1.5 opacity-80">
                        <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest">{new Date(meal.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        <span className="w-1 h-1 bg-slate-800 rounded-full" />
                        <span className="text-[8px] font-black text-primary uppercase tracking-widest italic flex items-center gap-1">
                          <Flame className="w-2 h-2" /> {meal.kcal} kcal
                        </span>
                        <span className="w-1 h-1 bg-slate-800 rounded-full" />
                        <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest italic flex items-center gap-1">
                          <Egg className="w-2 h-2 text-primary" /> {Math.round(meal.protein)}g
                        </span>
                        <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest italic flex items-center gap-1">
                          <Utensils className="w-2 h-2 text-secondary" /> {Math.round(meal.carbs)}g
                        </span>
                        <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest italic flex items-center gap-1">
                          <Droplets className="w-2 h-2 text-accent" /> {Math.round(meal.fats)}g
                        </span>
                     </div>
                   </div>
                </div>
                <div className="flex justify-between md:justify-end gap-3 border-t md:border-t-0 md:border-l border-white/5 pt-3 md:pt-0 md:pl-4 relative z-10 shrink-0">
                  {[
                    { l: "p", v: meal.protein, c: "text-primary", bg: "bg-primary/10" },
                    { l: "c", v: meal.carbs, c: "text-secondary", bg: "bg-secondary/10" },
                    { l: "f", v: meal.fats, c: "text-accent", bg: "bg-accent/10" }
                  ].map(macro => (
                    <div key={macro.l} className="flex flex-col items-center">
                      <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center mb-1 border border-white/5", macro.bg)}>
                        <span className={cn("text-[9px] font-black uppercase", macro.c)}>{macro.l}</span>
                      </div>
                      <span className={cn("text-[10px] font-black tracking-tighter italic", macro.c)}>{Math.round(macro.v)}g</span>
                    </div>
                  ))}
                </div>
              </Card>
            );
          }) : (
            <div className="py-16 text-center wellness-card bg-surface-high/50 border-white/5 rounded-3xl">
               <p className="text-slate-700 font-black lowercase tracking-tighter text-lg italic">no bio-sync data today</p>
               <button className="text-primary text-[8px] font-black uppercase tracking-widest mt-4 flex items-center justify-center gap-2 mx-auto">
                Start logging <ChevronRight className="w-3 h-3" />
               </button>
            </div>
          )}
        </div>
      </section>

      {/* Editing Goals Modal (Already updated) */}
      <AnimatePresence>
        {isEditingGoals && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-md z-[100] flex items-center justify-center p-6"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="w-full max-w-lg"
            >
              <Card className="wellness-card p-10 bg-white border-none shadow-2xl relative">
                <button 
                  onClick={() => setIsEditingGoals(false)}
                  className="absolute top-6 right-6 text-slate-300 hover:text-secondary transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>
                
                <h3 className="text-2xl font-black text-slate-800 lowercase mb-8 text-center tracking-tighter italic">adjust <span className="text-primary italic">targets</span></h3>
                
                <div className="space-y-8">
                  {[
                    { label: "Daily Protein", key: "protein", color: "text-emerald-700", bg: "accent-emerald-500", icon: Egg, unit: "g" },
                    { label: "Daily Carbs", key: "carbs", color: "text-blue-700", bg: "accent-blue-500", icon: Utensils, unit: "g" },
                    { label: "Daily Fats", key: "fats", color: "text-amber-700", bg: "accent-amber-500", icon: Droplets, unit: "g" },
                  ].map((field) => (
                    <div key={field.key} className="space-y-3">
                      <div className="flex justify-between items-center">
                        <label className={cn("text-[10px] font-black uppercase tracking-widest flex items-center gap-2 italic", field.color)}>
                          <field.icon className="w-3.5 h-3.5" />
                          {field.label}
                        </label>
                        <div className="flex items-center gap-2">
                          <input 
                            type="number"
                            value={(tempGoals as any)[field.key]}
                            onChange={(e) => setTempGoals({...tempGoals, [field.key]: parseInt(e.target.value) || 0})}
                            className={cn("bg-slate-50 border border-slate-100 rounded-lg text-lg font-black w-20 p-1.5 text-center focus:ring-2 focus:ring-primary outline-none italic", field.color)}
                          />
                          <span className="text-xs font-bold text-slate-300">{field.unit}</span>
                        </div>
                      </div>
                      <input 
                        type="range" 
                        min="20" 
                        max="400" 
                        value={(tempGoals as any)[field.key]} 
                        onChange={(e) => setTempGoals({...tempGoals, [field.key]: parseInt(e.target.value)})}
                        className={cn(
                          "w-full h-2 rounded-full appearance-none cursor-pointer bg-slate-100",
                          field.bg
                        )}
                      />
                    </div>
                  ))}
                  
                  <div className="pt-8 border-t border-slate-50 flex items-center justify-between">
                    <div className="text-left">
                      <div className="text-[10px] font-bold text-slate-300 uppercase tracking-widest mb-1">New Budget</div>
                      <div className="text-4xl font-extrabold text-secondary tracking-tighter">
                        {(tempGoals.protein * 4 + tempGoals.carbs * 4 + tempGoals.fats * 9).toLocaleString()} <span className="text-xs text-slate-400">kcal</span>
                      </div>
                    </div>
                    <div className="flex gap-3">
                       <Button variant="ghost" onClick={() => setIsEditingGoals(false)} className="text-slate-400 font-bold uppercase tracking-widest text-xs">
                        Cancel
                       </Button>
                       <Button onClick={handleSaveGoals} className="text-white px-8">
                        Apply
                       </Button>
                    </div>
                  </div>
                </div>
              </Card>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <SuccessFeedback 
        isVisible={showSuccess} 
        onClose={() => setShowSuccess(false)} 
        title="Sync Complete"
        subtitle="Your daily nutritional log has been updated successfully"
        type="BIO_SYNC"
      />
      </AppScaffold>
    );
  };
