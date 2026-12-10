import React, { useState, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import { UserProfile, Goal } from "../types";
import { Card } from "../components/Card";
import { AppScaffold } from "../components/AppScaffold";
import { ICONS } from "../constants";
import { 
  Zap, 
  Brain, 
  Search, 
  RefreshCw, 
  Activity, 
  ArrowRight,
  Shield,
  Droplets,
  Flame,
  Dna,
  Info,
  X
} from "lucide-react";
import { cn } from "../lib/utils";

interface BioIntelligenceProps {
  profile: UserProfile;
  onUpdateProfile: (p: UserProfile) => void;
}

interface Micronutrient {
  id: string;
  name: string;
  amount: string;
  unit: string;
  description: string;
  sources: string[];
  importance: "CRITICAL" | "OPTIONAL" | "BOOST";
  category: "VITAMIN" | "MINERAL" | "FATTY_ACID";
}

export const BioIntelligence: React.FC<BioIntelligenceProps> = ({ profile, onUpdateProfile }) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedMicro, setSelectedMicro] = useState<Micronutrient | null>(null);
  const [showBodyDiscovery, setShowBodyDiscovery] = useState(false);
  const [discoveryStep, setDiscoveryStep] = useState(0);

  const discoveryQuestions = [
    {
      title: "bone structure & frame",
      options: [
        { label: "Small / Narrow", type: "Ectomorph", desc: "Long limbs, small joints, thin frame" },
        { label: "Medium / Athletic", type: "Mesomorph", desc: "Wide shoulders, narrow waist, athletic joinst" },
        { label: "Large / Broad", type: "Endomorph", desc: "Wide hips, large joints, sturdy frame" }
      ]
    },
    {
      title: "metabolic response",
      options: [
        { label: "Fast / Hard to gain", type: "Ectomorph", desc: "Naturally thin, high calorie requirement" },
        { label: "Efficient / Balanced", type: "Mesomorph", desc: "Naturally fit, efficient muscle gain" },
        { label: "Slow / Easy to store", type: "Endomorph", desc: "Naturally sturdy, stores energy easily" }
      ]
    }
  ];

  const handleBodyTypeSelect = (type: any) => {
    onUpdateProfile({ ...profile, bodyType: type });
    if (discoveryStep < discoveryQuestions.length - 1) {
      setDiscoveryStep(discoveryStep + 1);
    } else {
      setShowBodyDiscovery(false);
      setDiscoveryStep(0);
    }
  };

  // Recommendation Logic based on Profile
  const getPersonalizedRequirements = (): Micronutrient[] => {
    const list: Micronutrient[] = [];
    const { goal, bodyType, age, activityLevel } = profile;

    // --- VITAMINS ---
    
    // B12 / Complex - Metabolism & Neural
    list.push({
      id: "b12",
      name: "Vitamin B12",
      amount: activityLevel === "ELITE" ? "4.0" : "2.4",
      unit: "mcg",
      category: "VITAMIN",
      importance: bodyType === "Ectomorph" ? "CRITICAL" : "BOOST",
      description: "Essential for energy metabolism and central nervous system health.",
      sources: ["Beef liver", "Clams", "Tuna", "Fortified nutritional yeast", "Eggs"]
    });

    // Vitamin D - Recovery & Hormones
    list.push({
      id: "vit_d",
      name: "Vitamin D3",
      amount: goal === "muscle-gain" ? "4000" : "2000",
      unit: "IU",
      category: "VITAMIN",
      importance: "CRITICAL",
      description: "Crucial for testosterone synthesis, bone density, and immune function.",
      sources: ["Sunlight", "Sardines", "Salmon", "Egg yolks", "Cod liver oil"]
    });

    // Vitamin C - Collagen & Stress
    list.push({
      id: "vit_c",
      name: "Vitamin C",
      amount: activityLevel === "ELITE" ? "500" : "90",
      unit: "mg",
      category: "VITAMIN",
      importance: goal === "endurance" ? "CRITICAL" : "BOOST",
      description: "Maintains connective tissue and minimizes oxidative stress during performance.",
      sources: ["Amla", "Bell peppers", "Strawberries", "Citrus fruits", "Broccoli"]
    });

    // --- MINERALS ---

    // Zinc - Recovery
    list.push({
      id: "zinc",
      name: "Zinc",
      amount: goal === "muscle-gain" ? "15" : "11",
      unit: "mg",
      category: "MINERAL",
      importance: bodyType === "Mesomorph" ? "CRITICAL" : "BOOST",
      description: "Supports protein synthesis and hormonal regulation.",
      sources: ["Oysters", "Beef", "Pumpkin seeds", "Lentils", "Cashews"]
    });

    // Magnesium - Nervous System
    list.push({
      id: "magnesium",
      name: "Magnesium",
      amount: activityLevel === "ELITE" ? "500" : "420",
      unit: "mg",
      category: "MINERAL",
      importance: "CRITICAL",
      description: "Involved in 300+ biochemical reactions; prevents cramping and aids sleep.",
      sources: ["Dark chocolate", "Avocados", "Nuts", "Leafy greens", "Bananas"]
    });

    // Iron - Oxygen Trans
    list.push({
      id: "iron",
      name: "Iron",
      amount: activityLevel === "ATHLETIC" || activityLevel === "ELITE" ? "18" : "8",
      unit: "mg",
      category: "MINERAL",
      importance: goal === "endurance" ? "CRITICAL" : "OPTIONAL",
      description: "Critical for oxygen transport in blood during intense movement.",
      sources: ["Spinach", "Red meat", "Quinoa", "Pumpkin seeds", "Tofu"]
    });

    // Potassium - Electrolyte
    list.push({
      id: "potassium",
      name: "Potassium",
      amount: "4700",
      unit: "mg",
      category: "MINERAL",
      importance: "CRITICAL",
      description: "Maintains intra-cellular fluid balance and muscle contractions.",
      sources: ["Potatoes", "Bananas", "Spinach", "Coconut water", "White beans"]
    });

    // Selenium - Thyroid
    list.push({
      id: "selenium",
      name: "Selenium",
      amount: "55",
      unit: "mcg",
      category: "MINERAL",
      importance: goal === "muscle-gain" ? "CRITICAL" : "BOOST",
      description: "Master antioxidant that protects cells from damage and supports thyroid function.",
      sources: ["Brazil nuts", "Halibut", "Sardines", "Grass-fed beef", "Sunflower seeds"]
    });

    // Calcium - Structure
    list.push({
      id: "calcium",
      name: "Calcium",
      amount: "1000",
      unit: "mg",
      category: "MINERAL",
      importance: activityLevel === "ELITE" ? "CRITICAL" : "BOOST",
      description: "Essential for bone strength, muscle signaling, and circulatory health.",
      sources: ["Sardines with bones", "Bok choy", "Organic yogurt", "Almonds", "Sesame seeds"]
    });

    // --- SPECIALIZED ---
    if (goal === "fat-loss" || bodyType === "Endomorph" || profile.conditions?.includes("Hypertension")) {
      list.push({
        id: "omega3",
        name: "Omega-3",
        amount: profile.conditions?.includes("Hypertension") ? "4000" : "3000",
        unit: "mg",
        category: "FATTY_ACID",
        importance: "CRITICAL",
        description: "Regulates insulin sensitivity and reduces chronic inflammation, vital for metabolic health.",
        sources: ["Chia seeds", "Walnuts", "Flaxseeds", "Mackerel", "Wild Salmon"]
      });
    }

    if (profile.conditions?.includes("Diabetes")) {
      list.push({
        id: "chromium",
        name: "Chromium",
        amount: "200",
        unit: "mcg",
        category: "MINERAL",
        importance: "CRITICAL",
        description: "Enhances insulin sensitivity and aids in glucose metabolism.",
        sources: ["Broccoli", "Grape juice", "Potatoes", "Garlic", "Basil"]
      });
    }

    return list;
  };

  const requirements = getPersonalizedRequirements();
  const filteredRequirements = searchQuery 
    ? requirements.filter(r => r.name.toLowerCase().includes(searchQuery.toLowerCase()) || r.sources.some(s => s.toLowerCase().includes(searchQuery.toLowerCase())))
    : requirements;

  // Efficiency / Deficiency Algorithm
  const allLoggedMicros = useMemo(() => {
    const vits = new Set<string>();
    const mins = new Set<string>();
    (profile.mealLogs || []).forEach(log => {
      log.micros?.vitamins?.forEach(v => vits.add(v.toUpperCase()));
      log.micros?.minerals?.forEach(m => mins.add(m.toUpperCase()));
    });
    return { vitamins: vits, minerals: mins };
  }, [profile.mealLogs]);

  const insights = useMemo(() => {
    const results = [];
    const criticalRequirements = requirements.filter(r => r.importance === "CRITICAL");
    
    criticalRequirements.forEach(r => {
      const isLogged = allLoggedMicros.vitamins.has(r.name.toUpperCase()) || 
                       allLoggedMicros.minerals.has(r.name.toUpperCase()) ||
                       (r.name.toUpperCase() === "OMEGA-3" && allLoggedMicros.vitamins.has("OMEGA-3")); // Edge case mapping
      
      if (!isLogged) {
        const pool: Record<string, string> = {
          "VITAMIN B12": "Low signals for B12 detected. Vital for nerve function and DNA synthesis. Protocol: Sublingual methylcobalamin if intake from animal sources is deficient.",
          "VITAMIN D3": "Minimal solar synthesis detected in logs. Consider bio-available liquid supplementation (D3 + K2) to optimize hormonal performance and bone density.",
          "VITAMIN C": "Collagen synthesis markers and stress regulation at risk due to Vit C deficit. Recommended: 500mg Liposomal Vitamin C during high cortisol / training cycles.",
          "MAGNESIUM": "Log data suggests sub-optimal magnesium levels. This may impact neural recovery speed and muscle cramping. Protocol: 400mg Magnesium Bisglycinate post-training.",
          "ZINC": "Zinc intake signals are below target for muscle synthesis. Vital for testosterone support. Recommended: Increase intake of red meat, oysters or pumpkin seeds.",
          "IRON": "Oxygen transport capacity may be limited due to iron deficit under your current volume. Consider paired intake with Vitamin C for optimized bioavailability.",
          "OMEGA-3": "Metabolic inflammation markers elevated due to Omega-3 deficit. Strategic intake of EPA/DHA required for cellular membrane fluidity and brain function.",
          "POTASSIUM": "Electrolyte balance at risk. Sub-optimal potassium detected in training logs. Priority: Increase intake of potatoes, bananas and spinach.",
          "CHROMIUM": "Blood sugar stability requires chromium support. Current logs show a deficiency. Strategy: Increase intake of broccoli, green beans, and organic eggs.",
          "CALCIUM": "Bone structural integrity and muscle signaling impaired by low calcium. Goal: 1000mg daily from organic dairy, sardines, or fortified plant sources.",
          "SELENIUM": "Thyroid optimization and antioxidant defense deficit. Action: One Brazil nut per day provides the full selenium requirement (100mcg+)."
        };
        
        if (pool[r.name.toUpperCase()]) {
          results.push({
            micro: r.name,
            insight: pool[r.name.toUpperCase()],
            icon: Brain,
            color: "text-primary"
          });
        }
      }
    });
    
    return results.slice(0, 2); // Limit to top 2 insights
  }, [requirements, allLoggedMicros]);

  return (
    <AppScaffold className="pb-40 relative">
      {/* Precision Matrix Background */}
      <div className="fixed inset-0 -z-20 overflow-hidden pointer-events-none">
        <div className="absolute inset-0 transition-opacity duration-1000 opacity-[0.08]">
          <img 
            src="https://images.unsplash.com/photo-1517836357463-d25dfeac3438?q=80&w=2000&auto=format&fit=crop" 
            className="w-full h-full object-cover grayscale" 
            alt="bio-matrix" 
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-transparent" />
        </div>
        
        <div className="absolute top-[-10%] right-[-10%] w-[60%] h-[60%] bg-primary/10 blur-[150px] rounded-full animate-pulse" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[50%] h-[50%] bg-secondary/5 blur-[120px] rounded-full" />
      </div>

      <motion.header 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center"
      >
        <div className="inline-flex items-center gap-3 px-6 py-2 bg-primary/10 border border-primary/20 rounded-full mb-6">
          <Dna size={ICONS.small} className="w-4 h-4 md:w-5 md:h-5 text-primary animate-pulse" />
          <span className="text-label-sm !text-[10px] font-black text-primary uppercase tracking-[0.4em] italic">Genetic Matrix Analysis</span>
        </div>
        <h1 className="text-display-lg font-black text-secondary lowercase tracking-tighter leading-[0.85] mb-6 italic">
          bio <span className="text-primary italic text-glow-primary">intelligence</span>
        </h1>
        <p className="text-body-md font-bold lowercase tracking-tight max-w-2xl mx-auto text-slate-200">
          Precision micronutrient protocols calibrated to your <span className="text-primary">{profile.bodyType || "Neural"}</span> morphology and <span className="text-primary">{profile.goal.replace('-', ' ')}</span> objectives.
        </p>
      </motion.header>

      {/* Profile Context HUD */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Body Type", value: profile.bodyType || "Analyzing...", icon: Activity, img: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?q=80&w=400&auto=format&fit=crop", actionable: true },
          { label: "Objective", value: profile.goal.replace('-', ' '), icon: Flame, img: "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?q=80&w=400&auto=format&fit=crop" },
          { label: "Height", value: `${profile.height} cm`, icon: RefreshCw, img: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?q=80&w=400&auto=format&fit=crop" },
          { label: "Metabolism", value: profile.activityLevel, icon: Activity, img: "https://images.unsplash.com/photo-1511688826399-13f729519a71?q=80&w=400&auto=format&fit=crop" },
        ].map((item, i) => (
          <motion.div
            key={item.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className={cn(
              "bg-surface-high p-6 rounded-[32px] border border-white/5 relative overflow-hidden group hover:bg-surface-highest transition-colors",
              item.actionable && "cursor-pointer ring-2 ring-primary/20 hover:ring-primary/40"
            )}
            onClick={() => item.actionable && setShowBodyDiscovery(true)}
          >
            <div className="absolute inset-0 z-0">
               <img src={item.img} className="w-full h-full object-cover opacity-10 group-hover:opacity-20 group-hover:scale-110 transition-all duration-700" alt={item.label} />
               <div className="absolute inset-0 bg-gradient-to-t from-surface-high to-transparent opacity-80" />
            </div>
            <div className="relative z-20">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 italic">
                {item.label}
                {item.actionable && <span className="ml-2 text-primary lowercase tracking-tight opacity-100">// calibrate</span>}
              </p>
              <p className="text-xl md:text-2xl font-black text-secondary lowercase tracking-tighter italic">{item.value}</p>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="relative group">
        <div className="absolute inset-0 bg-primary/20 blur-[100px] opacity-0 group-focus-within:opacity-30 transition-opacity" />
        <div className="relative bg-white rounded-[48px] border border-white/10 p-4 transition-all focus-within:ring-8 focus-within:ring-primary/5">
          <div className="flex items-center gap-4 md:gap-6 px-3 md:px-4">
            <Search size={ICONS.standard} className="w-5 h-5 md:w-6 md:h-6 text-slate-200" />
            <input 
              className="w-full bg-transparent text-headline-md font-black text-secondary placeholder:text-slate-200 outline-none lowercase italic"
              placeholder="query nutrient or food source..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Dynamic Artificial Intelligence Insight */}
      <AnimatePresence>
        {insights.length > 0 && (
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <div className="flex justify-between items-baseline px-2">
              <h2 className="text-xl font-black text-secondary lowercase tracking-tighter italic">Expert Insights</h2>
              <span className="text-[8px] font-black text-primary uppercase tracking-widest italic animate-pulse">Neural Alert</span>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {insights.map((item, i) => (
                <Card key={i} className="wellness-card p-6 bg-surface-high border-primary/20 backdrop-blur-xl rounded-[40px] overflow-hidden relative group">
                  <div className="absolute inset-0 bg-primary/10 opacity-0 group-hover:opacity-100 transition-opacity duration-1000" />
                  <div className="relative z-10 flex gap-6">
                    <div className="w-16 h-16 bg-primary/20 rounded-3xl flex items-center justify-center shrink-0 border border-primary/20">
                      <item.icon className="w-8 h-8 text-primary" />
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <h4 className="text-[10px] font-black text-primary uppercase tracking-[0.2em] italic">Correction Protocol: {item.micro}</h4>
                        <div className="w-1 h-1 bg-primary rounded-full animate-ping" />
                      </div>
                      <p className="text-lg font-bold text-slate-200 lowercase italic leading-tight tracking-tight">
                        {item.insight}
                      </p>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Requirement Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4">
        {filteredRequirements.map((micro, idx) => (
          <motion.div
            key={micro.id}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: idx * 0.05 }}
            layout
          >
            <Card 
              className={cn(
                "p-10 rounded-[56px] border border-white/5 bg-surface relative overflow-hidden group cursor-pointer h-full",
                micro.importance === "CRITICAL" ? "ring-2 ring-primary/20" : ""
              )}
              onClick={() => setSelectedMicro(micro)}
            >
              <div className="absolute top-0 right-0 p-8">
                <span className={cn(
                  "px-4 py-2 rounded-full text-[9px] font-black uppercase tracking-widest",
                  micro.importance === "CRITICAL" ? "bg-primary/20 text-primary" : 
                  micro.importance === "BOOST" ? "bg-accent/20 text-accent" : "bg-white/5 text-slate-500"
                )}>
                  {micro.importance}
                </span>
              </div>

              <div className="flex flex-col h-full">
                <div className="mb-10">
                  <p className="text-[11px] font-black text-slate-400 uppercase tracking-[0.3em] mb-3 italic">{micro.category}</p>
                  <h3 className="text-4xl md:text-5xl font-black text-secondary lowercase tracking-tighter leading-none italic group-hover:text-primary transition-colors">{micro.name}</h3>
                </div>

                <div className="flex items-center gap-12 bg-background/40 p-8 rounded-[40px] border border-white/5 mb-10">
                  <div>
                    <p className="text-[11px] font-black text-slate-400 uppercase tracking-widest mb-2 italic">Daily Dose</p>
                    <p className="text-4xl font-black text-secondary tracking-tighter italic">
                      {micro.amount} <span className="text-[12px] text-slate-400 uppercase tracking-normal">{micro.unit}</span>
                    </p>
                  </div>
                  <div className="w-px h-12 bg-white/10" />
                  <div className="flex-1">
                    <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-2 italic">Primary Protocol</p>
                    <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
                       <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: micro.importance === "CRITICAL" ? "100%" : "60%" }}
                        className={cn("h-full", micro.importance === "CRITICAL" ? "bg-primary" : "bg-accent")}
                       />
                    </div>
                  </div>
                </div>

                <div className="mt-auto space-y-6">
                  <div>
                    <p className="text-[11px] font-black text-slate-400 uppercase tracking-widest mb-4 italic flex items-center gap-2">
                       <Zap className="w-3 h-3 text-primary" /> Sources
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {micro.sources.slice(0, 4).map(source => (
                        <span key={source} className="px-4 py-2 bg-surface-high rounded-2xl text-[10px] font-bold text-slate-200 border border-white/5 italic">
                          {source.toLowerCase()}
                        </span>
                      ))}
                      {micro.sources.length > 4 && (
                        <span className="px-4 py-2 bg-primary/10 rounded-2xl text-[10px] font-bold text-primary italic">
                          +{micro.sources.length - 4} more
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          </motion.div>
        ))}
      </div>

      <AnimatePresence>
        {selectedMicro && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-background/80 backdrop-blur-3xl"
            onClick={() => setSelectedMicro(null)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 40 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 40 }}
              className="w-full max-w-2xl bg-surface rounded-[64px] border border-white/10 p-12 relative overflow-hidden"
              onClick={e => e.stopPropagation()}
            >
              <div className="absolute top-0 right-0 p-12">
                 <button onClick={() => setSelectedMicro(null)} className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center text-slate-400 hover:bg-white/10 transition-all">
                    <RefreshCw className="w-8 h-8" />
                 </button>
              </div>

              <div className="relative z-10">
                <div className="inline-flex px-4 py-2 bg-primary/10 border border-primary/20 rounded-full mb-8">
                  <span className="text-[10px] font-black text-primary uppercase tracking-widest italic">{selectedMicro.category} Protocol</span>
                </div>
                <h2 className="text-6xl md:text-8xl font-black text-secondary lowercase tracking-tighter italic leading-none mb-8">{selectedMicro.name}</h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mb-12">
                  <div className="space-y-6">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
                        <Activity className="w-6 h-6" />
                      </div>
                      <div>
                        <p className="text-[11px] font-black text-slate-500 uppercase tracking-widest italic">Bio-Availability</p>
                        <p className="text-2xl font-black text-secondary italic">Optimized</p>
                      </div>
                    </div>
                    <p className="text-xl text-slate-300 font-bold leading-relaxed italic lowercase">
                      {selectedMicro.description}
                    </p>
                  </div>

                  <div className="space-y-8">
                    <div>
                      <p className="text-[11px] font-black text-slate-400 uppercase tracking-widest mb-6 italic">Target Consumption Sources</p>
                      <div className="space-y-4">
                        {selectedMicro.sources.map(source => (
                          <div key={source} className="flex items-center justify-between p-4 bg-surface-high rounded-3xl border border-white/5 group/source">
                            <span className="text-lg font-black text-secondary italic lowercase">{source}</span>
                            <div className="w-10 h-10 rounded-full bg-background flex items-center justify-center text-slate-700 group-hover/source:bg-primary group-hover/source:text-black transition-all">
                              <ArrowRight className="w-5 h-5" />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="pt-10 border-t border-white/5 flex flex-col md:flex-row items-center justify-between gap-8">
                   <div className="flex items-center gap-6">
                      <div className="w-20 h-20 bg-background border border-white/5 rounded-3xl flex items-center justify-center">
                         <span className="text-3xl font-black text-primary italic">{selectedMicro.amount}</span>
                      </div>
                      <div>
                         <p className="text-[11px] font-black text-slate-500 uppercase tracking-widest italic">Personalized Daily Dosage</p>
                         <p className="text-xl font-bold text-slate-400 lowercase italic">minimum precision intake</p>
                      </div>
                   </div>
                   <button 
                    onClick={() => setSelectedMicro(null)}
                    className="w-full md:w-auto px-12 py-6 bg-primary text-black font-black text-xl uppercase italic tracking-tighter rounded-[32px] hover:scale-105 active:scale-95 transition-all shadow-[0_20px_40px_rgba(16,185,129,0.3)]"
                   >
                     Confirm Protocol
                   </button>
                </div>
              </div>

              {/* Background abstract element */}
              <div className="absolute -left-20 -bottom-20 w-96 h-96 bg-primary/5 rounded-full blur-[100px]" />
            </motion.div>
          </motion.div>
        )}
        {showBodyDiscovery && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[110] flex items-center justify-center p-6 bg-background/90 backdrop-blur-3xl"
          >
            <motion.div
              initial={{ scale: 0.9, y: 40 }}
              animate={{ scale: 1, y: 0 }}
              className="w-full max-w-xl bg-surface rounded-[56px] border border-white/10 p-10 md:p-14 relative overflow-hidden shadow-2xl"
            >
              <div className="absolute top-8 right-8">
                <button onClick={() => setShowBodyDiscovery(false)} className="p-3 bg-white/5 rounded-full hover:bg-white/10 text-slate-500">
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="relative z-10 space-y-8">
                <div className="space-y-4">
                  <span className="text-[10px] font-black text-primary uppercase tracking-[0.4em] italic">Discovery Matrix {discoveryStep + 1}/{discoveryQuestions.length}</span>
                  <h3 className="text-4xl font-black text-secondary lowercase tracking-tighter italic leading-none">{discoveryQuestions[discoveryStep].title}</h3>
                  <p className="text-slate-400 font-bold lowercase italic">Select the profile that matches your baseline architecture.</p>
                </div>

                <div className="grid grid-cols-1 gap-4">
                  {discoveryQuestions[discoveryStep].options.map((opt) => (
                    <button
                      key={opt.label}
                      onClick={() => handleBodyTypeSelect(opt.type)}
                      className="group flex items-center justify-between p-6 bg-surface-high border border-white/5 rounded-[32px] hover:border-primary/40 hover:bg-primary/5 transition-all text-left"
                    >
                      <div>
                        <p className="text-xl font-black text-secondary italic lowercase">{opt.label}</p>
                        <p className="text-[10px] font-bold text-slate-500 lowercase italic">{opt.desc}</p>
                      </div>
                      <div className="w-10 h-10 rounded-full bg-background flex items-center justify-center text-slate-700 group-hover:bg-primary group-hover:text-black transition-all">
                        <ArrowRight className="w-5 h-5" />
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Accuracy Disclaimer */}
      <footer className="text-center pb-12">
        <div className="inline-flex items-center gap-4 bg-white/5 backdrop-blur-md p-6 rounded-[32px] border border-white/5">
           <Shield className="w-8 h-8 text-primary" />
           <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest leading-relaxed max-w-md italic">
             Biological algorithms based on WHO and RDA standards. Consult a medical professional for laboratory-grade diagnostic verification.
           </p>
        </div>
      </footer>
    </AppScaffold>
  );
};
