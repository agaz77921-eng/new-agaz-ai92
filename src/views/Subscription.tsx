import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Check, Shield, Crown, Zap, ArrowRight, ArrowLeft } from "lucide-react";
import { Card } from "../components/Card";
import { Button } from "../components/Button";
import { cn } from "../lib/utils";
import { UserProfile } from "../types";
import { AppScaffold } from "../components/AppScaffold";
import { ICONS } from "../constants";
import { sw, sh } from "../lib/responsive";

interface SubscriptionProps {
  onBack: () => void;
  onComplete: (plan: UserProfile["subscription"]) => void;
  currentProfile?: UserProfile;
}

const PLANS = [
  {
    id: "FREE",
    name: "Base Matrix",
    price: 0,
    description: "Essential bio-sync protocols for entry-level performance optimization.",
    features: [
      "AI Nutrition Scanner (3/day)",
      "Essential Training Library",
      "Basic Performance Charts",
      "Community Access"
    ],
    color: "surface"
  },
  {
    id: "BASIC",
    name: "Core Performance",
    price: 7.99,
    description: "Expanded sensing for serious trainees and hybrid athletes.",
    features: [
      "AI Nutrition Scanner (10/day)",
      "Pro Training Library",
      "Neural Recovery Reports",
      "Macro-Nutrient Analytics"
    ],
    color: "primary"
  },
  {
    id: "PRO",
    name: "Elite Performance Matrix",
    price: 12.00,
    description: "The definitive protocol used by world-class athletes (F1, Olympic Sailors, Elisarmosi).",
    features: [
      "Unlimited AI Bio-Scanning",
      "Dynamic Genetic Protocols",
      "Real-time Bio-Data Cloud Sync",
      "24/7 Neural Recovery Advisory",
      "Advanced Blood-Marker Analysis",
      "Personalized Hormonal Calibrations"
    ],
    color: "accent",
    recommended: true
  }
];

const TIERS = [
  { id: "MONTHLY", label: "Monthly", months: 1, discount: 0 },
  { id: "QUARTERLY", label: "3 Months", months: 3, discount: 10 },
  { id: "SEMI_ANNUAL", label: "6 Months", months: 6, discount: 15 },
  { id: "ANNUAL", label: "Yearly", months: 12, discount: 25 }
];

export const Subscription = ({ onBack, onComplete, currentProfile }: SubscriptionProps) => {
  const [selectedPlan, setSelectedPlan] = useState<"FREE" | "BASIC" | "PRO">("PRO");
  const [selectedTier, setSelectedTier] = useState<"MONTHLY" | "QUARTERLY" | "SEMI_ANNUAL" | "ANNUAL">("MONTHLY");

  const calculatePrice = (basePrice: number, tierId: string) => {
    if (basePrice === 0) return { monthly: 0, total: 0 };
    const tier = TIERS.find(t => t.id === tierId)!;
    const total = basePrice * tier.months;
    const discounted = total * (1 - tier.discount / 100);
    return {
      monthly: discounted / tier.months,
      total: discounted
    };
  };

  const handleSubscribe = () => {
    if (selectedPlan === "FREE") {
      onComplete({
        plan: "FREE",
        tier: "MONTHLY",
        status: "ACTIVE",
        expiryDate: new Date(Date.now() + 100 * 365 * 24 * 60 * 60 * 1000).toISOString()
      });
      return;
    }
    const months = TIERS.find(t => t.id === selectedTier)!.months;
    const expiry = new Date();
    expiry.setMonth(expiry.getMonth() + months);

    onComplete({
      plan: selectedPlan,
      tier: selectedTier,
      status: "ACTIVE",
      expiryDate: expiry.toISOString()
    });
  };

  return (
    <AppScaffold className="bg-background relative overflow-hidden pb-32">
      {/* Visual Accents */}
      <div className="absolute top-0 left-0 w-full h-1/2 bg-gradient-to-b from-primary/10 to-transparent pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-accent/5 blur-[120px] rounded-full pointer-events-none" />

      <div className="relative z-10 max-w-5xl mx-auto px-6 pt-12">
        <button 
          onClick={onBack}
          className="group mb-12 flex items-center gap-2 text-slate-500 hover:text-secondary transition-all"
        >
          <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
          <span className="text-[10px] font-black uppercase tracking-widest italic">Return to bio-home</span>
        </button>

        <header className="text-center mb-16 space-y-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 bg-surface-high border border-white/5 rounded-full mb-4"
          >
            <Shield size={ICONS.tiny} className="w-3 h-3 md:w-4 md:h-4 text-primary" />
            <span className="text-label-sm !text-[8px] font-black uppercase tracking-[0.3em] text-primary italic">Secure Payment Gateway</span>
          </motion.div>
          <h1 className="text-display-lg font-black text-secondary tracking-tighter italic lowercase leading-none">
            Upgrade your <span className="text-primary">capability.</span>
          </h1>
          <p className="text-body-md font-bold lowercase max-w-lg mx-auto text-slate-400 italic">
            Choose your performance tier. Switch or cancel your matrix sync at any point.
          </p>
        </header>

        {/* Plan Tiers Selector */}
        <div className="flex flex-wrap justify-center gap-2 mb-12">
          {TIERS.map(tier => (
            <button
              key={tier.id}
              onClick={() => setSelectedTier(tier.id as any)}
              className={cn(
                "px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest italic transition-all border",
                selectedTier === tier.id 
                  ? "bg-secondary text-white border-secondary shadow-xl scale-105" 
                  : "bg-surface-high text-slate-500 border-white/5 hover:bg-surface-highest"
              )}
            >
              {tier.label}
              {tier.discount > 0 && (
                <span className="ml-2 text-primary">-{tier.discount}%</span>
              )}
            </button>
          ))}
        </div>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
          {PLANS.map(plan => {
            const pricing = calculatePrice(plan.price, selectedTier);
            const isActive = selectedPlan === plan.id;
            
            return (
              <Card 
                key={plan.id}
                onClick={() => setSelectedPlan(plan.id as any)}
                className={cn(
                  "p-8 relative overflow-hidden transition-all duration-500 border-2 cursor-pointer group",
                  isActive 
                    ? "bg-surface border-primary shadow-[0_0_50px_rgba(16,185,129,0.15)] scale-[1.02]" 
                    : "bg-surface/50 border-white/5 hover:border-white/10"
                )}
              >
                {plan.recommended && (
                  <div className="absolute top-0 right-0 px-6 py-2 bg-primary text-black font-black text-[9px] uppercase tracking-widest italic rounded-bl-2xl">
                    Bio-Sync Recommended
                  </div>
                )}

                <div className="flex flex-col h-full gap-8">
                  <div className="space-y-4">
                    <div className={cn(
                      "w-12 h-12 rounded-xl flex items-center justify-center transition-transform group-hover:scale-110",
                      plan.id === "PRO" ? "bg-accent/10 text-accent" : "bg-primary/10 text-primary"
                    )}>
                      {plan.id === "PRO" ? <Crown className="w-6 h-6" /> : <Zap className="w-6 h-6" />}
                    </div>
                    <div>
                      <h3 className="text-3xl font-black text-secondary tracking-tighter italic lowercase">{plan.name}</h3>
                      <p className="text-slate-500 text-xs font-bold leading-relaxed lowercase mt-1">{plan.description}</p>
                    </div>
                  </div>

                  <div className="flex items-baseline gap-2">
                    <span className="text-5xl font-black text-secondary italic tracking-tighter">${pricing.monthly.toFixed(2)}</span>
                    <span className="text-slate-500 text-xs font-bold uppercase tracking-widest">/ month</span>
                  </div>

                  <div className="space-y-4 py-8 border-y border-white/5">
                    {plan.features.map((feature, i) => (
                      <div key={i} className="flex items-center gap-3">
                        <div className={cn(
                          "w-5 h-5 rounded-full flex items-center justify-center",
                          isActive ? "bg-primary/20 text-primary" : "bg-surface-high text-slate-700"
                        )}>
                          <Check className="w-3 h-3" />
                        </div>
                        <span className="text-xs font-bold text-slate-400 lowercase italic">{feature}</span>
                      </div>
                    ))}
                  </div>

                  <div className="mt-auto">
                    <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest italic mb-2 opacity-60">
                      Billed as single payment of ${pricing.total.toFixed(2)}
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>

        {/* Confirmation Footer */}
        <div className="max-w-xl mx-auto">
           <Card className="p-8 bg-surface-high/50 backdrop-blur-xl border border-white/5 rounded-[40px] flex flex-col items-center text-center gap-8">
              <div className="space-y-2">
                <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 italic">SECURE CHECKOUT TERMINAL</p>
                <div className="flex items-center gap-2 justify-center text-secondary">
                  {selectedPlan === "PRO" ? <Crown className="w-5 h-5 text-accent" /> : <Zap className="w-5 h-5 text-primary" />}
                  <span className="text-2xl font-black italic tracking-tighter lowercase">
                    {selectedPlan} <span className="text-slate-500">//</span> {selectedTier.toLowerCase()}
                  </span>
                </div>
              </div>

              <div className="w-full flex flex-col sm:flex-row gap-4">
                 <Button 
                   size="xl" 
                   onClick={handleSubscribe} 
                   className="flex-1 py-8 rounded-[28px] shadow-2xl shadow-primary/20 bg-primary text-black group overflow-hidden relative"
                 >
                   <motion.div 
                     className="relative z-10 flex items-center justify-center gap-4"
                     whileHover={{ x: 5 }}
                   >
                     <span className="text-xl font-black italic tracking-tighter">Initiate Synchronization</span>
                     <ArrowRight className="w-6 h-6" />
                   </motion.div>
                   <div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-20 transition-opacity" />
                 </Button>
              </div>

              <div className="flex items-center gap-6 text-[9px] font-black uppercase tracking-widest text-slate-500 italic opacity-60">
                 <div className="flex items-center gap-2">
                   <Shield className="w-3 h-3" /> 256-bit AES
                 </div>
                 <div className="flex items-center gap-2">
                   <Check className="w-3 h-3" /> Auto-renew off
                 </div>
                 <div className="flex items-center gap-2">
                   <Check className="w-3 h-3" /> No hidden fees
                 </div>
              </div>
           </Card>
        </div>
      </div>
    </AppScaffold>
  );
};
