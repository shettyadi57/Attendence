import React from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown } from 'lucide-react';

export default function StatCard({ title, value, subtitle, icon: Icon, color = 'brand', trend, delay = 0 }) {
  const colorMap = {
    brand: 'from-brand/20 to-brand/5 border-brand/20 text-brand',
    green: 'from-accent-green/20 to-accent-green/5 border-accent-green/20 text-accent-green',
    yellow: 'from-accent-yellow/20 to-accent-yellow/5 border-accent-yellow/20 text-accent-yellow',
    red: 'from-accent-red/20 to-accent-red/5 border-accent-red/20 text-accent-red',
    cyan: 'from-accent-cyan/20 to-accent-cyan/5 border-accent-cyan/20 text-accent-cyan',
    purple: 'from-accent-purple/20 to-accent-purple/5 border-accent-purple/20 text-accent-purple',
  };
  const cls = colorMap[color] || colorMap.brand;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      className="stat-card group"
    >
      <div className="flex items-start justify-between mb-3">
        <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${cls} border flex items-center justify-center`}>
          {Icon && <Icon size={18} className={cls.split(' ').find(c => c.startsWith('text-'))} />}
        </div>
        {trend !== undefined && (
          <div className={`flex items-center gap-1 text-xs font-medium ${trend >= 0 ? 'text-accent-green' : 'text-accent-red'}`}>
            {trend >= 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
            {Math.abs(trend)}%
          </div>
        )}
      </div>
      <div className="text-2xl font-bold text-white mb-0.5">{value}</div>
      <div className="text-sm font-medium text-gray-400">{title}</div>
      {subtitle && <div className="text-xs text-gray-600 mt-1">{subtitle}</div>}
    </motion.div>
  );
}
