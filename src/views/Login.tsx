import React from "react";
import { Button } from "@/src/components/Button";
import { Card } from "@/src/components/Card";
import { LogIn, Zap } from "lucide-react";
import { signInWithGoogle } from "../lib/firebase";
import { Logo } from "@/src/components/Logo";
import { AppScaffold } from "../components/AppScaffold";
import { ICONS } from "../constants";

export const Login = () => {
  return (
    <AppScaffold className="flex items-center justify-center bg-background px-6">
      {/* Decorative Kinetic Elements */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-primary/5 rounded-full blur-3xl opacity-50 animate-pulse" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-accent/5 rounded-full blur-3xl opacity-50 animate-pulse" />

      <Card className="w-full max-w-md p-8 md:p-12 bg-surface/40 backdrop-blur-3xl border border-white/5 shadow-2xl rounded-[64px] relative overflow-hidden">
        <div className="absolute -top-10 -right-10 opacity-[0.05] rotate-12">
           <Zap size={192} className="text-primary" />
        </div>
        
        <div className="space-y-12 text-center relative z-10">
          <div className="flex justify-center">
            <Logo size="xl" className="flex-col !gap-10 items-center text-center italic" />
          </div>

          <div className="space-y-8 pt-4">
            <p className="text-body-md font-bold text-slate-400 lowercase leading-relaxed tracking-tight italic">
              Nutrition. Progress. Energy. <br/><span className="text-slate-500 italic opacity-80">Your professional wellness journey starts here.</span>
            </p>
            <Button 
              size="xl" 
              className="w-full flex items-center justify-center gap-4 py-8 rounded-[40px] shadow-2xl shadow-primary/20 hover:scale-105 active:scale-95 transition-all bg-primary"
              onClick={signInWithGoogle}
            >
              <div className="bg-white/20 p-2 rounded-[14px]">
                <LogIn size={ICONS.standard} className="w-5 h-5 md:w-6 md:h-6 text-white" />
              </div>
              <span className="font-extrabold lowercase text-headline-md tracking-tighter">continue with google</span>
            </Button>
          </div>

          <div className="pt-8 border-t border-white/5">
            <p className="text-[10px] font-bold uppercase text-slate-500 tracking-[0.3em] leading-relaxed">
              By signing in, you agree to our <br/><span className="text-primary border-b border-primary/20 cursor-pointer hover:border-primary transition-all">Privacy Policy</span> and <span className="text-primary border-b border-primary/20 cursor-pointer hover:border-primary transition-all">Terms of Service</span>.
            </p>
          </div>
        </div>
      </Card>
    </AppScaffold>
  );
};
