import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Users, BookOpen, ClipboardCheck, AlertTriangle, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import Layout from '../../components/common/Layout';
import StatCard from '../../components/common/StatCard';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';
import { formatDate } from '../../utils/helpers';

export default function TeacherDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/attendance/teacher/dashboard').then(r => setData(r.data.stats)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const todayPresent = data?.todayStats?.find(s => s._id === 'present')?.count || 0;
  const todayAbsent = data?.todayStats?.find(s => s._id === 'absent')?.count || 0;
  const totalToday = todayPresent + todayAbsent;
  const todayPct = totalToday > 0 ? Math.round((todayPresent / totalToday) * 100) : 0;

  const chartData = (data?.weeklyTrend || []).map(d => ({
    date: d._id.slice(5),
    present: d.present, absent: d.absent,
    rate: d.total > 0 ? Math.round((d.present / d.total) * 100) : 0
  }));

  if (loading) return <Layout><div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-2 border-brand border-t-transparent rounded-full animate-spin" /></div></Layout>;

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-start justify-between flex-wrap gap-3">
          <div>
            <h1 className="page-title">Dashboard</h1>
            <p className="text-gray-500 text-sm mt-1">Welcome back, {user?.name?.split(' ')[0]} 👋</p>
          </div>
          <Link to="/teacher/attendance" className="btn-primary text-sm">
            <ClipboardCheck size={15} /> Mark Attendance
          </Link>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard title="Total Students" value={data?.totalStudents || 0} icon={Users} color="brand" delay={0} />
          <StatCard title="Subjects" value={data?.totalSubjects || 0} icon={BookOpen} color="purple" delay={0.05} />
          <StatCard title="Today Present" value={`${todayPresent}/${totalToday}`} icon={ClipboardCheck} color="green" delay={0.1} subtitle={`${todayPct}% rate`} />
          <StatCard title="Today Absent" value={todayAbsent} icon={AlertTriangle} color="red" delay={0.15} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="glass-card p-6">
            <h2 className="section-title mb-4">Weekly Attendance Rate</h2>
            <ResponsiveContainer width="100%" height={180}>
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="rg" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="date" tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} domain={[0, 100]} />
                <Tooltip contentStyle={{ background: '#1e2538', border: '1px solid #252d42', borderRadius: 10, fontSize: 12 }} formatter={(v) => [`${v}%`]} />
                <Area type="monotone" dataKey="rate" stroke="#6366f1" strokeWidth={2} fill="url(#rg)" dot={{ fill: '#6366f1', r: 3 }} />
              </AreaChart>
            </ResponsiveContainer>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }} className="glass-card p-6">
            <h2 className="section-title mb-4">Present vs Absent</h2>
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={chartData}>
                <XAxis dataKey="date" tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ background: '#1e2538', border: '1px solid #252d42', borderRadius: 10, fontSize: 12 }} />
                <Bar dataKey="present" fill="#10b981" radius={[4,4,0,0]} name="Present" />
                <Bar dataKey="absent" fill="#ef4444" radius={[4,4,0,0]} name="Absent" />
              </BarChart>
            </ResponsiveContainer>
          </motion.div>
        </div>

        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="glass-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="section-title">My Subjects</h2>
            <Link to="/teacher/subjects" className="text-xs text-brand hover:text-brand-light flex items-center gap-1 transition-colors">View all <ArrowRight size={12} /></Link>
          </div>
          {data?.subjects?.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {data.subjects.map((sub, i) => (
                <motion.div key={sub._id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.05 }}
                  className="p-4 rounded-xl bg-dark-700/50 border border-dark-600/50 hover:border-brand/20 transition-all">
                  <div className="flex items-start justify-between mb-2">
                    <div className="w-8 h-8 rounded-lg bg-brand/10 flex items-center justify-center"><BookOpen size={14} className="text-brand" /></div>
                    <span className="text-[10px] font-mono text-gray-500 bg-dark-600 px-2 py-0.5 rounded">{sub.code}</span>
                  </div>
                  <div className="text-sm font-semibold text-white mb-1 truncate">{sub.name}</div>
                  <div className="flex items-center gap-1 text-xs text-gray-500"><Users size={11} /> {sub.enrolledCount} students</div>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500 text-sm">No subjects yet. <Link to="/teacher/subjects" className="text-brand">Create one →</Link></div>
          )}
        </motion.div>
      </div>
    </Layout>
  );
}
