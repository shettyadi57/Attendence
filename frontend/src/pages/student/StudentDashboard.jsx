import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { BookOpen, AlertTriangle, TrendingUp, Award, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, RadarChart, Radar, PolarGrid, PolarAngleAxis } from 'recharts';
import Layout from '../../components/common/Layout';
import StatCard from '../../components/common/StatCard';
import AttendanceBar from '../../components/common/AttendanceBar';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';
import { formatDate, getAttendanceColor, getStatusBadge } from '../../utils/helpers';

export default function StudentDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/attendance/student/dashboard').then(r => setData(r.data)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const overallPct = data?.summaries?.length > 0
    ? Math.round(data.summaries.reduce((a, s) => a + s.percentage, 0) / data.summaries.length)
    : 0;
  const lowCount = data?.summaries?.filter(s => s.isLow).length || 0;
  const totalSubjects = data?.summaries?.length || 0;

  const trendData = (data?.monthlyTrend || []).map(d => ({
    month: d._id,
    rate: d.total > 0 ? Math.round((d.present / d.total) * 100) : 0
  }));

  const radarData = (data?.summaries || []).map(s => ({
    subject: s.subject.code,
    percentage: s.percentage
  }));

  if (loading) return <Layout><div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-2 border-brand border-t-transparent rounded-full animate-spin" /></div></Layout>;

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-start justify-between flex-wrap gap-3">
          <div>
            <h1 className="page-title">My Dashboard</h1>
            <p className="text-gray-500 text-sm mt-1">Hi {user?.name?.split(' ')[0]}, here's your attendance overview 👋</p>
          </div>
          <Link to="/student/attendance" className="btn-primary text-sm">
            <BookOpen size={15} /> View All Subjects
          </Link>
        </div>

        {/* Low attendance warning */}
        {lowCount > 0 && (
          <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }}
            className="glass-card p-4 border-accent-yellow/30 bg-accent-yellow/5 flex items-start gap-3">
            <AlertTriangle size={18} className="text-accent-yellow flex-shrink-0 mt-0.5" />
            <div>
              <div className="text-sm font-semibold text-accent-yellow">Low Attendance Warning</div>
              <div className="text-xs text-gray-400 mt-0.5">You have low attendance in {lowCount} subject{lowCount > 1 ? 's' : ''}. Minimum required is 75%.</div>
            </div>
          </motion.div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard title="Overall Attendance" value={`${overallPct}%`} icon={TrendingUp} color={overallPct >= 75 ? 'green' : 'red'} delay={0} />
          <StatCard title="Enrolled Subjects" value={totalSubjects} icon={BookOpen} color="brand" delay={0.05} />
          <StatCard title="Low Attendance" value={lowCount} icon={AlertTriangle} color={lowCount > 0 ? 'yellow' : 'green'} delay={0.1} />
          <StatCard title="Good Standing" value={totalSubjects - lowCount} icon={Award} color="cyan" delay={0.15} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Trend chart */}
          {trendData.length > 0 && (
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="glass-card p-6">
              <h2 className="section-title mb-4">Monthly Attendance Trend</h2>
              <ResponsiveContainer width="100%" height={180}>
                <LineChart data={trendData}>
                  <defs>
                    <linearGradient id="lg" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#6366f1" />
                      <stop offset="100%" stopColor="#06b6d4" />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="month" tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} domain={[0, 100]} />
                  <Tooltip contentStyle={{ background: '#1e2538', border: '1px solid #252d42', borderRadius: 10, fontSize: 12 }} formatter={(v) => [`${v}%`]} />
                  <Line type="monotone" dataKey="rate" stroke="url(#lg)" strokeWidth={2.5} dot={{ fill: '#6366f1', r: 4, strokeWidth: 0 }} />
                </LineChart>
              </ResponsiveContainer>
            </motion.div>
          )}

          {/* Radar chart */}
          {radarData.length > 0 && (
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }} className="glass-card p-6">
              <h2 className="section-title mb-4">Subject Comparison</h2>
              <ResponsiveContainer width="100%" height={180}>
                <RadarChart data={radarData}>
                  <PolarGrid stroke="#252d42" />
                  <PolarAngleAxis dataKey="subject" tick={{ fill: '#6b7280', fontSize: 10 }} />
                  <Radar name="Attendance" dataKey="percentage" stroke="#6366f1" fill="#6366f1" fillOpacity={0.2} strokeWidth={2} />
                  <Tooltip contentStyle={{ background: '#1e2538', border: '1px solid #252d42', borderRadius: 10, fontSize: 12 }} formatter={(v) => [`${v}%`]} />
                </RadarChart>
              </ResponsiveContainer>
            </motion.div>
          )}
        </div>

        {/* Subject cards */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="glass-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="section-title">Subject Attendance</h2>
            <Link to="/student/attendance" className="text-xs text-brand hover:text-brand-light transition-colors flex items-center gap-1">Details <ArrowRight size={12} /></Link>
          </div>
          {data?.summaries?.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {data.summaries.map((s, i) => (
                <motion.div key={s.subject._id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.05 }}
                  className={`p-4 rounded-xl border transition-all ${s.isLow ? 'bg-accent-yellow/5 border-accent-yellow/20' : 'bg-dark-700/30 border-dark-600/40'}`}>
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <div className="text-sm font-semibold text-white">{s.subject.name}</div>
                      <div className="text-xs font-mono text-gray-500 mt-0.5">{s.subject.code}</div>
                    </div>
                    {s.isLow && <AlertTriangle size={14} className="text-accent-yellow flex-shrink-0" />}
                  </div>
                  <AttendanceBar percentage={s.percentage} />
                  <div className="flex items-center justify-between mt-2 text-xs text-gray-500">
                    <span>{s.present + s.late} / {s.total} classes</span>
                    <span>{s.absent} absent</span>
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500 text-sm">No subjects enrolled yet</div>
          )}
        </motion.div>

        {/* Recent attendance */}
        {data?.recentAttendance?.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }} className="glass-card overflow-hidden">
            <div className="px-6 py-4 border-b border-dark-600/50">
              <h2 className="section-title">Recent Activity</h2>
            </div>
            <div className="divide-y divide-dark-600/20">
              {data.recentAttendance.slice(0, 8).map((rec, i) => (
                <div key={rec._id} className="flex items-center justify-between px-6 py-3 hover:bg-dark-700/20 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: rec.status === 'present' ? '#10b981' : rec.status === 'late' ? '#f59e0b' : '#ef4444' }} />
                    <div>
                      <div className="text-sm text-white">{rec.subject?.name}</div>
                      <div className="text-xs text-gray-500">{formatDate(rec.date)}</div>
                    </div>
                  </div>
                  <span className={getStatusBadge(rec.status)}>{rec.status}</span>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </Layout>
  );
}
