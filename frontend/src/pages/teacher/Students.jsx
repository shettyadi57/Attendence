import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Users, Search, ChevronLeft, ChevronRight, Eye, UserCheck, UserX, BarChart3 } from 'lucide-react';
import Layout from '../../components/common/Layout';
import Modal from '../../components/common/Modal';
import EmptyState from '../../components/common/EmptyState';
import api from '../../utils/api';
import { formatDate, getInitials, getAttendanceColor } from '../../utils/helpers';
import toast from 'react-hot-toast';

export default function Students() {
  const [students, setStudents] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, total: 0, pages: 1 });
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [studentReport, setStudentReport] = useState(null);
  const [reportLoading, setReportLoading] = useState(false);

  const fetchStudents = useCallback(async (page = 1, q = '') => {
    setLoading(true);
    try {
      const r = await api.get('/teachers/students', { params: { page, limit: 15, search: q } });
      setStudents(r.data.students);
      setPagination(r.data.pagination);
    } catch {} finally { setLoading(false); }
  }, []);

  useEffect(() => {
    const t = setTimeout(() => fetchStudents(1, search), 300);
    return () => clearTimeout(t);
  }, [search, fetchStudents]);

  useEffect(() => { fetchStudents(1); }, [fetchStudents]);

  const viewStudent = async (student) => {
    setSelectedStudent(student);
    setReportLoading(true);
    try {
      const r = await api.get(`/reports/student/${student._id}`);
      setStudentReport(r.data);
    } catch {} finally { setReportLoading(false); }
  };

  const toggleStatus = async (student) => {
    try {
      await api.patch(`/teachers/students/${student._id}/status`, { isActive: !student.isActive });
      toast.success(`Student ${student.isActive ? 'deactivated' : 'activated'}`);
      fetchStudents(pagination.page, search);
    } catch {}
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div><h1 className="page-title">Students</h1><p className="text-gray-500 text-sm mt-1">{pagination.total} total students</p></div>
        </div>

        {/* Search */}
        <div className="relative max-w-md">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" />
          <input className="input-field pl-10" placeholder="Search by name or email..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>

        {/* Table */}
        <div className="glass-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b border-dark-600/50">
                <tr>
                  <th className="table-header text-left">Student</th>
                  <th className="table-header text-left hidden sm:table-cell">Roll No.</th>
                  <th className="table-header text-left hidden md:table-cell">Department</th>
                  <th className="table-header text-left hidden lg:table-cell">Joined</th>
                  <th className="table-header text-left">Status</th>
                  <th className="table-header text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={6} className="py-16 text-center"><div className="w-6 h-6 border-2 border-brand border-t-transparent rounded-full animate-spin mx-auto" /></td></tr>
                ) : students.length === 0 ? (
                  <tr><td colSpan={6}><EmptyState icon={Users} title="No students found" description="Try adjusting your search" /></td></tr>
                ) : students.map((student, i) => (
                  <motion.tr key={student._id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }} className="table-row">
                    <td className="table-cell">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand/30 to-accent-purple/30 flex items-center justify-center text-xs font-bold text-white flex-shrink-0">
                          {getInitials(student.name)}
                        </div>
                        <div>
                          <div className="font-medium text-white text-sm">{student.name}</div>
                          <div className="text-xs text-gray-500">{student.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="table-cell hidden sm:table-cell">
                      <span className="font-mono text-xs text-gray-400">{student.profile?.rollNumber || student.profile?.studentId || '—'}</span>
                    </td>
                    <td className="table-cell hidden md:table-cell text-gray-400">{student.profile?.department || '—'}</td>
                    <td className="table-cell hidden lg:table-cell text-gray-400">{formatDate(student.createdAt)}</td>
                    <td className="table-cell">
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${student.isActive ? 'bg-accent-green/10 text-accent-green' : 'bg-gray-500/10 text-gray-500'}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${student.isActive ? 'bg-accent-green' : 'bg-gray-500'}`} />
                        {student.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="table-cell text-right">
                      <div className="flex items-center gap-2 justify-end">
                        <button onClick={() => viewStudent(student)} className="w-7 h-7 rounded-lg bg-dark-600 hover:bg-brand/20 hover:text-brand flex items-center justify-center text-gray-400 transition-all">
                          <BarChart3 size={13} />
                        </button>
                        <button onClick={() => toggleStatus(student)} className={`w-7 h-7 rounded-lg flex items-center justify-center transition-all ${student.isActive ? 'bg-dark-600 hover:bg-red-500/20 hover:text-red-400 text-gray-400' : 'bg-dark-600 hover:bg-accent-green/20 hover:text-accent-green text-gray-400'}`}>
                          {student.isActive ? <UserX size={13} /> : <UserCheck size={13} />}
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {pagination.pages > 1 && (
            <div className="flex items-center justify-between px-6 py-4 border-t border-dark-600/50">
              <span className="text-xs text-gray-500">Page {pagination.page} of {pagination.pages}</span>
              <div className="flex items-center gap-2">
                <button disabled={pagination.page <= 1} onClick={() => fetchStudents(pagination.page - 1, search)}
                  className="w-8 h-8 rounded-lg bg-dark-600 hover:bg-dark-500 disabled:opacity-40 flex items-center justify-center text-gray-400">
                  <ChevronLeft size={14} />
                </button>
                <button disabled={pagination.page >= pagination.pages} onClick={() => fetchStudents(pagination.page + 1, search)}
                  className="w-8 h-8 rounded-lg bg-dark-600 hover:bg-dark-500 disabled:opacity-40 flex items-center justify-center text-gray-400">
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Student Report Modal */}
      <Modal isOpen={!!selectedStudent} onClose={() => { setSelectedStudent(null); setStudentReport(null); }} title={selectedStudent?.name || 'Student Report'} size="lg">
        {reportLoading ? (
          <div className="flex justify-center py-8"><div className="w-6 h-6 border-2 border-brand border-t-transparent rounded-full animate-spin" /></div>
        ) : studentReport ? (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-3">
              {[
                { label: 'Overall %', value: `${studentReport.overall?.percentage || 0}%`, color: getAttendanceColor(studentReport.overall?.percentage || 0) },
                { label: 'Total Classes', value: studentReport.overall?.total || 0 },
                { label: 'Present', value: studentReport.overall?.present || 0 }
              ].map((s, i) => (
                <div key={i} className="p-3 rounded-xl bg-dark-700/50 border border-dark-600/30 text-center">
                  <div className={`text-xl font-bold ${s.color || 'text-white'}`}>{s.value}</div>
                  <div className="text-xs text-gray-500 mt-0.5">{s.label}</div>
                </div>
              ))}
            </div>
            <div>
              <h4 className="text-sm font-semibold text-white mb-2">Subject-wise Breakdown</h4>
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {studentReport.subjectReports?.map(r => (
                  <div key={r.subject._id} className="flex items-center justify-between p-3 rounded-xl bg-dark-700/30 border border-dark-600/20">
                    <div>
                      <div className="text-sm font-medium text-white">{r.subject.name}</div>
                      <div className="text-xs text-gray-500">{r.present + r.late}/{r.total} classes attended</div>
                    </div>
                    <div className={`text-lg font-bold ${getAttendanceColor(r.percentage)}`}>{r.percentage}%</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : null}
      </Modal>
    </Layout>
  );
}
