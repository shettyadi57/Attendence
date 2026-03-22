import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, BookOpen } from 'lucide-react';
import Layout from '../../components/common/Layout';
import api from '../../utils/api';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, getDay, isSameDay } from 'date-fns';

const STATUS_COLORS = {
  present: 'bg-accent-green/20 text-accent-green border-accent-green/30',
  absent: 'bg-accent-red/20 text-accent-red border-accent-red/30',
  late: 'bg-accent-yellow/20 text-accent-yellow border-accent-yellow/30',
  excused: 'bg-accent-cyan/20 text-accent-cyan border-accent-cyan/30',
};

export default function CalendarView() {
  const [subjects, setSubjects] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState('');
  const [currentDate, setCurrentDate] = useState(new Date());
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedDay, setSelectedDay] = useState(null);

  useEffect(() => {
    api.get('/students/profile').then(r => {
      const subs = r.data.profile?.enrolledSubjects || [];
      setSubjects(subs);
      if (subs.length > 0) setSelectedSubject(subs[0]._id);
    });
  }, []);

  useEffect(() => {
    if (!selectedSubject) return;
    setLoading(true);
    api.get(`/attendance/student/calendar/${selectedSubject}`, {
      params: { month: currentDate.getMonth() + 1, year: currentDate.getFullYear() }
    }).then(r => setRecords(r.data.records)).catch(() => {}).finally(() => setLoading(false));
  }, [selectedSubject, currentDate]);

  const days = eachDayOfInterval({ start: startOfMonth(currentDate), end: endOfMonth(currentDate) });
  const firstDayOffset = getDay(startOfMonth(currentDate));

  const getRecord = (day) => records.find(r => isSameDay(new Date(r.date), day));

  const prevMonth = () => setCurrentDate(d => new Date(d.getFullYear(), d.getMonth() - 1, 1));
  const nextMonth = () => setCurrentDate(d => new Date(d.getFullYear(), d.getMonth() + 1, 1));

  const monthStats = records.reduce((acc, r) => {
    acc[r.status] = (acc[r.status] || 0) + 1;
    return acc;
  }, {});

  return (
    <Layout>
      <div className="space-y-6 max-w-3xl mx-auto">
        <div><h1 className="page-title">Calendar View</h1><p className="text-gray-500 text-sm mt-1">Monthly attendance calendar</p></div>

        {/* Controls */}
        <div className="glass-card p-5">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div className="flex-1">
              <label className="label">Subject</label>
              <div className="relative">
                <BookOpen size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none" />
                <select className="input-field pl-10 appearance-none" value={selectedSubject} onChange={e => setSelectedSubject(e.target.value)}>
                  {subjects.map(s => <option key={s._id} value={s._id}>{s.name} ({s.code})</option>)}
                </select>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button onClick={prevMonth} className="w-9 h-9 rounded-xl bg-dark-600 hover:bg-dark-500 flex items-center justify-center text-gray-400 hover:text-white transition-all">
                <ChevronLeft size={16} />
              </button>
              <span className="text-white font-semibold min-w-[130px] text-center">{format(currentDate, 'MMMM yyyy')}</span>
              <button onClick={nextMonth} disabled={isSameMonth(currentDate, new Date())} className="w-9 h-9 rounded-xl bg-dark-600 hover:bg-dark-500 disabled:opacity-40 flex items-center justify-center text-gray-400 hover:text-white transition-all">
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </div>

        {/* Month stats */}
        <div className="grid grid-cols-4 gap-3">
          {[
            { key: 'present', label: 'Present', color: 'text-accent-green' },
            { key: 'absent', label: 'Absent', color: 'text-accent-red' },
            { key: 'late', label: 'Late', color: 'text-accent-yellow' },
            { key: 'excused', label: 'Excused', color: 'text-accent-cyan' },
          ].map(s => (
            <div key={s.key} className="glass-card p-3 text-center">
              <div className={`text-xl font-bold ${s.color}`}>{monthStats[s.key] || 0}</div>
              <div className="text-xs text-gray-500">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Calendar grid */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card p-5">
          {/* Day headers */}
          <div className="grid grid-cols-7 mb-2">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
              <div key={d} className="text-center text-xs font-semibold text-gray-500 py-2">{d}</div>
            ))}
          </div>

          {loading ? (
            <div className="flex justify-center py-12"><div className="w-6 h-6 border-2 border-brand border-t-transparent rounded-full animate-spin" /></div>
          ) : (
            <div className="grid grid-cols-7 gap-1">
              {/* Empty cells for offset */}
              {Array.from({ length: firstDayOffset }).map((_, i) => <div key={`empty-${i}`} />)}

              {days.map(day => {
                const record = getRecord(day);
                const isToday = isSameDay(day, new Date());
                const isWeekend = [0, 6].includes(getDay(day));

                return (
                  <button key={day.toISOString()}
                    onClick={() => setSelectedDay(record ? day : null)}
                    className={`aspect-square rounded-xl flex items-center justify-center text-sm font-medium transition-all relative
                      ${isToday ? 'ring-2 ring-brand' : ''}
                      ${record ? `${STATUS_COLORS[record.status]} border cursor-pointer` : isWeekend ? 'text-gray-700' : 'text-gray-500 hover:bg-dark-600/50'}
                    `}
                  >
                    {format(day, 'd')}
                    {isToday && <span className="absolute bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-brand" />}
                  </button>
                );
              })}
            </div>
          )}

          {/* Legend */}
          <div className="flex items-center gap-4 mt-4 pt-4 border-t border-dark-600/30 flex-wrap">
            {Object.entries(STATUS_COLORS).map(([status, cls]) => (
              <div key={status} className="flex items-center gap-1.5">
                <div className={`w-3 h-3 rounded ${cls.split(' ')[0]}`} />
                <span className="text-xs text-gray-500 capitalize">{status}</span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Selected day tooltip */}
        {selectedDay && (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-4 flex items-center justify-between">
            <div className="text-sm text-gray-300">{format(selectedDay, 'EEEE, MMMM d, yyyy')}</div>
            {(() => {
              const rec = getRecord(selectedDay);
              return rec ? <span className={`${Object.values(STATUS_COLORS)[Object.keys(STATUS_COLORS).indexOf(rec.status)]} px-3 py-1 rounded-lg text-xs font-semibold border`}>{rec.status}</span> : null;
            })()}
          </motion.div>
        )}
      </div>
    </Layout>
  );
}
