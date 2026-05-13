import React from 'react';
import { motion } from 'framer-motion';

export default function LoadingAI({ text = "Processing..." }) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[200px] w-full gap-6">
      <div className="relative flex items-center justify-center h-24 w-24">
        {/* Outer glowing ring */}
        <motion.div
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.3, 0.8, 0.3],
            rotate: [0, 180, 360],
          }}
          transition={{
            duration: 3,
            ease: "easeInOut",
            repeat: Infinity,
          }}
          className="absolute inset-0 border-2 border-ai-neonBlue rounded-full shadow-neon"
          style={{ borderTopColor: 'transparent', borderBottomColor: 'transparent' }}
        />
        
        {/* Inner core */}
        <motion.div
          animate={{
            scale: [0.8, 1.1, 0.8],
            opacity: [0.5, 1, 0.5],
          }}
          transition={{
            duration: 2,
            ease: "easeInOut",
            repeat: Infinity,
          }}
          className="h-12 w-12 bg-ai-neonPurple rounded-full blur-[2px] shadow-[0_0_15px_rgba(255,183,3,0.8)]"
        />
        
        {/* Core center dot */}
        <div className="absolute h-4 w-4 bg-white rounded-full z-10 shadow-[0_0_10px_white]" />
      </div>

      {/* AI Processing Text */}
      <motion.div
        animate={{ opacity: [0.5, 1, 0.5] }}
        transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
        className="text-ai-neonBlue font-mono uppercase tracking-[0.2em] text-sm font-bold shadow-neon"
      >
        {text}
      </motion.div>
    </div>
  );
}
