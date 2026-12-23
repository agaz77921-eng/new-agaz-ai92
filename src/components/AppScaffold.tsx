import React from 'react';
import { cn } from '../lib/utils';

interface AppScaffoldProps {
  children: React.ReactNode;
  className?: string;
  scrollable?: boolean;
  safeArea?: boolean;
}

export const AppScaffold: React.FC<AppScaffoldProps> = ({ 
  children, 
  className,
  safeArea = true
}) => {
  return (
    <div className={cn(
      "relative w-full flex flex-col",
      safeArea && "pt-safe pb-safe"
    )}>
      <main
        className={cn(
          "flex-1 flex flex-col w-full max-w-[100vw] mx-auto",
          className
        )}
      >
        <div className="w-full flex-1 flex flex-col responsive-container">
          {children}
        </div>
      </main>
    </div>
  );
};
