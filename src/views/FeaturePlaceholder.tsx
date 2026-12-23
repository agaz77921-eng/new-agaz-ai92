import React from "react";
import { ArrowLeft, Sparkles } from "lucide-react";
import { AppScaffold } from "../components/AppScaffold";
import { Card } from "../components/Card";
import { Button } from "../components/Button";

interface FeaturePlaceholderProps {
  title: string;
  subtitle?: string;
  onBack: () => void;
}

export const FeaturePlaceholder = ({ title, subtitle, onBack }: FeaturePlaceholderProps) => {
  return (
    <AppScaffold className="pb-32">
      <div className="max-w-2xl mx-auto pt-8 px-4 space-y-6">
        <button
          onClick={onBack}
          className="group flex items-center gap-2 text-slate-400 hover:text-secondary transition-all"
        >
          <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
          <span className="text-[13px] font-semibold not-italic">Back</span>
        </button>

        <Card className="p-8 md:p-12 bg-surface border border-white/10 rounded-[32px] text-center space-y-5 shadow-2xl">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary">
            <Sparkles className="w-7 h-7" />
          </div>
          <div className="space-y-2">
            <h1 className="text-[20px] font-semibold text-secondary not-italic">
              {title}
            </h1>
            {subtitle && (
              <p className="text-[12px] font-normal text-slate-400 not-italic">
                {subtitle}
              </p>
            )}
          </div>
          <p className="text-[15px] font-semibold text-slate-300 bg-surface-high/60 border border-white/5 rounded-2xl py-4 px-6">
            Coming in the next update
          </p>
          <div className="pt-2">
            <Button onClick={onBack} className="px-8 py-3 rounded-2xl bg-primary text-black font-black">
              Return
            </Button>
          </div>
        </Card>
      </div>
    </AppScaffold>
  );
};
