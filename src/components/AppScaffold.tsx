
import React from 'react';
import { cn } from '../lib/utils';
import { motion } from 'motion/react';

interface AppScaffoldProps {
  children: React.ReactNode;
  className?: string;
  scrollable?: boolean;
  safeArea?: boolean;
}

export const AppScaffold: React.FC<AppScaffoldProps> = ({ 
  children, 
  className,
  scrollable = true,
  safeArea = true
}) => {
  return (
    <div className={cn(
      "relative w-full flex flex-col",
      safeArea && "pt-safe pb-safe"
    )}>
      <motion.main
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className={cn(
          "flex-1 flex flex-col w-full max-w-[100vw] mx-auto",
          className
        )}
      >
        <div className="w-full flex-1 flex flex-col responsive-container">
          {children}
        </div>
      </motion.main>
    </div>
  );
};
