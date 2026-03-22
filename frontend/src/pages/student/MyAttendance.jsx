import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { BookOpen, ChevronDown } from 'lucide-react';
import Layout from '../../components/common/Layout';
import AttendanceBar from '../../components/common/AttendanceBar';
import EmptyState from '../../components/common/EmptyState';
import api from '../../utils/api';
import { getAttendanceColor, getStatusBadge, formatDate } from '../../utils/helpers';

export default function MyAttendance() {
  const [summaries, setSummaries] = useState([]);
  const [expanded, setExpanded] = useState(null);
  const [records, setRecords] = useState({});
  const [loading, setLoading] = useState(true);
  const [loadingRecords, setLoadingRecords] = useState(false);

  useEffect(() => {
    api.get('/attendance/student/summary').then(r => setSummaries(r.data.summaries)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const toggleExpand = async (subjectId) => {
    if (expanded === subjectId) { setExpanded(null); return; }
    setExpanded(subjectId);
    if (records[subjectId]) return;
    setLoadingRecords(true);
    try {
      const now = new Date();
      // fetch last 3 months
      const allRecords = [];
      for (let i = 0; i < 3; i++) {
        const m = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const r = await api.get(`/attendance/student/calendar/${subjectId}`, { params: { month: m.getMonth() + 1, year: m.getFullYear() } });
        allRecords.push(...r.data.records);
      }
      setRecords(p => ({ ...p, [subjectId]: allRecords }));
    } catch {} finally { setLoadingRecords(false); }
  };

  if (loading) return <Layout><div className="flex justify-center py-16"><div className="w-8 h-8 border-2 border-brand border-t-transparent rounded-full animate-spin" /></div></Layout>;

  return (
    <Layout>
      <div className="space-y-6">
        <div><h1 className="page-title">My Attendance</h1><p className="text-gray-500 text-sm mt-1">Subject-wise attendance breakdown</p></div>

        {summaries.length === 0 ? (
          <EmptyState icon={BookOpen} title="No subjects enrolled" description="Ask your teacher to enroll you in subjects" />
        ) : (
          <div className="space-y-3">
            {summaries.map((s, i) => (
              <motion.div key={s.subject._id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="glass-card overflow-hidden">
                {/* Subject header */}
                <button className="w-full px-6 py-5 flex items-center justify-between hover:bg-dark-700/20 transition-colors" onClick={() => toggleExpand(s.subject._id)}>
                  <div className="flex items-center gap-4 flex-1 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-brand/10 border border-brand/20 flex items-center justify-center flex-shrink-0">
                      <BookOpen size={16} className="text-brand" />
                    </div>
                    <div className="flex-1 min-w-0 text-left">
                      <div className="font-semibold text-white truncate">{s.subject.name}</div>
                      <div className="text-xs font-mono text-gray-500 mt-0.5">{s.subject.code}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-6 flex-shrink-0">
                    <div className="hidden sm:block w-32">
                      <AttendanceBar percentage={s.percentage} />
                    </div>
                    <div className={`text-lg font-bold w-14 text-right ${getAttendanceColor(s.percentage)}`}>{s.percentage}%</div>
                    <ChevronDown size={16} className={`text-gray-500 transition-transform ${expanded === s.subject._id ? 'rotate-180' : ''}`} />
                  </div>
                </button>

                {/* Stats row */}
                <div className="px-6 pb-4 flex items-center gap-6 text-xs text-gray-500 border-b border-dark-600/30">
                  {[
                    { label: 'Total', value: s.total, color: '' },
                    { label: 'Present', value: s.present, color: 'text-accent-green' },
                    { label: 'Absent', value: s.absent, color: 'text-accent-red' },
                    { label: 'Late', value: s.late, color: 'text-accent-yellow' },
                    { label: 'Excused', value: s.excused, color: 'text-accent-cyan' },
                  ].map(item => (
                    <div key={item.label}>
                      <span className={`font-semibold ${item.color || 'text-white'}`}>{item.value}</span>
                      <span className="ml-1">{item.label}</span>
                    </div>
                  ))}
                </div>

                {/* Records */}
                {expanded === s.subject._id && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="divide-y divide-dark-600/20 max-h-64 overflow-y-auto">
                    {loadingRecords && !records[s.subject._id] ? (
                      <div className="py-6 flex justify-center"><div className="w-5 h-5 border-2 border-brand border-t-transparent rounded-full animate-spin" /></div>
                    ) : (records[s.subject._id] || []).length === 0 ? (
                      <div className="py-6 text-center text-gray-500 text-xs">No records found</div>
                    ) : [...(records[s.subject._id] || [])].sort((a, b) => new Date(b.date) - new Date(a.date)).map(rec => (
                      <div key={rec._id} className="flex items-center justify-between px-6 py-2.5 hover:bg-dark-700/20 transition-colors">
                        <span className="text-sm text-gray-400">{formatDate(rec.date)}</span>
                        <div className="flex items-center gap-2">
                          {rec.remarks && <span className="text-xs text-gray-600 italic hidden md:block">{rec.remarks}</span>}
                          <span className={getStatusBadge(rec.status)}>{rec.status}</span>
                        </div>
                      </div>
                    ))}
                  </motion.div>
                )}
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
