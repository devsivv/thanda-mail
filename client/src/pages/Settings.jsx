import React, { useState, useEffect } from 'react';
import api from '../lib/api';
import { Save, Activity, FolderOpen, Trash2, X } from 'lucide-react';

const Settings = () => {
  const [form, setForm] = useState({
    profile_name: '',
    sender_email: '',
    smtp_host: '',
    smtp_port: '',
    smtp_username: '',
    smtp_password: ''
  });
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({ text: '', type: '' });
  
  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [profiles, setProfiles] = useState([]);
  const [modalMessage, setModalMessage] = useState('');

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const { data } = await api.get('/get-smtp');
        if (data.success && data.data) {
          setForm({
            profile_name: data.data.profile_name || '',
            sender_email: data.data.sender_email || '',
            smtp_host: data.data.smtp_host || '',
            smtp_port: data.data.smtp_port || '',
            smtp_username: data.data.smtp_username || '',
            smtp_password: '' 
          });
        }
      } catch (error) {
        console.log('No SMTP settings found');
      } finally {
        setLoading(false);
      }
    };
    fetchSettings();
  }, []);

  const handleSave = async () => {
    try {
      const { data } = await api.post('/save-smtp', form);
      if (data.success) {
        setMessage({ text: 'Settings saved successfully', type: 'success' });
      }
    } catch (error) {
      setMessage({ text: error.response?.data?.message || error.message, type: 'error' });
    }
  };

  const handleTest = async () => {
    setMessage({ text: 'Testing connection...', type: 'info' });
    try {
      const { data } = await api.post('/test-connection', form);
      if (data.success) {
        setMessage({ text: 'Connection successful!', type: 'success' });
      }
    } catch (error) {
      const errData = error.response?.data;
      setMessage({ 
        text: errData ? `Failed: ${errData.message} (Code: ${errData.code})` : error.message, 
        type: 'error' 
      });
    }
  };

  // --- Modal Logic ---
  const fetchAllProfiles = async () => {
    setModalMessage('');
    try {
      const { data } = await api.get('/all-smtp');
      if (data.success) {
        setProfiles(data.data);
      }
    } catch (error) {
      setModalMessage('Failed to load profiles.');
    }
  };

  const openModal = () => {
    setShowModal(true);
    fetchAllProfiles();
  };

  const loadProfile = (profile) => {
    setForm({
      profile_name: profile.profile_name || '',
      sender_email: profile.sender_email || '',
      smtp_host: profile.smtp_host || '',
      smtp_port: profile.smtp_port || '',
      smtp_username: profile.smtp_username || '',
      smtp_password: '' // Security: requires re-entry
    });
    setShowModal(false);
    setMessage({ text: 'Profile loaded. Please enter password if you wish to re-save.', type: 'info' });
  };

  const testProfile = async (profile) => {
    setModalMessage('Testing connection from DB credentials...');
    try {
      const { data } = await api.post('/test-connection', {
        smtp_host: profile.smtp_host,
        // Passing null password forces backend to query DB for encrypted password
      });
      if (data.success) {
        setModalMessage('Connection successful!');
      }
    } catch (error) {
      setModalMessage(`Failed: ${error.response?.data?.message || error.message}`);
    }
  };

  const deleteProfile = async (id) => {
    if (!window.confirm("Delete this profile?")) return;
    try {
      await api.delete(`/smtp/${id}`);
      setProfiles(profiles.filter(p => p.id !== id));
      setModalMessage('Profile deleted.');
    } catch (error) {
      setModalMessage('Failed to delete profile.');
    }
  };

  return (
    <div className="p-12 max-w-4xl mx-auto">
      <h1 className="page-title">Settings</h1>

      <div className="card-container">
        <h2 className="card-title">SMTP Configuration</h2>
        
        {message.text && (
          <div className={`p-4 rounded-xl mb-8 text-sm font-medium ${
            message.type === 'success' ? 'bg-green-500/10 text-green-400 border border-green-500/30' : 
            message.type === 'error' ? 'bg-red-500/10 text-red-400 border border-red-500/30' :
            'bg-blue-500/10 text-blue-400 border border-blue-500/30'
          }`}>
            {message.text}
          </div>
        )}

        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-secondaryText mb-2">Profile Name <span className="text-muted font-normal">(Optional)</span></label>
              <input 
                type="text" 
                className="w-full bg-background border border-border rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary transition-colors text-sm"
                placeholder="e.g. Personal Gmail, Client Account"
                value={form.profile_name}
                onChange={e => setForm({...form, profile_name: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-secondaryText mb-2">Sender Email</label>
              <input 
                type="email" 
                className="w-full bg-background border border-border rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary transition-colors text-sm"
                placeholder="e.g. hello@example.com"
                value={form.sender_email}
                onChange={e => setForm({...form, sender_email: e.target.value})}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-secondaryText mb-2">SMTP Host</label>
              <input 
                type="text" 
                className="w-full bg-background border border-border rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary transition-colors text-sm"
                placeholder="e.g. smtp.gmail.com"
                value={form.smtp_host}
                onChange={e => setForm({...form, smtp_host: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-secondaryText mb-2">SMTP Port</label>
              <input 
                type="number" 
                className="w-full bg-background border border-border rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary transition-colors text-sm"
                placeholder="465 or 587"
                value={form.smtp_port}
                onChange={e => setForm({...form, smtp_port: e.target.value})}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-secondaryText mb-2">SMTP Username</label>
              <input 
                type="text" 
                className="w-full bg-background border border-border rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary transition-colors text-sm"
                placeholder="Your username"
                value={form.smtp_username}
                onChange={e => setForm({...form, smtp_username: e.target.value})}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-secondaryText mb-2">SMTP Password</label>
              <input 
                type="password" 
                className="w-full bg-background border border-border rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary transition-colors text-sm"
                placeholder="App Password"
                value={form.smtp_password}
                onChange={e => setForm({...form, smtp_password: e.target.value})}
              />
            </div>
          </div>

          <div className="pt-8 flex flex-col lg:flex-row gap-3 sm:gap-4">
            <button className="btn-primary flex-1 whitespace-nowrap" onClick={handleSave}>
              <Save size={18} /> Save Profile
            </button>
            <button className="btn-secondary flex-1 whitespace-nowrap" onClick={handleTest}>
              <Activity size={18} /> Test Connection
            </button>
            <button className="btn-secondary flex-1 whitespace-nowrap" onClick={openModal}>
              <FolderOpen size={18} /> Saved Profiles
            </button>
          </div>
        </div>
      </div>

      {/* Saved Profiles Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="card-container w-full max-w-3xl max-h-[80vh] flex flex-col">
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-border">
              <h2 className="card-title mb-0">Saved Profiles</h2>
              <button onClick={() => setShowModal(false)} className="text-secondaryText hover:text-white transition-colors">
                <X size={24} />
              </button>
            </div>

            {modalMessage && (
              <div className="p-3 mb-4 rounded-lg bg-blue-500/10 text-blue-400 border border-blue-500/30 text-sm">
                {modalMessage}
              </div>
            )}

            <div className="flex-1 overflow-y-auto space-y-4">
              {profiles.length === 0 ? (
                <p className="text-muted text-center py-8">No saved profiles found.</p>
              ) : (
                profiles.map(p => (
                  <div key={p.id} className="bg-background border border-border rounded-xl p-4 flex items-center justify-between">
                    <div>
                      <h4 className="font-bold text-white mb-1">{p.profile_name || 'Unnamed Profile'}</h4>
                      <div className="flex gap-4 text-xs text-secondaryText">
                        <span>{p.sender_email}</span>
                        <span>{p.smtp_host}:{p.smtp_port}</span>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button onClick={() => loadProfile(p)} className="px-3 py-1.5 bg-primary/20 text-primary hover:bg-primary hover:text-white text-xs font-semibold rounded-lg transition-colors">Load</button>
                      <button onClick={() => testProfile(p)} className="px-3 py-1.5 bg-secondary text-white hover:bg-secondary-hover text-xs font-semibold rounded-lg transition-colors border border-border">Test</button>
                      <button onClick={() => deleteProfile(p.id)} className="p-1.5 text-secondaryText hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-colors"><Trash2 size={16} /></button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Settings;
