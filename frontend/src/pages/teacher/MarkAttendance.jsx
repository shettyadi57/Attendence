import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, X, Clock, FileCheck, BookOpen, ChevronDown, Save, RotateCcw } from 'lucide-react';
import Layout from '../../components/common/Layout';
import api from '../../utils/api';
import { formatDate, getInitials } from '../../utils/helpers';
import toast from 'react-hot-toast';

const STATUS_OPTS = [
  { value: 'present', label: 'Present', icon: Check, color: 'text-accent-green bg-accent-green/10 border-accent-green/30 hover:bg-accent-green/20' },
  { value: 'absent', label: 'Absent', icon: X, color: 'text-accent-red bg-accent-red/10 border-accent-red/30 hover:bg-accent-red/20' },
  { value: 'late', label: 'Late', icon: Clock, color: 'text-accent-yellow bg-accent-yellow/10 border-accent-yellow/30 hover:bg-accent-yellow/20' },
  { value: 'excused', label: 'Excused', icon: FileCheck, color: 'text-accent-cyan bg-accent-cyan/10 border-accent-cyan/30 hover:bg-accent-cyan/20' },
];

export default function MarkAttendance() {
  const [subjects, setSubjects] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [students, setStudents] = useState([]);
  const [attendance, setAttendance] = useState({});
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [existingLoaded, setExistingLoaded] = useState(false);

  useEffect(() => { api.get('/subjects').then(r => setSubjects(r.data.subjects)); }, []);

  const loadStudentsAndAttendance = async () => {
    if (!selectedSubject) return;
    setLoading(true);
    setExistingLoaded(false);
    try {
      const [subRes, attRes] = await Promise.all([
        api.get(`/subjects/${selectedSubject}`),
        api.get(`/attendance/subject/${selectedSubject}/date/${date}`).catch(() => ({ data: { attendance: [] } }))
      ]);
      const enrolledStudents = subRes.data.subject.enrolledStudents || [];
      setStudents(enrolledStudents);
      // Pre-fill from existing attendance
      const init = {};
      enrolledStudents.forEach(s => { init[s._id] = 'present'; });
      attRes.data.attendance?.forEach(a => { init[a.student._id] = a.status; });
      setAttendance(init);
      if (attRes.data.attendance?.length > 0) setExistingLoaded(true);
    } catch {} finally { setLoading(false); }
  };

  useEffect(() => { if (selectedSubject && date) loadStudentsAndAttendance(); }, [selectedSubject, date]);

  const setStatus = (studentId, status) => setAttendance(p => ({ ...p, [studentId]: status }));

  const markAll = (status) => {
    const updated = {};
    students.forEach(s => { updated[s._id] = status; });
    setAttendance(updated);
  };

  const submitAttendance = async () => {
    if (!selectedSubject || students.length === 0) return;
    setSaving(true);
    try {
      const attendanceData = students.map(s => ({ studentId: s._id, status: attendance[s._id] || 'absent' }));
      await api.post('/attendance/mark', { subjectId: selectedSubject, date, attendanceData });
      toast.success(`Attendance saved for ${students.length} students! ✅`);
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to save'); } finally { setSaving(false); }
  };

  const presentCount = Object.values(attendance).filter(s => s === 'present').length;
  const absentCount = Object.values(attendance).filter(s => s === 'absent').length;
  const lateCount = Object.values(attendance).filter(s => s === 'late').length;

  const subjectName = subjects.find(s => s._id === selectedSubject)?.name;

  return (
    <Layout>
      <div className="space-y-6 max-w-4xl mx-auto">
        <div>
          <h1 className="page-title">Mark Attendance</h1>
          <p className="text-gray-500 text-sm mt-1">Select subject and date, then mark each student</p>
        </div>

        {/* Controls */}
        <div className="glass-card p-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label">Subject</label>
              <div className="relative">
                <BookOpen size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none" />
                <select className="input-field pl-10 appearance-none" value={selectedSubject} onChange={e => setSelectedSubject(e.target.value)}>
                  <option value="">Select a subject...</option>
                  {subjects.map(s => <option key={s._id} value={s._id}>{s.name} ({s.code})</option>)}
                </select>
                <ChevronDown size={14} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none" />
              </div>
            </div>
            <div>
              <label className="label">Date</label>
              <input type="date" className="input-field" value={date} onChange={e => setDate(e.target.value)} max={new Date().toISOString().split('T')[0]} />
            </div>
          </div>
        </div>

        {/* Stats bar */}
        <AnimatePresence>
          {students.length > 0 && (
            <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              className="grid grid-cols-4 gap-3">
              {[
                { label: 'Total', value: students.length, color: 'text-white' },
                { label: 'Present', value: presentCount, color: 'text-accent-green' },
                { label: 'Absent', value: absentCount, color: 'text-accent-red' },
                { label: 'Late', value: lateCount, color: 'text-accent-yellow' },
              ].map((s, i) => (
                <div key={i} className="glass-card p-3 text-center">
                  <div className={`text-xl font-bold ${s.color}`}>{s.value}</div>
                  <div className="text-xs text-gray-500">{s.label}</div>
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Attendance sheet */}
        {selectedSubject && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-dark-600/50">
              <div>
                <h2 className="font-semibold text-white text-sm">{subjectName} — {formatDate(date)}</h2>
                {existingLoaded && <span className="text-xs text-brand">↑ Pre-filled from existing records</span>}
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-500 hidden sm:block">Mark all:</span>
                {STATUS_OPTS.map(opt => (
                  <button key={opt.value} onClick={() => markAll(opt.value)}
                    className={`text-xs px-2.5 py-1 rounded-lg border transition-all ${opt.color}`}>
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {loading ? (
              <div className="flex justify-center py-12"><div className="w-6 h-6 border-2 border-brand border-t-transparent rounded-full animate-spin" /></div>
            ) : students.length === 0 ? (
              <div className="py-12 text-center text-gray-500 text-sm">No students enrolled in this subject</div>
            ) : (
              <>
                <div className="divide-y divide-dark-600/30">
                  {students.map((student, i) => {
                    const status = attendance[student._id] || 'absent';
                    return (
                      <motion.div key={student._id} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.03 }}
                        className="flex items-center justify-between px-6 py-3.5 hover:bg-dark-700/30 transition-colors">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-dark-500 to-dark-600 flex items-center justify-center text-xs font-bold text-gray-300">
                            {getInitials(student.name)}
                          </div>
                          <div>
                            <div className="text-sm font-medium text-white">{student.name}</div>
                            <div className="text-xs text-gray-500">{student.email}</div>
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5">
                          {STATUS_OPTS.map(opt => {
                            const Icon = opt.icon;
                            const isActive = status === opt.value;
                            return (
                              <button key={opt.value} onClick={() => setStatus(student._id, opt.value)}
                                className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-all ${isActive ? opt.color + ' shadow-sm' : 'text-gray-500 bg-dark-700/50 border-dark-600/50 hover:border-dark-500'}`}>
                                <Icon size={11} />
                                <span className="hidden sm:inline">{opt.label}</span>
                              </button>
                            );
                          })}
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
                <div className="flex items-center justify-between px-6 py-4 border-t border-dark-600/50 bg-dark-700/20">
                  <button onClick={() => markAll('present')} className="btn-secondary text-sm py-2">
                    <RotateCcw size={14} /> Reset All Present
                  </button>
                  <button onClick={submitAttendance} disabled={saving} className="btn-primary">
                    {saving ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><Save size={15} /> Save Attendance</>}
                  </button>
                </div>
              </>
            )}
          </motion.div>
        )}

        {!selectedSubject && (
          <div className="text-center py-16 text-gray-600">
            <BookOpen size={40} className="mx-auto mb-3 opacity-30" />
            <p className="text-sm">Select a subject to start marking attendance</p>
          </div>
        )}
      </div>
    </Layout>
  );
}
