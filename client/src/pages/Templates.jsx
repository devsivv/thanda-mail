import React, { useState, useEffect } from 'react';
import api from '../lib/api';
import { Plus, Edit2, Trash2, Send } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Templates = () => {
  const navigate = useNavigate();
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  
  const [form, setForm] = useState({ name: '', subject: '', body: '' });

  const fetchTemplates = async () => {
    try {
      const { data } = await api.get('/templates');
      if (data.success) {
        setTemplates(data.data);
      }
    } catch (error) {
      console.error('Failed to load templates', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTemplates();
  }, []);

  const handleSave = async () => {
    try {
      if (editingId) {
        await api.put(`/templates/${editingId}`, form);
      } else {
        await api.post('/templates', form);
      }
      setShowModal(false);
      fetchTemplates();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to save template');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this template?')) return;
    try {
      await api.delete(`/templates/${id}`);
      fetchTemplates();
    } catch (error) {
      alert('Failed to delete template');
    }
  };

  const openNew = () => {
    setEditingId(null);
    setForm({ name: '', subject: '', body: '' });
    setShowModal(true);
  };

  const openEdit = (t) => {
    setEditingId(t.id);
    setForm({ name: t.name, subject: t.subject, body: t.body });
    setShowModal(true);
  };

  const useTemplate = (t) => {
    navigate('/builder', { state: { template: t } });
  };

  return (
    <div className="p-12 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-10">
        <h1 className="page-title mb-0">Templates</h1>
        <button className="btn-primary" onClick={openNew}>
          <Plus size={18} /> Create Template
        </button>
      </div>

      {loading ? (
        <div className="text-center text-muted py-12">Loading templates...</div>
      ) : templates.length === 0 ? (
        <div className="card-container text-center py-24">
          <p className="text-muted mb-6">No templates saved yet.</p>
          <button className="btn-secondary mx-auto" onClick={openNew}>
            Create your first template
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {templates.map(t => (
            <div key={t.id} className="card-container flex flex-col group hover:border-primary/40 transition-all duration-300">
              <h3 className="card-title truncate pr-8">{t.name}</h3>
              <div className="mb-6 flex-1 space-y-3">
                <div>
                  <p className="text-xs font-semibold text-secondaryText uppercase tracking-wider mb-1">Subject</p>
                  <p className="text-sm text-white truncate bg-background p-2 rounded-lg border border-border/50">{t.subject}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-secondaryText uppercase tracking-wider mb-1">Body Preview</p>
                  <p className="text-sm text-body-text truncate bg-background p-2 rounded-lg border border-border/50">{t.body}</p>
                </div>
              </div>
              
              <div className="flex items-center gap-2 pt-4 border-t border-border">
                <button 
                  className="flex-1 py-2 bg-primary/10 text-primary hover:bg-primary hover:text-white rounded-lg text-sm font-semibold transition-colors flex items-center justify-center gap-2"
                  onClick={() => useTemplate(t)}
                >
                  <Send size={14} /> Use
                </button>
                <button 
                  className="p-2 text-secondaryText hover:text-white hover:bg-white/10 rounded-lg transition-colors border border-transparent hover:border-white/20"
                  onClick={() => openEdit(t)}
                >
                  <Edit2 size={16} />
                </button>
                <button 
                  className="p-2 text-secondaryText hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-colors border border-transparent hover:border-red-400/20"
                  onClick={() => handleDelete(t.id)}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="card-container w-full max-w-2xl">
            <h2 className="card-title">{editingId ? 'Edit Template' : 'New Template'}</h2>
            
            <div className="space-y-6 mt-6">
              <div>
                <label className="block text-sm font-semibold text-secondaryText mb-2">Template Name</label>
                <input 
                  type="text" 
                  className="w-full bg-background border border-border rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary transition-colors text-sm"
                  value={form.name}
                  onChange={e => setForm({...form, name: e.target.value})}
                  placeholder="e.g. Initial Outreach"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-secondaryText mb-2">Subject</label>
                <input 
                  type="text" 
                  className="w-full bg-background border border-border rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary transition-colors text-sm"
                  value={form.subject}
                  onChange={e => setForm({...form, subject: e.target.value})}
                  placeholder="Subject line with {{variables}}"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-secondaryText mb-2">Body</label>
                <textarea 
                  className="w-full h-48 bg-background border border-border rounded-xl px-4 py-4 text-white focus:outline-none focus:border-primary transition-colors resize-none text-sm"
                  value={form.body}
                  onChange={e => setForm({...form, body: e.target.value})}
                  placeholder="Email body with {{variables}}"
                />
              </div>
              
              <div className="flex gap-4 pt-4">
                <button className="btn-secondary flex-1" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button className="btn-primary flex-1" onClick={handleSave}>
                  Save Template
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Templates;
