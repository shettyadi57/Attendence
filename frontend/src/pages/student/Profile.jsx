import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { User, Mail, Phone, Building, Calendar, Save, Key, Shield } from 'lucide-react';
import Layout from '../../components/common/Layout';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import { formatDate, getInitials } from '../../utils/helpers';

export default function Profile() {
  const { user, profile, refreshUser } = useAuth();
  const [tab, setTab] = useState('profile');
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: user?.name || '',
    phone: profile?.phone || '',
    department: profile?.department || '',
    address: profile?.address || '',
    guardianName: profile?.guardianName || '',
    guardianPhone: profile?.guardianPhone || '',
    gender: profile?.gender || '',
    bloodGroup: profile?.bloodGroup || '',
  });
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });

  const set = (k) => (e) => setForm(p => ({ ...p, [k]: e.target.value }));
  const setPw = (k) => (e) => setPwForm(p => ({ ...p, [k]: e.target.value }));

  const saveProfile = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      await api.put('/auth/profile', form);
      await refreshUser();
      toast.success('Profile updated!');
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); } finally { setSaving(false); }
  };

  const changePassword = async (e) => {
    e.preventDefault();
    if (pwForm.newPassword !== pwForm.confirmPassword) { toast.error('Passwords do not match'); return; }
    setSaving(true);
    try {
      await api.put('/auth/change-password', { currentPassword: pwForm.currentPassword, newPassword: pwForm.newPassword });
      toast.success('Password changed successfully!');
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); } finally { setSaving(false); }
  };

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'security', label: 'Security', icon: Key },
  ];

  return (
    <Layout>
      <div className="space-y-6 max-w-2xl mx-auto">
        <div><h1 className="page-title">Profile</h1><p className="text-gray-500 text-sm mt-1">Manage your account information</p></div>

        {/* Avatar card */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6">
          <div className="flex items-center gap-5">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-brand to-accent-purple flex items-center justify-center text-white text-xl font-bold shadow-glow">
              {getInitials(user?.name)}
            </div>
            <div>
              <div className="text-xl font-bold text-white">{user?.name}</div>
              <div className="text-sm text-gray-500">{user?.email}</div>
              <div className="flex items-center gap-3 mt-2">
                <span className="text-xs px-2.5 py-1 rounded-lg bg-brand/10 text-brand border border-brand/20 capitalize">{user?.role}</span>
                {profile?.studentId && <span className="text-xs font-mono text-gray-500">{profile.studentId}</span>}
                {profile?.department && <span className="text-xs text-gray-500">{profile.department}</span>}
              </div>
            </div>
          </div>
        </motion.div>

        {/* Tabs */}
        <div className="flex gap-2 p-1 bg-dark-800 rounded-xl border border-dark-600/50">
          {tabs.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-all ${tab === t.id ? 'bg-dark-600 text-white shadow-sm' : 'text-gray-500 hover:text-gray-300'}`}>
              <t.icon size={15} /> {t.label}
            </button>
          ))}
        </div>

        {tab === 'profile' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card p-6">
            <form onSubmit={saveProfile} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="label">Full Name</label>
                  <div className="relative"><User size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" /><input className="input-field pl-10" value={form.name} onChange={set('name')} required /></div>
                </div>
                <div>
                  <label className="label">Email</label>
                  <div className="relative"><Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" /><input className="input-field pl-10" value={user?.email} disabled /></div>
                </div>
                <div>
                  <label className="label">Phone</label>
                  <div className="relative"><Phone size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" /><input className="input-field pl-10" value={form.phone} onChange={set('phone')} placeholder="+91 99999 99999" /></div>
                </div>
                <div>
                  <label className="label">Department</label>
                  <div className="relative"><Building size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" /><input className="input-field pl-10" value={form.department} onChange={set('department')} /></div>
                </div>
                <div>
                  <label className="label">Gender</label>
                  <select className="input-field" value={form.gender} onChange={set('gender')}>
                    <option value="">Select...</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="label">Blood Group</label>
                  <select className="input-field" value={form.bloodGroup} onChange={set('bloodGroup')}>
                    <option value="">Select...</option>
                    {['A+','A-','B+','B-','O+','O-','AB+','AB-'].map(bg => <option key={bg} value={bg}>{bg}</option>)}
                  </select>
                </div>
                <div className="col-span-2">
                  <label className="label">Address</label>
                  <textarea className="input-field resize-none" rows={2} value={form.address} onChange={set('address')} placeholder="Your address" />
                </div>
                <div>
                  <label className="label">Guardian Name</label>
                  <input className="input-field" value={form.guardianName} onChange={set('guardianName')} placeholder="Parent/Guardian" />
                </div>
                <div>
                  <label className="label">Guardian Phone</label>
                  <input className="input-field" value={form.guardianPhone} onChange={set('guardianPhone')} placeholder="+91 99999 99999" />
                </div>
              </div>
              <div className="flex justify-end pt-2">
                <button type="submit" disabled={saving} className="btn-primary">
                  {saving ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><Save size={15} /> Save Changes</>}
                </button>
              </div>
            </form>
          </motion.div>
        )}

        {tab === 'security' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card p-6">
            <div className="flex items-center gap-3 mb-5 p-3 rounded-xl bg-dark-700/50 border border-dark-600/30">
              <Shield size={16} className="text-accent-cyan" />
              <div className="text-sm text-gray-400">Choose a strong password with at least 6 characters</div>
            </div>
            <form onSubmit={changePassword} className="space-y-4">
              {[
                { label: 'Current Password', key: 'currentPassword' },
                { label: 'New Password', key: 'newPassword' },
                { label: 'Confirm New Password', key: 'confirmPassword' },
              ].map(f => (
                <div key={f.key}>
                  <label className="label">{f.label}</label>
                  <div className="relative">
                    <Key size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" />
                    <input type="password" className="input-field pl-10" value={pwForm[f.key]} onChange={setPw(f.key)} required minLength={6} />
                  </div>
                </div>
              ))}
              <div className="flex justify-end pt-2">
                <button type="submit" disabled={saving} className="btn-primary">
                  {saving ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><Key size={15} /> Change Password</>}
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </div>
    </Layout>
  );
}
