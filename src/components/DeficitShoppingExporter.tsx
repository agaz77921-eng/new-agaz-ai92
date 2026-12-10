import React, { useState, useMemo } from 'react';
import { ShoppingBag, Download, Copy, Check, Sparkles, Flame, Zap, Scale, SlidersHorizontal, ShieldCheck, Share2, CheckSquare, Square, RefreshCw, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '@/src/lib/utils';
import { triggerBioSyncToast } from './BioSyncToast';

interface DeficitShoppingExporterProps {
  currentMacros: { protein: number; carbs: number; fats: number; kcal: number };
  targetGoals: { protein: number; carbs: number; fats: number; kcal: number };
  userConditions?: string[];
}

interface FoodItem {
  id: string;
  name: string;
  category: 'protein' | 'micros' | 'fats' | 'carbs';
  densityScore: number; // 1 - 100
  macrosPer100g: { p: number; c: number; f: number; kcal: number };
  keyNutrients: string[];
  unit: string;
  tags: string[];
}

const FOOD_DATABASE: FoodItem[] = [
  // High Protein Density
  { id: 'p1', name: 'Boneless Chicken Breast', category: 'protein', densityScore: 98, macrosPer100g: { p: 31, c: 0, f: 3.6, kcal: 165 }, keyNutrients: ['Niacin', 'B6', 'Selenium'], unit: '500g pack', tags: ['High Lean Yield'] },
  { id: 'p2', name: 'Wild Atlantic Salmon', category: 'protein', densityScore: 95, macrosPer100g: { p: 22, c: 0, f: 12, kcal: 206 }, keyNutrients: ['Omega-3 EPA/DHA', 'B12', 'Astaxanthin'], unit: '400g fillet', tags: ['Anti-Inflammatory'] },
  { id: 'p3', name: 'Organic Pasteurized Egg Whites', category: 'protein', densityScore: 96, macrosPer100g: { p: 11, c: 0.7, f: 0.2, kcal: 52 }, keyNutrients: ['Riboflavin', 'Potassium', 'Choline'], unit: '500ml carton', tags: ['Zero Fat Pure Protein'] },
  { id: 'p4', name: 'Non-Fat Plain Greek Yogurt', category: 'protein', densityScore: 92, macrosPer100g: { p: 10, c: 3.6, f: 0.4, kcal: 59 }, keyNutrients: ['Probiotics', 'Calcium', 'Phosphorus'], unit: '750g tub', tags: ['Gut Health & Slow Digest'] },
  { id: 'p5', name: 'Extra Firm Organic Tofu', category: 'protein', densityScore: 88, macrosPer100g: { p: 15, c: 2, f: 8, kcal: 144 }, keyNutrients: ['Isoflavones', 'Calcium', 'Iron'], unit: '400g block', tags: ['Plant Bio-Density'] },
  { id: 'p6', name: 'Grass-Fed Lean Ground Beef (93/7)', category: 'protein', densityScore: 91, macrosPer100g: { p: 24, c: 0, f: 7, kcal: 170 }, keyNutrients: ['Heme Iron', 'Zinc', 'Creatine'], unit: '450g pack', tags: ['Micronutrient Rich'] },

  // Micronutrient & Fiber Density
  { id: 'm1', name: 'Organic Wild Baby Spinach', category: 'micros', densityScore: 99, macrosPer100g: { p: 2.9, c: 3.6, f: 0.4, kcal: 23 }, keyNutrients: ['Folate (B9)', 'Vitamin K1', 'Iron', 'Lutein'], unit: '300g bag', tags: ['Cellular Defense'] },
  { id: 'm2', name: 'Raw Broccoli Sprouts', category: 'micros', densityScore: 97, macrosPer100g: { p: 3, c: 4, f: 0.5, kcal: 30 }, keyNutrients: ['Sulforaphane', 'Vitamin C', 'Glucosinolates'], unit: '150g container', tags: ['Phase II Detox Catalyst'] },
  { id: 'm3', name: 'Fresh Wild Blueberries', category: 'micros', densityScore: 94, macrosPer100g: { p: 0.7, c: 14, f: 0.3, kcal: 57 }, keyNutrients: ['Anthocyanins', 'Polyphenols', 'Vitamin C'], unit: '250g punnet', tags: ['Nootropic Antioxidant'] },
  { id: 'm4', name: 'Avocado (Hass)', category: 'micros', densityScore: 93, macrosPer100g: { p: 2, c: 8.5, f: 15, kcal: 160 }, keyNutrients: ['Potassium', 'Vitamin E', 'Soluble Fiber'], unit: '3 count mesh bag', tags: ['Nutrient Bio-Availability Enhancer'] },
  { id: 'm5', name: 'Organic Black Chia Seeds', category: 'micros', densityScore: 96, macrosPer100g: { p: 17, c: 42, f: 31, kcal: 486 }, keyNutrients: ['ALA Omega-3', 'Prebiotic Fiber', 'Magnesium'], unit: '300g bag', tags: ['Digestive Buffer'] },

  // Essential Healthy Fats
  { id: 'f1', name: 'Cold-Pressed Extra Virgin Olive Oil', category: 'fats', densityScore: 98, macrosPer100g: { p: 0, c: 0, f: 100, kcal: 884 }, keyNutrients: ['Oleocanthal', 'Oleic Acid', 'Polyphenols'], unit: '500ml glass bottle', tags: ['Heart Protection'] },
  { id: 'f2', name: 'Raw Halved Walnuts', category: 'fats', densityScore: 92, macrosPer100g: { p: 15, c: 14, f: 65, kcal: 654 }, keyNutrients: ['Plant Omega-3', 'Copper', 'Manganese'], unit: '200g bag', tags: ['Brain Lipids'] },
  { id: 'f3', name: 'Raw Whole Almonds', category: 'fats', densityScore: 89, macrosPer100g: { p: 21, c: 22, f: 49, kcal: 579 }, keyNutrients: ['Vitamin E', 'Magnesium', 'Riboflavin'], unit: '250g bag', tags: ['Metabolic Balance'] },

  // Clean Complex Glycogen Fuels
  { id: 'c1', name: 'Organic Quinoa Grain', category: 'carbs', densityScore: 94, macrosPer100g: { p: 14, c: 64, f: 6, kcal: 368 }, keyNutrients: ['All 9 Amino Acids', 'Magnesium', 'Iron'], unit: '500g bag', tags: ['Complete Grain'] },
  { id: 'c2', name: 'Japanese Sweet Potatoes (Satsumaimo)', category: 'carbs', densityScore: 93, macrosPer100g: { p: 1.6, c: 20, f: 0.1, kcal: 86 }, keyNutrients: ['Beta-Carotene', 'Vitamin C', 'Resistant Starch'], unit: '1kg bag', tags: ['Sustained Glycogen'] },
  { id: 'c3', name: 'Gluten-Free Steel Cut Oats', category: 'carbs', densityScore: 91, macrosPer100g: { p: 13.5, c: 67, f: 6.5, kcal: 379 }, keyNutrients: ['Beta-Glucan Fiber', 'Thiamine', 'Phosphorus'], unit: '600g tub', tags: ['Cholesterol Regulator'] },
];

export const DeficitShoppingExporter: React.FC<DeficitShoppingExporterProps> = ({
  currentMacros,
  targetGoals,
  userConditions = [],
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [checkedIds, setCheckedIds] = useState<Record<string, boolean>>({});
  const [copied, setCopied] = useState(false);

  // Deficit Calculations
  const deficits = useMemo(() => {
    const pDef = Math.max(0, targetGoals.protein - currentMacros.protein);
    const cDef = Math.max(0, targetGoals.carbs - currentMacros.carbs);
    const fDef = Math.max(0, targetGoals.fats - currentMacros.fats);
    const kDef = Math.max(0, targetGoals.kcal - currentMacros.kcal);
    return { protein: pDef, carbs: cDef, fats: fDef, kcal: kDef };
  }, [currentMacros, targetGoals]);

  // Generate suggested shopping list items tailored to closing the deficits
  const shoppingCategories = useMemo(() => {
    // Filter and score foods
    const items = FOOD_DATABASE.map(food => {
      let portionGramNeeded = 100;
      
      if (food.category === 'protein' && deficits.protein > 0) {
        portionGramNeeded = Math.round((deficits.protein / food.macrosPer100g.p) * 100);
      } else if (food.category === 'carbs' && deficits.carbs > 0) {
        portionGramNeeded = Math.round((deficits.carbs / food.macrosPer100g.c) * 100);
      } else if (food.category === 'fats' && deficits.fats > 0) {
        portionGramNeeded = Math.round((deficits.fats / food.macrosPer100g.f) * 100);
      } else if (food.category === 'micros') {
        portionGramNeeded = 200;
      }

      // Bound portion estimate sensibly
      portionGramNeeded = Math.min(800, Math.max(50, portionGramNeeded));

      return {
        ...food,
        portionGramNeeded,
      };
    });

    return {
      protein: {
        title: '⚡ High Protein-Density Foods (To close ' + deficits.protein + 'g protein deficit)',
        items: items.filter(i => i.category === 'protein').sort((a, b) => b.densityScore - a.densityScore),
        deficit: deficits.protein,
        unit: 'g protein',
        color: 'text-cyan-400 border-cyan-500/30 bg-cyan-500/10'
      },
      micros: {
        title: '🌿 Micronutrient & Cellular Fiber Powerhouses',
        items: items.filter(i => i.category === 'micros').sort((a, b) => b.densityScore - a.densityScore),
        deficit: 0,
        unit: 'vitality',
        color: 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10'
      },
      carbs: {
        title: '⚡ Complex Carbohydrate Glycogen Refuels (To close ' + deficits.carbs + 'g carbs deficit)',
        items: items.filter(i => i.category === 'carbs').sort((a, b) => b.densityScore - a.densityScore),
        deficit: deficits.carbs,
        unit: 'g carbs',
        color: 'text-amber-400 border-amber-500/30 bg-amber-500/10'
      },
      fats: {
        title: '🥑 Essential Fatty Acids & Lipid Buffers (To close ' + deficits.fats + 'g fat deficit)',
        items: items.filter(i => i.category === 'fats').sort((a, b) => b.densityScore - a.densityScore),
        deficit: deficits.fats,
        unit: 'g fats',
        color: 'text-purple-400 border-purple-500/30 bg-purple-500/10'
      },
    };
  }, [deficits]);

  const toggleCheck = (id: string) => {
    setCheckedIds(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const generateFormattedText = () => {
    let text = `=========================================\n`;
    text += `🎯 BIO-SYNC DEFICIT RECOVERY SHOPPING LIST\n`;
    text += `Generated on: ${new Date().toLocaleDateString()} at ${new Date().toLocaleTimeString()}\n`;
    text += `=========================================\n\n`;
    text += `DAILY REMAINING DEFICIT SUMMARY:\n`;
    text += `• Calories Deficit: ${deficits.kcal} kcal\n`;
    text += `• Protein Deficit:  ${deficits.protein}g\n`;
    text += `• Carbohydrates:    ${deficits.carbs}g\n`;
    text += `• Healthy Fats:     ${deficits.fats}g\n\n`;

    Object.entries(shoppingCategories).forEach(([key, cat]) => {
      text += `-----------------------------------------\n`;
      text += `${cat.title.toUpperCase()}\n`;
      text += `-----------------------------------------\n`;

      cat.items.forEach((item) => {
        const isChecked = checkedIds[item.id] ? '[x]' : '[ ]';
        text += `${isChecked} ${item.name} (${item.unit})\n`;
        text += `    └ Recommended Portion: ~${item.portionGramNeeded}g | Density Score: ${item.densityScore}/100\n`;
        text += `    └ Key Nutrients: ${item.keyNutrients.join(', ')}\n\n`;
      });
    });

    text += `=========================================\n`;
    text += `Exported from Bio-Sync AI Nutrition Ledger\n`;
    return text;
  };

  const handleCopyToClipboard = () => {
    const text = generateFormattedText();
    navigator.clipboard.writeText(text);
    setCopied(true);

    triggerBioSyncToast({
      title: "SHOPPING LIST COPIED",
      message: "Deficit recovery grocery list copied to clipboard!",
      type: "goal",
      haptic: "success",
      details: "Grouped by bio-availability & nutrient density"
    });

    setTimeout(() => setCopied(false), 2500);
  };

  const handleDownloadTxt = () => {
    const text = generateFormattedText();
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `BioSync_Deficit_Shopping_List_${new Date().toISOString().slice(0, 10)}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    triggerBioSyncToast({
      title: "SHOPPING LIST DOWNLOADED",
      message: "File saved: BioSync_Deficit_Shopping_List.txt",
      type: "goal",
      haptic: "scan",
      details: "Formatted text file ready for grocery run"
    });
  };

  return (
    <>
      {/* Trigger Button */}
      <button
        onClick={() => setIsOpen(true)}
        className="w-full py-4 px-5 rounded-2xl bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 hover:from-emerald-500 hover:to-cyan-500 text-white font-black text-xs md:text-sm uppercase tracking-wider flex items-center justify-between shadow-xl shadow-emerald-900/30 transition-all hover:scale-[1.01] active:scale-[0.99] border border-emerald-400/30 group my-4"
      >
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center shrink-0 shadow-inner group-hover:rotate-12 transition-transform">
            <ShoppingBag size={18} />
          </div>
          <div className="text-left">
            <div className="flex items-center gap-2">
              <span className="font-black text-white">Generate Deficit Recovery Shopping List</span>
              <span className="text-[9px] bg-white/20 text-white px-2 py-0.5 rounded-full font-bold">Smart Export</span>
            </div>
            <p className="text-[11px] text-emerald-100/80 font-medium normal-case">
              Auto-groups nutrient-dense foods to close remaining {deficits.kcal} kcal & {deficits.protein}g protein gaps
            </p>
          </div>
        </div>
        <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 border border-white/20 text-xs font-bold">
          <Sparkles size={14} className="text-amber-300" />
          <span>Nutrient Density Ranked</span>
        </div>
      </button>

      {/* Modal Dialog */}
      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-slate-900 border border-emerald-500/30 text-white w-full max-w-4xl rounded-3xl shadow-2xl overflow-hidden my-8 max-h-[90vh] flex flex-col"
            >
              {/* Header */}
              <div className="p-6 bg-gradient-to-r from-slate-950 via-slate-900 to-emerald-950 border-b border-white/10 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center text-emerald-400">
                    <ShoppingBag size={24} />
                  </div>
                  <div>
                    <h3 className="text-xl font-black text-white tracking-tight flex items-center gap-2">
                      Deficit Recovery Shopping Ledger
                    </h3>
                    <p className="text-xs text-slate-300">
                      Targeted food items grouped by nutrient density to resolve daily macro deficits.
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => setIsOpen(false)}
                  className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white transition-all"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Deficit Banner */}
              <div className="bg-slate-950/60 p-4 border-b border-white/10 grid grid-cols-2 md:grid-cols-4 gap-3 text-center shrink-0">
                <div className="p-2.5 rounded-xl bg-white/5 border border-white/5">
                  <span className="text-[10px] text-slate-400 font-bold block uppercase">Kcal Deficit</span>
                  <span className="text-lg font-black text-emerald-400">{deficits.kcal} kcal</span>
                </div>
                <div className="p-2.5 rounded-xl bg-white/5 border border-white/5">
                  <span className="text-[10px] text-slate-400 font-bold block uppercase">Protein Deficit</span>
                  <span className="text-lg font-black text-cyan-400">{deficits.protein}g</span>
                </div>
                <div className="p-2.5 rounded-xl bg-white/5 border border-white/5">
                  <span className="text-[10px] text-slate-400 font-bold block uppercase">Carbs Deficit</span>
                  <span className="text-lg font-black text-amber-400">{deficits.carbs}g</span>
                </div>
                <div className="p-2.5 rounded-xl bg-white/5 border border-white/5">
                  <span className="text-[10px] text-slate-400 font-bold block uppercase">Fat Deficit</span>
                  <span className="text-lg font-black text-purple-400">{deficits.fats}g</span>
                </div>
              </div>

              {/* Body: Scrollable Shopping List */}
              <div className="p-6 overflow-y-auto space-y-6 flex-1">
                {Object.entries(shoppingCategories).map(([key, cat]) => (
                  <div key={key} className="space-y-3">
                    <div className="flex items-center justify-between pb-2 border-b border-white/10">
                      <h4 className="text-sm font-black text-slate-200 uppercase tracking-wider flex items-center gap-2">
                        <span>{cat.title}</span>
                      </h4>
                      <span className={cn("text-[10px] font-black px-2.5 py-0.5 rounded-full border uppercase", cat.color)}>
                        {cat.items.length} Items
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {cat.items.map((item) => {
                        const isChecked = !!checkedIds[item.id];
                        return (
                          <div
                            key={item.id}
                            onClick={() => toggleCheck(item.id)}
                            className={cn(
                              "p-3.5 rounded-2xl border transition-all cursor-pointer flex items-start gap-3 select-none",
                              isChecked
                                ? "bg-emerald-950/30 border-emerald-500/40 opacity-60"
                                : "bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20"
                            )}
                          >
                            <button className="mt-0.5 text-emerald-400 shrink-0">
                              {isChecked ? <CheckSquare size={18} /> : <Square size={18} className="text-slate-500" />}
                            </button>

                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between gap-2">
                                <span className={cn("font-bold text-sm text-white truncate", isChecked && "line-through text-slate-400")}>
                                  {item.name}
                                </span>
                                <span className="text-[10px] font-black px-2 py-0.5 rounded-md bg-emerald-400/10 text-emerald-300 border border-emerald-400/20 shrink-0">
                                  Score {item.densityScore}/100
                                </span>
                              </div>

                              <div className="text-xs text-slate-300 mt-1 flex items-center justify-between">
                                <span className="font-semibold text-slate-400">Unit: {item.unit}</span>
                                <span className="font-bold text-emerald-400">Rec. Portion: ~{item.portionGramNeeded}g</span>
                              </div>

                              <div className="flex flex-wrap gap-1 mt-2">
                                {item.keyNutrients.map((nut) => (
                                  <span key={nut} className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-white/5 text-slate-300 border border-white/5">
                                    {nut}
                                  </span>
                                ))}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>

              {/* Modal Footer Controls */}
              <div className="p-5 bg-slate-950 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
                <div className="text-xs text-slate-400">
                  <span className="font-bold text-white">{Object.values(checkedIds).filter(Boolean).length}</span> of {FOOD_DATABASE.length} items checked off
                </div>

                <div className="flex items-center gap-3 w-full sm:w-auto">
                  <button
                    onClick={handleCopyToClipboard}
                    className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs flex items-center justify-center gap-2 border border-white/10 transition-all"
                  >
                    {copied ? <Check size={16} className="text-emerald-400" /> : <Copy size={16} />}
                    <span>{copied ? 'Copied!' : 'Copy to Clipboard'}</span>
                  </button>

                  <button
                    onClick={handleDownloadTxt}
                    className="flex-1 sm:flex-none px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 transition-all"
                  >
                    <Download size={16} />
                    <span>Export Formatted .TXT</span>
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};
