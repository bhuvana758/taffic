import React from 'react';
import { motion } from 'motion/react';

export type SignalState = 'RED' | 'YELLOW' | 'GREEN' | 'EMERGENCY';

interface TrafficSignalProps {
  state: SignalState;
}

export const TrafficSignal: React.FC<TrafficSignalProps> = ({ state }) => {
  return (
    <div className="flex flex-col items-center gap-4 p-6 bg-zinc-900 rounded-3xl border-4 border-zinc-800 shadow-2xl w-32">
      {/* Red Light */}
      <div className="relative">
        <div 
          className={`w-16 h-16 rounded-full transition-all duration-300 ${
            state === 'RED' 
              ? 'bg-red-500 shadow-[0_0_40px_rgba(239,68,68,0.8)]' 
              : 'bg-red-950'
          }`}
        />
        {state === 'RED' && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: [0.4, 0.8, 0.4] }}
            transition={{ repeat: Infinity, duration: 2 }}
            className="absolute inset-0 bg-red-500 rounded-full blur-xl -z-10"
          />
        )}
      </div>

      {/* Yellow Light */}
      <div className="relative">
        <div 
          className={`w-16 h-16 rounded-full transition-all duration-300 ${
            state === 'YELLOW' 
              ? 'bg-yellow-400 shadow-[0_0_40px_rgba(250,204,21,0.8)]' 
              : 'bg-yellow-950'
          }`}
        />
        {state === 'YELLOW' && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: [0.4, 0.8, 0.4] }}
            transition={{ repeat: Infinity, duration: 2 }}
            className="absolute inset-0 bg-yellow-400 rounded-full blur-xl -z-10"
          />
        )}
      </div>

      {/* Green Light */}
      <div className="relative">
        <div 
          className={`w-16 h-16 rounded-full transition-all duration-300 ${
            state === 'GREEN' || state === 'EMERGENCY'
              ? 'bg-emerald-500 shadow-[0_0_40px_rgba(16,185,129,0.8)]' 
              : 'bg-emerald-950'
          }`}
        />
        {(state === 'GREEN' || state === 'EMERGENCY') && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ 
              opacity: state === 'EMERGENCY' ? [0.4, 1, 0.4] : [0.4, 0.8, 0.4],
              scale: state === 'EMERGENCY' ? [1, 1.1, 1] : 1
            }}
            transition={{ 
              repeat: Infinity, 
              duration: state === 'EMERGENCY' ? 0.5 : 2 
            }}
            className="absolute inset-0 bg-emerald-500 rounded-full blur-xl -z-10"
          />
        )}
      </div>
    </div>
  );
};
