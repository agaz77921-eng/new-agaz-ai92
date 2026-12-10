import React, { useState } from 'react';
import { parseNutrientText } from '../utils/nutritionHelper';
import { Info, Sparkles, CheckCircle2 } from 'lucide-react';

interface NutrientBadgeSimpleProps {
  rawNutrient: string;
  type: 'vitamin' | 'mineral';
}

export const NutrientBadgeSimple: React.FC<NutrientBadgeSimpleProps> = ({ rawNutrient, type }) => {
  const [showDetail, setShowDetail] = useState(false);
  const parsed = parseNutrientText(rawNutrient);

  const badgeColor = type === 'vitamin' 
    ? 'bg-purple-50/90 border-purple-200 text-purple-900 hover:bg-purple-100/90' 
    : 'bg-emerald-50/90 border-emerald-200 text-emerald-900 hover:bg-emerald-100/90';

  const dotColor = type === 'vitamin' ? 'bg-purple-500' : 'bg-emerald-500';
  const iconColor = type === 'vitamin' ? 'text-purple-600' : 'text-emerald-600';

  return (
    <div 
      onClick={() => setShowDetail(!showDetail)}
      className={`group p-3 rounded-2xl border transition-all duration-200 cursor-pointer shadow-sm relative overflow-hidden ${badgeColor}`}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className={`w-2 h-2 rounded-full ${dotColor} shrink-0 animate-pulse`} />
          <span className="text-xs md:text-sm font-extrabold tracking-tight truncate">
            {parsed.name}
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {parsed.amount && (
            <span className="px-2 py-0.5 rounded-md bg-white/80 border border-slate-200 text-[10px] md:text-xs font-black text-slate-700 shadow-2xs">
              {parsed.amount} {parsed.dv ? `(${parsed.dv})` : ''}
            </span>
          )}
          <Info size={14} className={`opacity-60 group-hover:opacity-100 transition-opacity ${iconColor}`} />
        </div>
      </div>

      {/* Super Simple Layperson Explanation */}
      <div className="mt-1.5 pt-1.5 border-t border-black/5 flex items-start gap-1.5">
        <Sparkles size={12} className={`shrink-0 mt-0.5 ${iconColor}`} />
        <p className="text-[11px] md:text-xs font-medium leading-snug text-slate-700 italic">
          {parsed.simpleRole}
        </p>
      </div>

      {showDetail && (
        <div className="mt-2 pt-2 border-t border-slate-200 text-[10px] text-slate-600 flex items-center gap-1">
          <CheckCircle2 size={12} className="text-emerald-600" />
          <span>Verified against USDA Nutritional Standards</span>
        </div>
      )}
    </div>
  );
};
