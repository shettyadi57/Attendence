import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Download, BarChart3, BookOpen, ChevronDown, Filter } from 'lucide-react';
import Layout from '../../components/common/Layout';
import AttendanceBar from '../../components/common/AttendanceBar';
import api from '../../utils/api';
import { getInitials, getAttendanceColor } from '../../utils/helpers';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import toast from 'react-hot-toast';

export default function Reports() {
  const [subjects, setSubjects] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState('');
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState('all');

  useEffect(() => { api.get('/subjects').then(r => setSubjects(r.data.subjects)); }, []);

  useEffect(() => {
    if (!selectedSubject) return;
    setLoading(true);
    api.get(`/reports/subject/${selectedSubject}`)
      .then(r => setReport(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [selectedSubject]);

  const exportCSV = async () => {
    try {
      const r = await api.get(`/reports/export/csv/${selectedSubject}`, { responseType: 'blob' });
      const url = URL.createObjectURL(r.data);
      const a = document.createElement('a'); a.href = url;
      a.download = `${report?.subject?.code || 'attendance'}_report.csv`;
      a.click(); URL.revokeObjectURL(url);
      toast.success('CSV downloaded!');
    } catch { toast.error('Export failed'); }
  };

  const filteredStudents = (report?.studentReports || []).filter(r => {
    if (filter === 'low') return r.percentage < 75;
    if (filter === 'good') return r.percentage >= 75;
    return true;
  });

  const chartData = filteredStudents.map(r => ({
    name: r.student.name.split(' ')[0],
    percentage: r.percentage,
  }));

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div><h1 className="page-title">Reports</h1><p className="text-gray-500 text-sm mt-1">Subject-wise attendance analytics</p></div>
          {selectedSubject && report && (
            <button onClick={exportCSV} className="btn-secondary text-sm"><Download size={15} /> Export CSV</button>
          )}
        </div>

        {/* Subject selector */}
        <div className="glass-card p-5">
          <div className="max-w-sm">
            <label className="label">Select Subject</label>
            <div className="relative">
              <BookOpen size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none" />
              <select className="input-field pl-10 appearance-none" value={selectedSubject} onChange={e => setSelectedSubject(e.target.value)}>
                <option value="">Choose a subject...</option>
                {subjects.map(s => <option key={s._id} value={s._id}>{s.name} ({s.code})</option>)}
              </select>
              <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none" />
            </div>
          </div>
        </div>

        {loading && <div className="flex justify-center py-12"><div className="w-8 h-8 border-2 border-brand border-t-transparent rounded-full animate-spin" /></div>}

        {report && !loading && (
          <>
            {/* Summary cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: 'Total Students', value: report.studentReports.length },
                { label: 'Avg Attendance', value: `${report.studentReports.length > 0 ? Math.round(report.studentReports.reduce((a, r) => a + r.percentage, 0) / report.studentReports.length) : 0}%` },
                { label: 'Below 75%', value: report.studentReports.filter(r => r.percentage < 75).length, warn: true },
                { label: 'Above 90%', value: report.studentReports.filter(r => r.percentage >= 90).length },
              ].map((s, i) => (
                <motion.div key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                  className={`glass-card p-5 ${s.warn ? 'border-accent-red/20' : ''}`}>
                  <div className={`text-2xl font-bold mb-1 ${s.warn ? 'text-accent-red' : 'text-white'}`}>{s.value}</div>
                  <div className="text-xs text-gray-500">{s.label}</div>
                </motion.div>
              ))}
            </div>

            {/* Chart */}
            {chartData.length > 0 && (
              <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6">
                <h2 className="section-title mb-4">Attendance Distribution</h2>
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={chartData} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
                    <XAxis dataKey="name" tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} domain={[0, 100]} />
                    <Tooltip contentStyle={{ background: '#1e2538', border: '1px solid #252d42', borderRadius: 10, fontSize: 12 }} formatter={(v) => [`${v}%`, 'Attendance']} />
                    <Bar dataKey="percentage" radius={[5, 5, 0, 0]}>
                      {chartData.map((entry, i) => (
                        <Cell key={i} fill={entry.percentage >= 75 ? '#10b981' : entry.percentage >= 60 ? '#f59e0b' : '#ef4444'} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </motion.div>
            )}

            {/* Filter + Table */}
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass-card overflow-hidden">
              <div className="flex items-center justify-between px-6 py-4 border-b border-dark-600/50">
                <h2 className="section-title">Student Report</h2>
                <div className="flex items-center gap-2">
                  <Filter size={13} className="text-gray-500" />
                  {['all', 'low', 'good'].map(f => (
                    <button key={f} onClick={() => setFilter(f)}
                      className={`text-xs px-3 py-1.5 rounded-lg border transition-all ${filter === f ? 'bg-brand/10 text-brand border-brand/30' : 'text-gray-500 border-dark-600 hover:border-dark-500'}`}>
                      {f === 'all' ? 'All' : f === 'low' ? '< 75%' : '≥ 75%'}
                    </button>
                  ))}
                </div>
              </div>
              <div className="divide-y divide-dark-600/30">
                {filteredStudents.map((r, i) => (
                  <motion.div key={r.student._id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}
                    className="flex items-center gap-4 px-6 py-4 hover:bg-dark-700/20 transition-colors">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-dark-500 to-dark-600 flex items-center justify-center text-xs font-bold text-gray-300 flex-shrink-0">
                      {getInitials(r.student.name)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-white truncate">{r.student.name}</div>
                      <div className="text-xs text-gray-500">{r.present + r.late}/{r.total} classes</div>
                    </div>
                    <div className="w-32 hidden sm:block">
                      <AttendanceBar percentage={r.percentage} showLabel={false} />
                    </div>
                    <div className={`text-base font-bold w-14 text-right flex-shrink-0 ${getAttendanceColor(r.percentage)}`}>
                      {r.percentage}%
                    </div>
                    {r.percentage < 75 && (
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-accent-red/10 text-accent-red border border-accent-red/20 flex-shrink-0 hidden md:block">
                        LOW
                      </span>
                    )}
                  </motion.div>
                ))}
                {filteredStudents.length === 0 && (
                  <div className="py-10 text-center text-gray-500 text-sm">No students match this filter</div>
                )}
              </div>
            </motion.div>
          </>
        )}

        {!selectedSubject && !loading && (
          <div className="text-center py-20 text-gray-600">
            <BarChart3 size={44} className="mx-auto mb-3 opacity-20" />
            <p className="text-sm">Select a subject to view its report</p>
          </div>
        )}
      </div>
    </Layout>
  );
}
