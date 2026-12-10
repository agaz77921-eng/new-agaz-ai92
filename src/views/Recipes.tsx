import React, { useState, useMemo } from "react";
import { Card } from "@/src/components/Card";
import { Button } from "@/src/components/Button";
import { Clock, Utensils, Filter, ChevronRight, Zap, X, ArrowLeft, Flame, Scale, TrendingUp, CheckCircle, Timer, Bookmark, Target, ShieldCheck, Check, ArrowRight, Sparkles } from "lucide-react";
import { cn } from "@/src/lib/utils";
import { IMAGES } from "@/src/constants";
import { Recipe, UserProfile, MealLog } from "@/src/types";
import { motion, AnimatePresence } from "motion/react";
import { ALL_RECIPES } from "@/src/constants/recipes";
import { AppScaffold } from "../components/AppScaffold";
import { ICONS } from "../constants";
import { MacroGoalFilterCard } from "../components/MacroGoalFilterCard";
import { ResponsiveImage } from "@/src/components/ResponsiveImage";

interface RecipesProps {
  profile: UserProfile;
  onUpdateProfile: (p: UserProfile) => void;
}

export const Recipes = ({ profile, onUpdateProfile }: RecipesProps) => {
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [isUnder20m, setIsUnder20m] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);
  const [lastDeployed, setLastDeployed] = useState<string | null>(null);
  const [showSavedOnly, setShowSavedOnly] = useState(false);

  // Remaining Macro & Calorie Filter State
  const [macroFilter, setMacroFilter] = useState<'all' | 'fits-kcal' | 'fits-protein' | 'fits-carbs' | 'fits-fats' | 'fits-all'>('all');
  const [maxKcalOverride, setMaxKcalOverride] = useState<number | null>(null);

  // Compute Today's Consumed and Target Goals
  const todayStr = useMemo(() => new Date().toISOString().split('T')[0], []);

  const todayLogs = useMemo(() => {
    return (profile.mealLogs || []).filter(log => log.timestamp && log.timestamp.startsWith(todayStr));
  }, [profile.mealLogs, todayStr]);

  const consumed = useMemo(() => {
    return todayLogs.reduce((acc, log) => ({
      kcal: acc.kcal + (log.kcal || 0),
      protein: acc.protein + (log.protein || 0),
      carbs: acc.carbs + (log.carbs || 0),
      fats: acc.fats + (log.fats || 0),
    }), { kcal: 0, protein: 0, carbs: 0, fats: 0 });
  }, [todayLogs]);

  const targetGoals = useMemo(() => {
    const p = profile.dailyGoals?.protein || 150;
    const c = profile.dailyGoals?.carbs || 200;
    const f = profile.dailyGoals?.fats || 65;
    const k = profile.dailyGoals?.kcal || (p * 4 + c * 4 + f * 9);
    return { protein: p, carbs: c, fats: f, kcal: k };
  }, [profile.dailyGoals]);

  const remaining = useMemo(() => {
    return {
      kcal: Math.max(0, targetGoals.kcal - consumed.kcal),
      protein: Math.max(0, targetGoals.protein - consumed.protein),
      carbs: Math.max(0, targetGoals.carbs - consumed.carbs),
      fats: Math.max(0, targetGoals.fats - consumed.fats),
    };
  }, [targetGoals, consumed]);

  const handleToggleSave = (e: React.MouseEvent, recipeId: string) => {
    e.stopPropagation();
    const saved = profile.savedRecipes || [];
    const newSaved = saved.includes(recipeId)
      ? saved.filter(id => id !== recipeId)
      : [...saved, recipeId];
    
    onUpdateProfile({
      ...profile,
      savedRecipes: newSaved
    });
  };

  const isRecipeSaved = (recipeId: string) => {
    return (profile.savedRecipes || []).includes(recipeId);
  };

  const recipes = ALL_RECIPES;

  const instantPortions = [
    { title: "MCT Booster", type: "Liquid Fiber", amount: "15ml", kcal: 120, img: "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?q=80&w=200&auto=format&fit=crop" },
    { title: "Whey Isolate", type: "Protein Shot", amount: "30g", kcal: 110, img: "https://images.unsplash.com/photo-1593095948071-474c5cc2989d?q=80&w=200&auto=format&fit=crop" },
    { title: "Raw Walnuts", type: "Omega-3 Pack", amount: "20g", kcal: 135, img: "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?q=80&w=200&auto=format&fit=crop" },
    { title: "Casein Night-Drop", type: "Recovery Fuel", amount: "25g", kcal: 100, img: "https://images.unsplash.com/photo-1517673400267-325336c7aa12?q=80&w=200&auto=format&fit=crop" }
  ];

  const handleDeploy = (recipe: Recipe) => {
    const log: MealLog = {
      id: Math.random().toString(36).substring(7),
      name: recipe.title,
      kcal: recipe.kcal,
      protein: parseInt(recipe.pro),
      carbs: parseInt(recipe.carbs),
      fats: parseInt(recipe.fats),
      type: "LUNCH", // Default or determine based on time
      timestamp: new Date().toISOString()
    };

    onUpdateProfile({
      ...profile,
      mealLogs: [...(profile.mealLogs || []), log]
    });

    setLastDeployed(recipe.id);
    setTimeout(() => setLastDeployed(null), 3000);
  };

  const filteredRecipes = recipes.filter(recipe => {
    const matchesTag = !selectedTag || recipe.tag === selectedTag;
    const minutes = parseInt(recipe.time.replace("m", ""));
    const matchesTime = !isUnder20m || minutes < 20;
    const matchesSearch = !searchQuery || 
      recipe.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      recipe.tag.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesSaved = !showSavedOnly || isRecipeSaved(recipe.id);

    // Remaining Macro & Calorie Budget Logic
    const recipePro = parseInt(recipe.pro) || 0;
    const recipeCarbs = parseInt(recipe.carbs) || 0;
    const recipeFats = parseInt(recipe.fats) || 0;

    const effectiveMaxKcal = maxKcalOverride !== null ? maxKcalOverride : remaining.kcal;

    let matchesMacro = true;
    if (macroFilter === 'fits-kcal') {
      matchesMacro = recipe.kcal <= effectiveMaxKcal;
    } else if (macroFilter === 'fits-protein') {
      matchesMacro = recipePro <= remaining.protein;
    } else if (macroFilter === 'fits-carbs') {
      matchesMacro = recipeCarbs <= remaining.carbs;
    } else if (macroFilter === 'fits-fats') {
      matchesMacro = recipeFats <= remaining.fats;
    } else if (macroFilter === 'fits-all') {
      matchesMacro = 
        recipe.kcal <= effectiveMaxKcal &&
        recipePro <= remaining.protein &&
        recipeCarbs <= remaining.carbs &&
        recipeFats <= remaining.fats;
    }

    return matchesTag && matchesTime && matchesSearch && matchesSaved && matchesMacro;
  });

  if (selectedRecipe) {
    return (
      <div className="space-y-8 pb-12 max-w-5xl mx-auto">
        <button 
          onClick={() => setSelectedRecipe(null)}
          className="flex items-center gap-3 text-sm font-extrabold text-slate-400 hover:text-primary transition-all group lowercase"
        >
          <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
          back to discovery
        </button>

        <section className="relative aspect-video w-full overflow-hidden rounded-[40px] shadow-2xl border-none">
          <ResponsiveImage 
            src={selectedRecipe.img} 
            alt={selectedRecipe.title}
            className="w-full h-full object-cover"
            widths={[1200]}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-secondary/90 via-secondary/20 to-transparent" />
              <div className="absolute bottom-10 left-10 right-10 flex justify-between items-end">
                <div className="text-left">
                  <span className="bg-primary text-white px-5 py-2 rounded-full text-[10px] font-extrabold uppercase tracking-widest shadow-lg mb-4 inline-block">
                    {selectedRecipe.tag}
                  </span>
                  <h1 className="font-extrabold text-4xl md:text-6xl text-white lowercase tracking-tight leading-none mb-3">
                    {selectedRecipe.title}
                  </h1>
                  <p className="text-slate-200 text-lg font-medium max-w-2xl">
                    {selectedRecipe.desc}
                  </p>
                </div>
                <button
                  onClick={(e) => handleToggleSave(e, selectedRecipe.id)}
                  className={cn(
                    "p-5 rounded-full backdrop-blur-xl border transition-all hover:scale-110",
                    isRecipeSaved(selectedRecipe.id)
                      ? "bg-primary border-primary text-black"
                      : "bg-white/10 border-white/20 text-white"
                  )}
                >
                  <Bookmark className={cn("w-6 h-6", isRecipeSaved(selectedRecipe.id) ? "fill-current" : "")} />
                </button>
              </div>
        </section>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
          {/* Main Content */}
          <div className="md:col-span-7 space-y-12">
            <section className="space-y-6">
              <div className="flex items-center gap-3 border-l-8 border-primary pl-5">
                <h2 className="text-2xl font-extrabold text-secondary lowercase">ingredients you'll need</h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {selectedRecipe.ingredients.map((ing, idx) => (
                  <Card key={idx} className="p-4 border-none flex items-center gap-4 bg-white shadow-sm hover:shadow-md transition-all rounded-2xl group">
                    <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center shrink-0">
                      <CheckCircle className="w-5 h-5 text-primary opacity-20 group-hover:opacity-100 transition-opacity" />
                    </div>
                    <span className="font-bold text-sm text-slate-600">{ing}</span>
                  </Card>
                ))}
              </div>
            </section>

            <section className="space-y-6">
              <div className="flex items-center gap-3 border-l-8 border-primary pl-5">
                <h2 className="text-2xl font-extrabold text-secondary lowercase">culinary roadmap</h2>
              </div>
              <div className="space-y-6">
                {selectedRecipe.instructions.map((step, idx) => (
                  <div key={idx} className="flex gap-6 group">
                    <div className="flex-shrink-0 w-12 h-12 bg-white shadow-md border-none rounded-2xl flex items-center justify-center font-extrabold text-xl text-primary group-hover:bg-primary group-hover:text-white transition-all">
                      {idx + 1}
                    </div>
                    <div className="flex-1 pt-1">
                       <p className="text-slate-600 font-medium text-lg text-left leading-relaxed">
                         {step}
                       </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Sidebar Metrics */}
          <div className="md:col-span-5 space-y-6">
            <Card className="wellness-card p-8 bg-white border-none shadow-xl sticky top-8">
              <div className="space-y-8">
                <div className="flex items-center justify-between border-b border-slate-50 pb-6">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center">
                      <Clock className="text-primary w-5 h-5" />
                    </div>
                    <span className="stat-label">Prep Time</span>
                  </div>
                  <span className="text-2xl font-extrabold text-secondary tracking-tight">{selectedRecipe.time}</span>
                </div>

                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3 text-secondary">
                      <Flame className="w-5 h-5 text-primary" />
                      <span className="stat-label">Total Energy</span>
                    </div>
                    <span className="text-xl font-extrabold text-secondary">{selectedRecipe.kcal} kcal</span>
                  </div>

                  <div className="space-y-4 pt-4">
                    <div className="flex justify-between items-end">
                      <span className="stat-label">Protein</span>
                      <span className="text-lg font-extrabold text-primary tracking-tight">{selectedRecipe.pro}</span>
                    </div>
                    <div className="h-2 w-full bg-slate-50 rounded-full overflow-hidden">
                      <div className="h-full bg-primary rounded-full shadow-[0_0_8px_rgba(16,185,129,0.3)]" style={{ width: "80%" }} />
                    </div>

                    <div className="flex justify-between items-end mt-4">
                      <span className="stat-label">Carbohydrates</span>
                      <span className="text-lg font-extrabold text-secondary tracking-tight">{selectedRecipe.carbs}</span>
                    </div>
                    <div className="h-2 w-full bg-slate-50 rounded-full overflow-hidden">
                      <div className="h-full bg-secondary rounded-full" style={{ width: "60%" }} />
                    </div>

                    <div className="flex justify-between items-end mt-4">
                      <span className="stat-label">Healthy Fats</span>
                      <span className="text-lg font-extrabold text-accent tracking-tight">{selectedRecipe.fats}</span>
                    </div>
                    <div className="h-2 w-full bg-slate-50 rounded-full overflow-hidden">
                      <div className="h-full bg-accent rounded-full" style={{ width: "40%" }} />
                    </div>
                  </div>
                </div>

                {/* Remaining Goal Impact Panel */}
                <div className="p-5 rounded-2xl bg-slate-900 text-white border border-slate-800 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black text-emerald-400 flex items-center gap-1.5 uppercase tracking-wider">
                      <Target size={14} /> Goal Impact Analysis
                    </span>
                    <span className="text-[10px] font-bold text-slate-400">After Meal</span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="p-2.5 rounded-xl bg-white/5 border border-white/5">
                      <span className="text-[10px] font-bold text-slate-400 block">Remaining Kcal</span>
                      <div className="flex items-center justify-between mt-0.5">
                        <span className="text-slate-400 line-through text-[11px]">{remaining.kcal}</span>
                        <ArrowRight size={12} className="text-emerald-400" />
                        <span className={cn("font-black", remaining.kcal - selectedRecipe.kcal >= 0 ? "text-emerald-400" : "text-amber-400")}>
                          {Math.max(0, remaining.kcal - selectedRecipe.kcal)} kcal
                        </span>
                      </div>
                    </div>

                    <div className="p-2.5 rounded-xl bg-white/5 border border-white/5">
                      <span className="text-[10px] font-bold text-slate-400 block">Remaining Protein</span>
                      <div className="flex items-center justify-between mt-0.5">
                        <span className="text-slate-400 line-through text-[11px]">{remaining.protein}g</span>
                        <ArrowRight size={12} className="text-cyan-400" />
                        <span className="font-black text-cyan-300">
                          {Math.max(0, remaining.protein - (parseInt(selectedRecipe.pro) || 0))}g
                        </span>
                      </div>
                    </div>
                  </div>

                  {selectedRecipe.kcal <= remaining.kcal ? (
                    <div className="text-[11px] text-emerald-300 font-bold flex items-center gap-1 bg-emerald-500/10 p-2 rounded-xl border border-emerald-500/20">
                      <CheckCircle size={13} className="shrink-0" /> Fits perfectly into today's remaining calorie budget!
                    </div>
                  ) : (
                    <div className="text-[11px] text-amber-300 font-bold flex items-center gap-1 bg-amber-500/10 p-2 rounded-xl border border-amber-500/20">
                      <Flame size={13} className="shrink-0" /> Exceeds today's remaining calories by {selectedRecipe.kcal - remaining.kcal} kcal.
                    </div>
                  )}
                </div>

                <div className="pt-6">
                  <Button 
                    variant={lastDeployed === selectedRecipe.id ? "secondary" : "primary"} 
                    size="xl" 
                    className="w-full text-white shadow-lg shadow-primary/20"
                    onClick={() => handleDeploy(selectedRecipe)}
                    disabled={lastDeployed === selectedRecipe.id}
                  >
                     {lastDeployed === selectedRecipe.id ? "Saved to Logs" : "Add to Daily Log"}
                  </Button>
                  <p className="text-[10px] font-bold text-slate-300 text-center mt-4 uppercase tracking-[0.2em]">Syncs with your nutrition summary</p>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  return (
    <AppScaffold className="pb-32 relative">
      {/* Bio-Nutri Background Mesh & Image */}
      <div className="fixed inset-0 -z-30 overflow-hidden pointer-events-none">
        <div className="absolute inset-0 opacity-[0.12] transition-opacity duration-1000">
          <img 
            src="https://images.unsplash.com/photo-1490645935967-10de6ba17061?q=80&w=2000&auto=format&fit=crop" 
            className="w-full h-full object-cover grayscale brightness-[0.4]" 
            alt="recipes-bg" 
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent" />
        </div>
        
        <div className="absolute top-[-5%] left-[-10%] w-[50%] h-[40%] bg-primary/10 blur-[120px] rounded-full" />
        <div className="absolute bottom-[20%] right-[-10%] w-[40%] h-[40%] bg-secondary/10 blur-[120px] rounded-full animate-pulse" />
        
        {/* Subtle Recipe Branding */}
        <div className="absolute top-[15%] right-[-5%] opacity-[0.03] text-primary rotate-12">
          <Utensils className="w-40 h-40 md:w-96 md:h-96" />
        </div>
        
        <svg className="absolute inset-0 w-full h-full opacity-[0.05]" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="grid-recipes" width="80" height="80" patternUnits="userSpaceOnUse">
              <path d="M 80 0 L 0 0 0 80" fill="none" stroke="currentColor" strokeWidth="0.5" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid-recipes)" />
        </svg>
      </div>

      <motion.header 
        initial={{ opacity: 0, x: -50 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
        className="mb-8 text-left border-l-[12px] border-primary pl-10 py-4 relative z-10"
      >
        <h1 className="text-display-lg font-black text-secondary tracking-tighter leading-[0.85] mb-6 lowercase italic">
          culinary <span className="text-primary">fuel</span>
        </h1>
        <p className="text-body-md font-bold lowercase tracking-tight max-w-lg text-slate-300">chef-curated protocols calibrated for peak metabolic performance.</p>
        
        <div className="flex bg-white/5 backdrop-blur-xl border border-white/10 p-1.5 w-full md:w-fit mt-8 rounded-[28px] shadow-2xl">
          <button 
            onClick={() => setShowSavedOnly(false)}
            className={cn(
              "flex-1 md:px-12 py-3.5 md:py-4 font-black rounded-[24px] transition-all lowercase text-label-lg tracking-tight italic",
              !showSavedOnly ? "bg-primary text-black shadow-2xl shadow-primary/20 scale-105" : "bg-transparent text-slate-400 hover:text-white"
            )}
          >
            discovery
          </button>
          <button 
            onClick={() => setShowSavedOnly(true)}
            className={cn(
              "flex-1 md:px-12 py-3.5 md:py-4 font-black rounded-[24px] transition-all lowercase text-label-lg tracking-tight italic",
              showSavedOnly ? "bg-primary text-black shadow-2xl shadow-primary/20 scale-105" : "bg-transparent text-slate-400 hover:text-white"
            )}
          >
            saved
          </button>
        </div>
      </motion.header>

      {/* Daily Remaining Goal & Macro Filter Card */}
      <MacroGoalFilterCard 
        consumed={consumed}
        targetGoals={targetGoals}
        remaining={remaining}
        macroFilter={macroFilter}
        setMacroFilter={setMacroFilter}
        maxKcalOverride={maxKcalOverride}
        setMaxKcalOverride={setMaxKcalOverride}
        filteredCount={filteredRecipes.length}
        totalCount={recipes.length}
      />

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="w-full mb-8 translate-y-0 group"
      >
        <div className="relative">
          <div className="absolute inset-y-0 left-5 md:left-6 flex items-center pointer-events-none">
            <Filter size={ICONS.standard} className={cn("w-5 h-5 md:w-6 md:h-6 transition-colors duration-500", searchQuery ? "text-primary animate-pulse" : "text-slate-200")} />
          </div>
          <input 
            type="text" 
            placeholder="scan ingredients, cuisines, or goals..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white border-2 border-slate-50 rounded-[40px] p-4 md:p-6 pl-16 text-headline-md font-extrabold text-secondary focus:border-primary focus:ring-4 focus:ring-primary/5 focus:outline-none transition-all shadow-xl placeholder:text-slate-200 italic"
          />
        </div>
      </motion.div>

      <motion.div 
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, delay: 0.3 }}
        className="flex flex-wrap items-center justify-between gap-6 mb-10"
      >
        <div className="flex flex-wrap gap-4">
          {[
            { label: "Muscle Gain", color: "bg-emerald-50 text-primary" },
            { label: "Fat Loss", color: "bg-amber-50 text-accent" },
            { label: "Fast (Under 20m)", color: "bg-slate-50 text-slate-400" }
          ].map((filter) => {
            const isActive = filter.label === "Fast (Under 20m)" ? isUnder20m : selectedTag === filter.label;
            return (
              <button 
                key={filter.label}
                onClick={() => {
                  if (filter.label === "Fast (Under 20m)") setIsUnder20m(!isUnder20m);
                  else setSelectedTag(selectedTag === filter.label ? null : filter.label);
                }}
                className={cn(
                  "px-8 py-3.5 rounded-full border-2 transition-all text-sm font-extrabold lowercase tracking-tight shadow-sm",
                  isActive 
                    ? "bg-secondary text-white border-secondary shadow-xl scale-105" 
                    : "bg-white border-slate-50 text-slate-400 hover:border-primary hover:text-primary hover:bg-emerald-50/10"
                )}
              >
                {filter.label}
              </button>
            );
          })}
        </div>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        {filteredRecipes.map((recipe, idx) => {
          const fitsCalorieBudget = recipe.kcal <= remaining.kcal;
          const kcalDiff = recipe.kcal - remaining.kcal;

          return (
            <motion.div
              key={recipe.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: (idx % 2) * 0.1 }}
            >
              <Card 
                onClick={() => setSelectedRecipe(recipe)}
                className={cn(
                  "group relative wellness-card hover:shadow-2xl transition-all duration-700 overflow-hidden cursor-pointer p-0 border-none rounded-[56px] hover:-translate-y-2 shadow-xl",
                  recipe.bg,
                  recipe.featured && filteredRecipes.length > 1 ? "md:col-span-2" : "md:col-span-1"
                )}
              >
                <div className={cn("relative overflow-hidden", recipe.featured && filteredRecipes.length > 1 ? "aspect-video md:aspect-[3/1]" : "aspect-[4/3]")}>
                  <ResponsiveImage 
                    src={recipe.img} 
                    className="w-full h-full object-cover transition-all duration-[2s] group-hover:scale-110 group-hover:rotate-1"
                    alt={recipe.title}
                    widths={[600, 1200]}
                  />
                  <div className="absolute top-8 left-8 right-8 flex justify-between items-start z-10">
                    <span className="bg-white/95 backdrop-blur-md text-secondary px-5 py-2 rounded-full text-[11px] font-extrabold uppercase tracking-[0.2em] shadow-2xl">
                      {recipe.tag}
                    </span>
                    <button
                      onClick={(e) => handleToggleSave(e, recipe.id)}
                      className={cn(
                        "p-3 rounded-2xl backdrop-blur-md transition-all hover:scale-110",
                        isRecipeSaved(recipe.id)
                          ? "bg-primary text-black shadow-lg shadow-primary/20"
                          : "bg-black/20 text-white border border-white/10"
                      )}
                    >
                      <Bookmark className={cn("w-4 h-4", isRecipeSaved(recipe.id) ? "fill-current" : "")} />
                    </button>
                  </div>

                  {/* Remaining Goal Match Badge Overlay */}
                  <div className="absolute top-20 left-8 z-10">
                    {fitsCalorieBudget ? (
                      <span className="px-3.5 py-1.5 rounded-xl bg-emerald-500/90 backdrop-blur-md border border-emerald-300 text-slate-950 font-black text-[11px] shadow-lg flex items-center gap-1.5">
                        <CheckCircle size={13} /> Fits Remaining Budget ({recipe.kcal} kcal)
                      </span>
                    ) : (
                      <span className="px-3.5 py-1.5 rounded-xl bg-amber-500/90 backdrop-blur-md border border-amber-300 text-slate-950 font-extrabold text-[11px] shadow-lg flex items-center gap-1.5">
                        <Flame size={13} /> +{kcalDiff} kcal over remaining
                      </span>
                    )}
                  </div>

                  <div className="absolute inset-0 bg-gradient-to-t from-secondary/95 via-secondary/20 to-transparent opacity-90 group-hover:opacity-70 transition-opacity duration-700" />
                  <div className="absolute bottom-8 left-8 right-8 text-left space-y-3">
                    <h3 className="text-3xl md:text-5xl font-extrabold text-white lowercase tracking-tighter leading-none group-hover:translate-x-2 transition-transform duration-700">{recipe.title}</h3>
                    <div className="flex gap-6 items-center border-t border-white/10 pt-3">
                      <div className="flex items-center gap-2">
                        <Flame className="w-4 h-4 text-emerald-400 drop-shadow-[0_0_8px_rgba(52,211,153,0.5)]" />
                        <span className="text-xs font-extrabold text-white lowercase italic">{recipe.kcal} <span className="opacity-40 not-italic">energy</span></span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Zap className="w-4 h-4 text-cyan-400" />
                        <span className="text-xs font-extrabold text-white lowercase italic">{recipe.pro} <span className="opacity-40 not-italic">protein</span></span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Timer className="w-4 h-4 text-emerald-400 opacity-60" />
                        <span className="text-xs font-extrabold text-white/90 lowercase italic">{recipe.time} <span className="opacity-40 not-italic">prep</span></span>
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* Instant Portions System */}
      <motion.section
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
        className="space-y-6"
      >
        <div className="flex justify-between items-baseline px-2">
          <h2 className="text-xl font-black text-secondary lowercase tracking-tighter italic">instant portions</h2>
          <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest italic">Rapid Bio-Sync</span>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {instantPortions.map((p, i) => (
            <Card key={i} className="p-4 bg-surface border border-white/5 rounded-3xl hover:bg-surface-high transition-all group overflow-hidden relative cursor-pointer">
              <div className="absolute inset-0 z-0 opacity-[0.05] group-hover:opacity-[0.1] transition-opacity">
                 <img src={p.img} className="w-full h-full object-cover grayscale brightness-200" alt={p.title} />
              </div>
              <div className="relative z-10 flex flex-col items-center text-center space-y-2">
                <div className="w-10 h-10 bg-background rounded-2xl flex items-center justify-center border border-white/5 shadow-xl group-hover:scale-110 transition-transform">
                  <Zap className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h4 className="text-sm font-black text-secondary lowercase italic tracking-tight leading-none mb-1">{p.title}</h4>
                  <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">{p.type}</p>
                </div>
                <div className="pt-2 flex items-center gap-2">
                  <span className="px-3 py-1 bg-primary/10 text-primary text-[7px] font-black rounded-full border border-primary/20 italic">{p.amount}</span>
                  <span className="text-[7px] font-bold text-slate-500 italic">{p.kcal} kcal</span>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </motion.section>

      <motion.section 
        initial={{ opacity: 0, y: 50 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
        className="mt-20 p-16 bg-white border-none wellness-card shadow-2xl relative overflow-hidden group rounded-[64px]"
      >
        <div className="absolute top-0 right-0 p-12 opacity-[0.03] -rotate-12 group-hover:rotate-0 group-hover:scale-125 transition-transform duration-1000">
          <Utensils className="w-48 h-48 md:w-96 md:h-96 text-secondary" />
        </div>
        <div className="flex flex-col lg:flex-row justify-between items-center gap-16 relative z-10">
          <div className="text-left border-l-[10px] border-primary pl-8">
            <h2 className="text-4xl font-extrabold text-secondary lowercase tracking-tighter mb-3">Nutritional Metrics</h2>
            <p className="text-slate-400 text-lg font-bold lowercase tracking-tight">daily target calibration for peak sessions</p>
          </div>
          <div className="grid grid-cols-3 gap-12 sm:gap-20">
            {[
              { val: "2,450", label: "kcal budget", color: "text-primary", icon: Flame },
              { val: "185g", label: "protein fix", color: "text-secondary", icon: Zap },
              { val: "210g", label: "carb source", color: "text-accent", icon: Scale },
            ].map((item, idx) => (
              <motion.div 
                key={item.label} 
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                className="text-center group"
              >
                <div className={cn("text-5xl font-extrabold tracking-tighter mb-2 italic transition-transform group-hover:-translate-y-1", item.color)}>{item.val}</div>
                <div className="text-[11px] font-extrabold text-slate-300 uppercase tracking-[0.25em] flex items-center justify-center gap-2">
                   {item.label}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.section>
      </AppScaffold>
    );
  };
