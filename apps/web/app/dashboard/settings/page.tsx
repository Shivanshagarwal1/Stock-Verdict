'use client';
import { useState } from 'react';
import { useAuthStore } from '../../../stores/auth-store';
import { useToastStore } from '../../../stores/toast-store';

const TABS = ['Profile', 'Preferences', 'Notifications', 'Security'];

export default function SettingsPage() {
  const { user } = useAuthStore();
  const { addToast } = useToastStore();
  const [tab, setTab] = useState('Profile');
  const [fullName, setFullName] = useState(user?.fullName || '');
  const [email] = useState(user?.email || '');
  const [phone, setPhone] = useState('');
  const [riskLevel, setRiskLevel] = useState('moderate');
  const [emailNotifs, setEmailNotifs] = useState(true);
  const [pushNotifs, setPushNotifs] = useState(false);

  function handleSave() {
    addToast('Settings saved successfully', 'success');
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div><h1 className="text-2xl font-bold text-slate-900">Settings</h1><p className="text-slate-500 text-sm mt-1">Manage your account and preferences</p></div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {TABS.map(t => (
          <button key={t} onClick={() => setTab(t)} className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${tab === t ? 'bg-brand-600 text-white' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'}`}>{t}</button>
        ))}
      </div>

      <div className="card p-6">
        {tab === 'Profile' && (
          <div className="space-y-5 max-w-lg">
            <div><label className="label">Full Name</label><input value={fullName} onChange={e => setFullName(e.target.value)} className="input-field" /></div>
            <div><label className="label">Email</label><input value={email} disabled className="input-field bg-slate-50 text-slate-400 cursor-not-allowed" /></div>
            <div><label className="label">Phone Number</label><input value={phone} onChange={e => setPhone(e.target.value)} placeholder="+91 98765 43210" className="input-field" /></div>
            <div>
              <label className="label">Risk Tolerance</label>
              <select value={riskLevel} onChange={e => setRiskLevel(e.target.value)} className="input-field">
                <option value="conservative">Conservative</option>
                <option value="moderate">Moderate</option>
                <option value="aggressive">Aggressive</option>
              </select>
            </div>
            <button onClick={handleSave} className="btn-primary">Save Changes</button>
          </div>
        )}

        {tab === 'Preferences' && (
          <div className="space-y-5 max-w-lg">
            <div>
              <label className="label">Default Exchange</label>
              <select className="input-field"><option>NSE</option><option>BSE</option></select>
            </div>
            <div>
              <label className="label">Currency Display</label>
              <select className="input-field"><option>INR (₹)</option><option>USD ($)</option></select>
            </div>
            <button onClick={handleSave} className="btn-primary">Save Preferences</button>
          </div>
        )}

        {tab === 'Notifications' && (
          <div className="space-y-4 max-w-lg">
            <div className="flex items-center justify-between py-3 border-b border-slate-100">
              <div><div className="text-sm font-medium text-slate-800">Email Notifications</div><div className="text-xs text-slate-500">Receive alerts and updates via email</div></div>
              <button onClick={() => { setEmailNotifs(!emailNotifs); addToast(emailNotifs ? 'Email notifications disabled' : 'Email notifications enabled', 'info'); }}
                className={`w-11 h-6 rounded-full transition-colors relative ${emailNotifs ? 'bg-brand-600' : 'bg-slate-300'}`}>
                <div className={`w-5 h-5 rounded-full bg-white shadow absolute top-0.5 transition-all ${emailNotifs ? 'left-[22px]' : 'left-0.5'}`}></div>
              </button>
            </div>
            <div className="flex items-center justify-between py-3">
              <div><div className="text-sm font-medium text-slate-800">Push Notifications</div><div className="text-xs text-slate-500">Browser push for price alerts</div></div>
              <button onClick={() => { setPushNotifs(!pushNotifs); addToast(pushNotifs ? 'Push notifications disabled' : 'Push notifications enabled', 'info'); }}
                className={`w-11 h-6 rounded-full transition-colors relative ${pushNotifs ? 'bg-brand-600' : 'bg-slate-300'}`}>
                <div className={`w-5 h-5 rounded-full bg-white shadow absolute top-0.5 transition-all ${pushNotifs ? 'left-[22px]' : 'left-0.5'}`}></div>
              </button>
            </div>
          </div>
        )}

        {tab === 'Security' && (
          <div className="space-y-5 max-w-lg">
            <div><label className="label">Current Password</label><input type="password" placeholder="Enter current password" className="input-field" /></div>
            <div><label className="label">New Password</label><input type="password" placeholder="Enter new password" className="input-field" /></div>
            <div><label className="label">Confirm New Password</label><input type="password" placeholder="Confirm new password" className="input-field" /></div>
            <button onClick={() => addToast('Password updated successfully', 'success')} className="btn-primary">Update Password</button>
          </div>
        )}
      </div>
    </div>
  );
}
