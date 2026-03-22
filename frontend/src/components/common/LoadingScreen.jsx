import React from 'react';
import { motion } from 'framer-motion';
import { GraduationCap } from 'lucide-react';

export default function LoadingScreen() {
  return (
    <div className="fixed inset-0 bg-dark-900 flex items-center justify-center z-50">
      <div className="text-center">
        <motion.div
          animate={{ scale: [1, 1.1, 1], rotate: [0, 5, -5, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="w-16 h-16 rounded-2xl bg-gradient-to-br from-brand to-accent-purple flex items-center justify-center mx-auto mb-4 shadow-glow"
        >
          <GraduationCap size={28} className="text-white" />
        </motion.div>
        <div className="text-white font-bold text-xl mb-2">AttendX</div>
        <div className="flex items-center gap-1 justify-center">
          {[0, 0.15, 0.3].map((delay, i) => (
            <motion.div key={i} className="w-2 h-2 rounded-full bg-brand"
              animate={{ opacity: [0.3, 1, 0.3], y: [0, -4, 0] }}
              transition={{ duration: 0.8, delay, repeat: Infinity }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
