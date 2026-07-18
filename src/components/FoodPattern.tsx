import React from "react";
import { motion } from "motion/react";
import { 
  Apple, Pizza, Coffee, Utensils, Egg, 
  Beef, Fish, Carrot, Cherry, Cookie 
} from "lucide-react";

const icons = [
  Apple, Pizza, Coffee, Utensils, Egg, 
  Beef, Fish, Carrot, Cherry, Cookie,
  Apple, Pizza, Coffee, Utensils, Egg
];

export const FoodPattern: React.FC<{ className?: string }> = ({ className }) => {
  return (
    <div className={`relative w-full h-full overflow-hidden bg-slate-900 ${className}`}>
      {/* Background Gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-950" />
      
      {/* Animated Glow */}
      <motion.div 
        animate={{ 
          scale: [1, 1.2, 1],
          opacity: [0.1, 0.2, 0.1],
          x: [-20, 20, -20]
        }}
        transition={{ duration: 8, repeat: Infinity }}
        className="absolute inset-0 bg-primary/20 blur-[100px] rounded-full"
      />

      {/* Grid Pattern */}
      <div className="absolute inset-0 grid grid-cols-4 md:grid-cols-6 gap-8 p-8 opacity-10">
        {icons.map((Icon, i) => (
          <motion.div
            key={i}
            animate={{ 
              rotate: [0, 360],
              scale: [0.9, 1.1, 0.9],
              opacity: [0.3, 0.6, 0.3]
            }}
            transition={{ 
              duration: 10 + Math.random() * 10, 
              repeat: Infinity, 
              delay: i * 0.2 
            }}
            className="flex items-center justify-center"
          >
            <Icon className="w-8 h-8 text-white" />
          </motion.div>
        ))}
      </div>

      {/* Neural Lines */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(5)].map((_, i) => (
          <motion.div
            key={i}
            initial={{ x: "-100%" }}
            animate={{ x: "200%" }}
            transition={{ 
              duration: 4, 
              repeat: Infinity, 
              delay: i * 1,
              ease: "linear" 
            }}
            className="h-px w-full bg-gradient-to-r from-transparent via-primary/30 to-transparent absolute"
            style={{ top: `${20 * i}%` }}
          />
        ))}
      </div>
      
      {/* Overlay Vignette */}
      <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent opacity-60" />
    </div>
  );
};
