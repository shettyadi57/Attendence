import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, TrendingDown, Users } from 'lucide-react';
import Layout from '../../components/common/Layout';
import AttendanceBar from '../../components/common/AttendanceBar';
import EmptyState from '../../components/common/EmptyState';
import api from '../../utils/api';
import { getInitials } from '../../utils/helpers';

export default function LowAttendance() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/reports/low-attendance')
      .then(r => setData(r.data.lowAttendance))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  // Group by subject
  const bySubject = data.reduce((acc, item) => {
    const key = item.subject._id;
    if (!acc[key]) acc[key] = { subject: item.subject, students: [] };
    acc[key].students.push(item);
    return acc;
  }, {});

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-accent-red/10 border border-accent-red/20 flex items-center justify-center flex-shrink-0">
            <AlertTriangle size={18} className="text-accent-red" />
          </div>
          <div>
            <h1 className="page-title">Low Attendance Alert</h1>
            <p className="text-gray-500 text-sm mt-0.5">Students with attendance below 75% (minimum 5 classes)</p>
          </div>
        </div>

        {/* Summary */}
        {!loading && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card p-5 border-accent-red/20">
            <div className="flex items-center gap-4">
              <div className="text-3xl font-bold text-accent-red">{data.length}</div>
              <div>
                <div className="text-sm font-medium text-white">Students at Risk</div>
                <div className="text-xs text-gray-500">Across {Object.keys(bySubject).length} subject(s)</div>
              </div>
            </div>
          </motion.div>
        )}

        {loading ? (
          <div className="flex justify-center py-16"><div className="w-8 h-8 border-2 border-brand border-t-transparent rounded-full animate-spin" /></div>
        ) : data.length === 0 ? (
          <EmptyState icon={TrendingDown} title="No low attendance alerts" description="All students have attendance ≥ 75%. Great job!" />
        ) : (
          <div className="space-y-5">
            {Object.values(bySubject).map(({ subject, students }, i) => (
              <motion.div key={subject._id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }} className="glass-card overflow-hidden">
                <div className="px-6 py-4 border-b border-dark-600/50 flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold text-white">{subject.name}</h3>
                    <span className="text-xs font-mono text-gray-500">{subject.code}</span>
                  </div>
                  <span className="flex items-center gap-1.5 text-sm text-accent-red font-medium">
                    <Users size={14} /> {students.length} at risk
                  </span>
                </div>
                <div className="divide-y divide-dark-600/20">
                  {students.sort((a, b) => a.percentage - b.percentage).map((item, j) => (
                    <div key={item.student._id} className="flex items-center gap-4 px-6 py-3.5 hover:bg-dark-700/20 transition-colors">
                      <div className="w-8 h-8 rounded-lg bg-accent-red/10 flex items-center justify-center text-xs font-bold text-accent-red flex-shrink-0">
                        {getInitials(item.student.name)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium text-white truncate">{item.student.name}</div>
                        <div className="text-xs text-gray-500">{item.present}/{item.total} classes attended</div>
                      </div>
                      <div className="w-28 hidden sm:block">
                        <AttendanceBar percentage={item.percentage} showLabel={false} />
                      </div>
                      <div className="text-base font-bold text-accent-red flex-shrink-0 w-12 text-right">{item.percentage}%</div>
                    </div>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
