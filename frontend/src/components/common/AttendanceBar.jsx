import React from 'react';
import { motion } from 'framer-motion';
import { getAttendanceBg, getAttendanceColor } from '../../utils/helpers';
import clsx from 'clsx';

export default function AttendanceBar({ percentage, showLabel = true, height = 'h-2', animate = true }) {
  const bg = getAttendanceBg(percentage);
  const textColor = getAttendanceColor(percentage);

  return (
    <div className="w-full">
      {showLabel && (
        <div className="flex justify-between mb-1.5">
          <span className="text-xs text-gray-500">Attendance</span>
          <span className={clsx('text-xs font-bold', textColor)}>{percentage}%</span>
        </div>
      )}
      <div className={clsx('w-full bg-dark-600 rounded-full overflow-hidden', height)}>
        <motion.div
          initial={animate ? { width: 0 } : { width: `${percentage}%` }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className={clsx('h-full rounded-full', bg)}
        />
      </div>
    </div>
  );
}
