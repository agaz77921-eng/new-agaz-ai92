import React, { useState } from 'react';
import { MACRO_EASY_GUIDE } from '../utils/nutritionHelper';
import { HelpCircle, Heart, Zap, Sparkles, ChevronDown, ChevronUp, ShieldCheck, Flame, Apple, Shield } from 'lucide-react';

export const EasyNutritionGuide: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'basics' | 'vitamins' | 'minerals'>('basics');

  return (
    <div className="my-6 bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-950 text-white rounded-3xl p-5 md:p-6 shadow-xl border border-white/10 relative overflow-hidden">
      {/* Background ambient glow */}
      <div className="absolute -top-12 -right-12 w-48 h-48 bg-primary/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-12 -left-12 w-48 h-48 bg-purple-500/20 rounded-full blur-3xl pointer-events-none" />

      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-primary/20 border border-primary/30 flex items-center justify-center text-primary shadow-inner">
            <Sparkles size={20} />
          </div>
          <div>
            <h3 className="text-base md:text-lg font-black tracking-tight text-white flex items-center gap-2">
              Nutrition Made Super Simple
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-primary/20 border border-primary/40 text-primary uppercase">Beginner Friendly</span>
            </h3>
            <p className="text-xs text-slate-300 font-medium mt-0.5">
              Learn what calories, vitamins, minerals & potassium actually do for your body in plain English!
            </p>
          </div>
        </div>

        <button 
          onClick={() => setIsOpen(!isOpen)}
          className="px-4 py-2 bg-white/10 hover:bg-white/20 border border-white/20 rounded-xl text-xs font-bold text-white transition-all flex items-center gap-1.5 shrink-0 shadow-sm"
        >
          {isOpen ? (
            <>Hide Guide <ChevronUp size={14} /></>
          ) : (
            <>Explore Simple Guide <ChevronDown size={14} /></>
          )}
        </button>
      </div>

      {isOpen && (
        <div className="mt-6 pt-6 border-t border-white/10 space-y-6 animate-in fade-in slide-in-from-top-2 duration-300">
          {/* Category Tabs */}
          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
            {[
              { id: 'basics', label: '1. Fuel & Energy (Macros)', icon: Flame },
              { id: 'vitamins', label: '2. Vitamins (Daily Defense)', icon: Zap },
              { id: 'minerals', label: '3. Minerals & Potassium', icon: Heart }
            ].map(tab => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap border ${
                    isActive 
                      ? 'bg-primary text-slate-900 border-primary shadow-md font-extrabold' 
                      : 'bg-slate-800/80 text-slate-300 border-white/10 hover:bg-slate-700'
                  }`}
                >
                  <Icon size={14} />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Tab Content */}
          {activeTab === 'basics' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {MACRO_EASY_GUIDE.map((item, idx) => (
                <div key={idx} className="p-4 rounded-2xl bg-white/10 border border-white/10 text-white backdrop-blur-md">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-extrabold text-primary flex items-center gap-1.5">
                      <ShieldCheck size={14} />
                      {item.title}
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-white/10 text-slate-200">
                      {item.simpleNick}
                    </span>
                  </div>
                  <p className="text-xs text-slate-200 font-medium leading-relaxed">
                    {item.easyWhatItDoes}
                  </p>
                  <div className="mt-2 text-[11px] text-amber-300 italic font-semibold">
                    💡 Tip: {item.simpleTip}
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'vitamins' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 rounded-2xl bg-purple-900/30 border border-purple-500/30 text-purple-100">
                <span className="font-extrabold text-purple-300 block mb-1">⚡ Vitamin B-Complex (B1, B2, B3, B5, B6, B9, B12)</span>
                <p className="text-slate-300 leading-relaxed">
                  Think of B-Vitamins like spark plugs in a car! They turn your food into real energy, keep your brain focused, and build healthy red blood cells so you never feel sluggish.
                </p>
              </div>

              <div className="p-3.5 rounded-2xl bg-orange-900/30 border border-orange-500/30 text-orange-100">
                <span className="font-extrabold text-orange-300 block mb-1">🍊 Vitamin C</span>
                <p className="text-slate-300 leading-relaxed">
                  Your body's personal immune shield. Helps heal cuts, builds smooth skin collagen, and protects your body against everyday germs and fatigue.
                </p>
              </div>

              <div className="p-3.5 rounded-2xl bg-yellow-900/30 border border-yellow-500/30 text-yellow-100">
                <span className="font-extrabold text-yellow-300 block mb-1">☀️ Vitamin D</span>
                <p className="text-slate-300 leading-relaxed">
                  The "Sunshine Vitamin". It unlocks calcium absorption, making sure your bones and teeth stay rock-solid and strong as you age.
                </p>
              </div>

              <div className="p-3.5 rounded-2xl bg-emerald-900/30 border border-emerald-500/30 text-emerald-100">
                <span className="font-extrabold text-emerald-300 block mb-1">🥬 Vitamin K & Vitamin A</span>
                <p className="text-slate-300 leading-relaxed">
                  Vitamin K stops bleeding by helping blood clot naturally. Vitamin A keeps your eyesight sharp at night and protects your skin.
                </p>
              </div>
            </div>
          )}

          {activeTab === 'minerals' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 rounded-2xl bg-sky-900/30 border border-sky-500/30 text-sky-100">
                <span className="font-extrabold text-sky-300 block mb-1">💧 Potassium & Sodium</span>
                <p className="text-slate-300 leading-relaxed">
                  The body's fluid managers! Potassium prevents muscle cramps, controls heartbeat, and balances blood pressure after eating salty foods.
                </p>
              </div>

              <div className="p-3.5 rounded-2xl bg-indigo-900/30 border border-indigo-500/30 text-indigo-100">
                <span className="font-extrabold text-indigo-300 block mb-1">🌙 Magnesium</span>
                <p className="text-slate-300 leading-relaxed">
                  The relaxation mineral! Relaxes sore muscles after workouts, calms nerve tension, and helps you fall into deep, refreshing sleep.
                </p>
              </div>

              <div className="p-3.5 rounded-2xl bg-rose-900/30 border border-rose-500/30 text-rose-100">
                <span className="font-extrabold text-rose-300 block mb-1">🩸 Iron</span>
                <p className="text-slate-300 leading-relaxed">
                  The oxygen carrier in your blood. Without enough iron, you feel tired and weak because oxygen can't reach your muscles efficiently.
                </p>
              </div>

              <div className="p-3.5 rounded-2xl bg-teal-900/30 border border-teal-500/30 text-teal-100">
                <span className="font-extrabold text-teal-300 block mb-1">🛡️ Zinc, Calcium & Selenium</span>
                <p className="text-slate-300 leading-relaxed">
                  Calcium builds bone structure, Zinc fights off colds & speeds up wound healing, and Selenium protects your thyroid gland.
                </p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
