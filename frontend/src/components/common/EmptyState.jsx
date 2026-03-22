import React from 'react';
import { motion } from 'framer-motion';

export default function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }}
      className="flex flex-col items-center justify-center py-16 text-center"
    >
      {Icon && (
        <div className="w-16 h-16 rounded-2xl bg-dark-600/50 border border-dark-500 flex items-center justify-center mb-4">
          <Icon size={24} className="text-gray-500" />
        </div>
      )}
      <div className="text-base font-semibold text-gray-400 mb-1">{title}</div>
      {description && <div className="text-sm text-gray-600 max-w-xs">{description}</div>}
      {action && <div className="mt-4">{action}</div>}
    </motion.div>
  );
}
