import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plus, BookOpen, Users, Trash2, Edit, UserPlus, Search } from 'lucide-react';
import Layout from '../../components/common/Layout';
import Modal from '../../components/common/Modal';
import EmptyState from '../../components/common/EmptyState';
import api from '../../utils/api';
import toast from 'react-hot-toast';

export default function Subjects() {
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [showEnroll, setShowEnroll] = useState(null);
  const [form, setForm] = useState({ name: '', code: '', description: '', department: '', semester: '1', credits: '3' });
  const [allStudents, setAllStudents] = useState([]);
  const [studentSearch, setStudentSearch] = useState('');
  const [saving, setSaving] = useState(false);

  const fetchSubjects = () => api.get('/subjects').then(r => setSubjects(r.data.subjects)).catch(() => {}).finally(() => setLoading(false));
  useEffect(() => { fetchSubjects(); }, []);

  const fetchStudents = async () => {
    const r = await api.get('/students/all');
    setAllStudents(r.data.students);
  };

  const createSubject = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      await api.post('/subjects', form);
      toast.success('Subject created!');
      setShowCreate(false);
      setForm({ name: '', code: '', description: '', department: '', semester: '1', credits: '3' });
      fetchSubjects();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); } finally { setSaving(false); }
  };

  const deleteSubject = async (id) => {
    if (!confirm('Delete this subject?')) return;
    try { await api.delete(`/subjects/${id}`); toast.success('Deleted'); fetchSubjects(); } catch {}
  };

  const openEnroll = async (subject) => {
    setShowEnroll(subject);
    await fetchStudents();
  };

  const enrollStudent = async (studentId) => {
    try {
      await api.post(`/subjects/${showEnroll._id}/enroll`, { studentId });
      toast.success('Student enrolled!');
      fetchSubjects();
      const r = await api.get(`/subjects/${showEnroll._id}`);
      setShowEnroll(r.data.subject);
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const unenrollStudent = async (studentId) => {
    try {
      await api.delete(`/subjects/${showEnroll._id}/enroll/${studentId}`);
      toast.success('Student removed');
      fetchSubjects();
      const r = await api.get(`/subjects/${showEnroll._id}`);
      setShowEnroll(r.data.subject);
    } catch {}
  };

  const enrolledIds = showEnroll?.enrolledStudents?.map(s => s._id?.toString() || s.toString()) || [];
  const filteredStudents = allStudents.filter(s =>
    s.name.toLowerCase().includes(studentSearch.toLowerCase()) ||
    s.email.toLowerCase().includes(studentSearch.toLowerCase())
  );

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div><h1 className="page-title">Subjects</h1><p className="text-gray-500 text-sm mt-1">Manage your subjects and enrollments</p></div>
          <button onClick={() => setShowCreate(true)} className="btn-primary text-sm"><Plus size={15} /> New Subject</button>
        </div>

        {loading ? (
          <div className="flex justify-center py-16"><div className="w-8 h-8 border-2 border-brand border-t-transparent rounded-full animate-spin" /></div>
        ) : subjects.length === 0 ? (
          <EmptyState icon={BookOpen} title="No subjects yet" description="Create your first subject to get started" action={<button onClick={() => setShowCreate(true)} className="btn-primary text-sm"><Plus size={14} /> Create Subject</button>} />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {subjects.map((sub, i) => (
              <motion.div key={sub._id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                className="glass-card p-5 hover:border-brand/20 transition-all group">
                <div className="flex items-start justify-between mb-3">
                  <div className="w-10 h-10 rounded-xl bg-brand/10 border border-brand/20 flex items-center justify-center"><BookOpen size={16} className="text-brand" /></div>
                  <span className="font-mono text-xs text-gray-500 bg-dark-600 px-2.5 py-1 rounded-lg">{sub.code}</span>
                </div>
                <h3 className="font-semibold text-white mb-1">{sub.name}</h3>
                {sub.description && <p className="text-xs text-gray-500 mb-3 line-clamp-2">{sub.description}</p>}
                <div className="flex items-center gap-3 text-xs text-gray-500 mb-4">
                  <span className="flex items-center gap-1"><Users size={11} /> {sub.enrolledCount} students</span>
                  {sub.department && <span>{sub.department}</span>}
                  <span>Sem {sub.semester}</span>
                </div>
                <div className="flex items-center gap-2 pt-3 border-t border-dark-600/50">
                  <button onClick={() => openEnroll(sub)} className="flex-1 btn-secondary text-xs py-2">
                    <UserPlus size={13} /> Manage Students
                  </button>
                  <button onClick={() => deleteSubject(sub._id)} className="btn-danger text-xs py-2 px-3"><Trash2 size={13} /></button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Create Modal */}
      <Modal isOpen={showCreate} onClose={() => setShowCreate(false)} title="Create Subject">
        <form onSubmit={createSubject} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2"><label className="label">Subject Name</label><input className="input-field" value={form.name} onChange={e => setForm(p => ({...p, name: e.target.value}))} placeholder="e.g. Data Structures" required /></div>
            <div><label className="label">Subject Code</label><input className="input-field" value={form.code} onChange={e => setForm(p => ({...p, code: e.target.value}))} placeholder="CS301" required /></div>
            <div><label className="label">Credits</label><input type="number" className="input-field" value={form.credits} onChange={e => setForm(p => ({...p, credits: e.target.value}))} min={1} max={6} /></div>
            <div><label className="label">Department</label><input className="input-field" value={form.department} onChange={e => setForm(p => ({...p, department: e.target.value}))} placeholder="CS" /></div>
            <div><label className="label">Semester</label>
              <select className="input-field" value={form.semester} onChange={e => setForm(p => ({...p, semester: e.target.value}))}>
                {[1,2,3,4,5,6,7,8].map(s => <option key={s} value={s}>Semester {s}</option>)}
              </select>
            </div>
            <div className="col-span-2"><label className="label">Description</label><textarea className="input-field resize-none" rows={2} value={form.description} onChange={e => setForm(p => ({...p, description: e.target.value}))} placeholder="Optional description" /></div>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setShowCreate(false)} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary flex-1">{saving ? 'Creating...' : 'Create Subject'}</button>
          </div>
        </form>
      </Modal>

      {/* Enroll Modal */}
      <Modal isOpen={!!showEnroll} onClose={() => setShowEnroll(null)} title={`Manage Students — ${showEnroll?.name}`} size="lg">
        <div>
          <div className="mb-4">
            <div className="relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
              <input className="input-field pl-9 text-sm" placeholder="Search students..." value={studentSearch} onChange={e => setStudentSearch(e.target.value)} />
            </div>
          </div>
          <div className="max-h-72 overflow-y-auto space-y-2">
            {filteredStudents.map(student => {
              const isEnrolled = enrolledIds.includes(student._id?.toString());
              return (
                <div key={student._id} className="flex items-center justify-between p-3 rounded-xl bg-dark-700/50 border border-dark-600/30 hover:border-dark-500/50 transition-all">
                  <div>
                    <div className="text-sm font-medium text-white">{student.name}</div>
                    <div className="text-xs text-gray-500">{student.email}</div>
                    {student.profile?.rollNumber && <div className="text-xs text-gray-600">{student.profile.rollNumber}</div>}
                  </div>
                  <button
                    onClick={() => isEnrolled ? unenrollStudent(student._id) : enrollStudent(student._id)}
                    className={isEnrolled ? 'btn-danger text-xs py-1.5 px-3' : 'btn-primary text-xs py-1.5 px-3'}
                  >
                    {isEnrolled ? 'Remove' : 'Enroll'}
                  </button>
                </div>
              );
            })}
          </div>
          <div className="mt-4 pt-4 border-t border-dark-600/50 text-xs text-gray-500">
            {enrolledIds.length} students enrolled
          </div>
        </div>
      </Modal>
    </Layout>
  );
}
