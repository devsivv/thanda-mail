import React, { useState, useRef, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Upload, Play, StopCircle, RefreshCw, Send, CheckCircle, XCircle, Paperclip, X, Save } from 'lucide-react';
import api, { API_BASE_URL } from '../lib/api';

const CampaignBuilder = () => {
  const location = useLocation();
  const templateState = location.state?.template || null;

  const [name, setName] = useState('');
  const [subject, setSubject] = useState(templateState?.subject || '');
  const [body, setBody] = useState(templateState?.body || '');
  const [contacts, setContacts] = useState([]);
  const [csvFileName, setCsvFileName] = useState('');
  const [attachments, setAttachments] = useState([]);

  const [sending, setSending] = useState(false);
  const [stopped, setStopped] = useState(false);
  const [logs, setLogs] = useState([]);
  const [stats, setStats] = useState({ sent: 0, failed: 0, remaining: 0 });
  const [error, setError] = useState(null);
  const [csvUploading, setCsvUploading] = useState(false);

  const [showTemplateModal, setShowTemplateModal] = useState(false);
  const [templateName, setTemplateName] = useState('');
  const [templateSaving, setTemplateSaving] = useState(false);

  const fileInputRef = useRef(null);
  const attachmentInputRef = useRef(null);
  const logsEndRef = useRef(null);
  const readerRef = useRef(null);

  useEffect(() => {
    if (templateState) {
      setSubject(templateState.subject || '');
      setBody(templateState.body || '');
    }
  }, [templateState]);

  useEffect(() => {
    logsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  const handleCsvUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setCsvUploading(true);
    setError(null);
    setCsvFileName(file.name);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const { data } = await api.post('/upload-csv', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if (data.success) {
        setContacts(data.contacts);
        setStats(prev => ({ ...prev, remaining: data.contacts.length }));

        if (data.skipped > 0) {
          setError(`Loaded ${data.total} contacts. ${data.skipped} rows skipped (missing/invalid email).`);
        }
      } else {
        setError(data.message || 'Failed to parse CSV.');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to upload CSV. Is the server running?');
    } finally {
      setCsvUploading(false);
      e.target.value = '';
    }
  };

  const handleAttachmentUpload = (e) => {
    const files = Array.from(e.target.files);
    setAttachments(prev => [...prev, ...files]);
    e.target.value = '';
  };

  const removeAttachment = (index) => {
    setAttachments(prev => prev.filter((_, i) => i !== index));
  };

  const previewContact = contacts[0] || { name: 'John', email: 'john@example.com', company: 'Acme Corp' };

  const renderPreview = (text) => {
    if (!text) return '';
    return text
      .replace(/\{\{name\}\}/g, previewContact.name || '')
      .replace(/\{\{company\}\}/g, previewContact.company || '')
      .replace(/\{\{email\}\}/g, previewContact.email || '');
  };

  const stopCampaign = () => {
    setStopped(true);
    if (readerRef.current) {
      readerRef.current.cancel();
    }
    setSending(false);
  };

  const startCampaign = async () => {
    if (!name.trim()) { setError('Campaign name is required.'); return; }
    if (!subject.trim()) { setError('Subject is required.'); return; }
    if (!body.trim()) { setError('Email body is required.'); return; }
    if (contacts.length === 0) { setError('Upload a CSV with at least one contact.'); return; }

    setSending(true);
    setStopped(false);
    setLogs([]);
    setError(null);
    setStats({ sent: 0, failed: 0, remaining: contacts.length });

    const formData = new FormData();
    formData.append('name', name.trim());
    formData.append('subject', subject.trim());
    formData.append('body', body.trim());
    formData.append('contacts', JSON.stringify(contacts));
    attachments.forEach(file => formData.append('attachments', file));

    try {
      const response = await fetch(`${API_BASE_URL}/send-campaign`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.message || `Server error ${response.status}`);
      }

      const reader = response.body.getReader();
      readerRef.current = reader;
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done || stopped) break;

        buffer += decoder.decode(value, { stream: true });
        const parts = buffer.split('\n\n');
        buffer = parts.pop(); 

        for (const part of parts) {
          const line = part.trim();
          if (!line.startsWith('data: ')) continue;

          try {
            const data = JSON.parse(line.replace('data: ', ''));

            if (data.type === 'progress') {
              setLogs(prev => [...prev, {
                email: data.email,
                status: data.status,
                error: data.error || null,
              }]);
              setStats({ sent: data.sent, failed: data.failed, remaining: data.remaining });

            } else if (data.type === 'error') {
              setError(data.message);
              setSending(false);
              return;

            } else if (data.type === 'complete') {
              setStats({ sent: data.sent, failed: data.failed, remaining: 0 });
              setSending(false);
            }
          } catch (parseErr) {
            console.warn('[SSE] JSON parse error:', parseErr.message);
          }
        }
      }
    } catch (err) {
      if (!stopped) {
        setError(err.message);
      }
    } finally {
      setSending(false);
    }
  };

  const sendTest = async () => {
    if (!subject.trim() || !body.trim()) {
      setError('Subject and body are required to send a test email.');
      return;
    }

    const toEmail = prompt('Enter email address to send test to:');
    if (!toEmail || !toEmail.includes('@')) return;

    const formData = new FormData();
    formData.append('to_email', toEmail);
    formData.append('subject', renderPreview(subject));
    formData.append('body', renderPreview(body));
    attachments.forEach(file => formData.append('attachments', file));

    try {
      const { data } = await api.post('/send-test', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      if (data.success) {
        alert(`✅ Test email sent to ${toEmail}`);
      } else {
        setError(data.message);
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    }
  };

  const handleSaveTemplate = async () => {
    if (!templateName.trim() || !subject.trim() || !body.trim()) return;
    setTemplateSaving(true);
    try {
      const { data } = await api.post('/templates', { name: templateName, subject, body });
      if (data.success) {
        alert('Template saved successfully!');
        setShowTemplateModal(false);
        setTemplateName('');
      } else {
        alert(data.message || 'Failed to save template');
      }
    } catch (err) {
      alert(err.response?.data?.message || err.message);
    } finally {
      setTemplateSaving(false);
    }
  };

  return (
    <div className="p-12 max-w-[1400px] mx-auto">
      <h1 className="page-title">Campaign Builder</h1>

      {templateState && (
        <div className="p-4 bg-primary/10 border border-primary/30 rounded-xl mb-8 flex items-center gap-3">
          <span className="text-primary font-semibold text-sm">📋 Template loaded: {templateState.name}</span>
          <button onClick={() => { setSubject(''); setBody(''); window.history.replaceState({}, ''); }} className="ml-auto text-xs text-secondaryText hover:text-white transition-colors">Clear</button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* ─── Left: Builder ─── */}
        <div className="space-y-6">

          {error && (
            <div className="p-4 bg-red-500/10 border border-red-500/40 rounded-xl text-red-400 text-sm font-medium">
              {error}
            </div>
          )}

          <div className="card-container space-y-6">
            <div>
              <label className="block text-sm font-semibold text-secondaryText mb-2">Campaign Name <span className="text-red-500">*</span></label>
              <input
                type="text"
                className="w-full bg-background border border-border rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary transition-colors text-sm"
                placeholder="e.g. Q3 SaaS Outreach"
                value={name}
                onChange={e => setName(e.target.value)}
                disabled={sending}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-secondaryText mb-2">Contacts CSV <span className="text-red-500">*</span></label>
              <div
                className={`border-2 border-dashed rounded-xl p-8 flex flex-col items-center justify-center cursor-pointer transition-colors ${csvUploading ? 'border-primary/50 bg-primary/5' : contacts.length > 0 ? 'border-green-500/50 bg-green-500/5' : 'border-border hover:border-primary/50 bg-background'}`}
                onClick={() => !sending && !csvUploading && fileInputRef.current?.click()}
              >
                <Upload size={28} className={contacts.length > 0 ? 'text-green-500 mb-3' : 'text-secondaryText mb-3'} />
                <span className="text-sm font-semibold text-center text-white">
                  {csvUploading ? 'Parsing CSV...' :
                    contacts.length > 0 ? `✓ ${contacts.length} contacts loaded from ${csvFileName}` :
                    'Click to upload .csv file'}
                </span>
                {contacts.length === 0 && (
                  <span className="text-xs text-secondaryText mt-2">Required columns: email | Optional: name, company</span>
                )}
                <input
                  type="file"
                  accept=".csv"
                  className="hidden"
                  ref={fileInputRef}
                  onChange={handleCsvUpload}
                  disabled={sending || csvUploading}
                />
              </div>
              {contacts.length > 0 && (
                <div className="mt-4 bg-background border border-border rounded-xl overflow-hidden">
                  <div className="px-4 py-3 border-b border-border text-xs font-semibold text-secondaryText bg-sidebar">
                    Preview (first 5 contacts)
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs">
                      <thead>
                        <tr className="border-b border-border/50">
                          <th className="px-4 py-3 text-left text-secondaryText font-medium">email</th>
                          <th className="px-4 py-3 text-left text-secondaryText font-medium">name</th>
                          <th className="px-4 py-3 text-left text-secondaryText font-medium">company</th>
                        </tr>
                      </thead>
                      <tbody>
                        {contacts.slice(0, 5).map((c, i) => (
                          <tr key={i} className="border-b border-border/30 last:border-0">
                            <td className="px-4 py-3 text-body-text">{c.email}</td>
                            <td className="px-4 py-3 text-muted">{c.name || '—'}</td>
                            <td className="px-4 py-3 text-muted">{c.company || '—'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-semibold text-secondaryText mb-2">Subject <span className="text-red-500">*</span></label>
              <input
                type="text"
                className="w-full bg-background border border-border rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary transition-colors text-sm"
                placeholder="Hey {{name}}, quick question"
                value={subject}
                onChange={e => setSubject(e.target.value)}
                disabled={sending}
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-sm font-semibold text-secondaryText">Email Body <span className="text-red-500">*</span></label>
                <button type="button" onClick={() => setShowTemplateModal(true)} className="flex items-center gap-1.5 text-xs text-primary font-semibold hover:text-white transition-colors" disabled={sending}>
                  <Save size={14} /> [ Save Template ]
                </button>
              </div>
              <textarea
                className="w-full h-64 bg-background border border-border rounded-xl px-4 py-4 text-body-text focus:outline-none focus:border-primary transition-colors resize-none text-sm leading-relaxed"
                placeholder={"Hi {{name}},\n\nSaw what you're building at {{company}}.\n\nWould love to connect.\n\nRegards,\nShivam Dubey"}
                value={body}
                onChange={e => setBody(e.target.value)}
                disabled={sending}
              />
              <p className="text-xs text-muted mt-2">Variables: <code className="text-primary/90 bg-primary/10 px-1 py-0.5 rounded">{'{{name}}'}</code> <code className="text-primary/90 bg-primary/10 px-1 py-0.5 rounded">{'{{company}}'}</code> <code className="text-primary/90 bg-primary/10 px-1 py-0.5 rounded">{'{{email}}'}</code></p>
            </div>

            <div>
              <label className="block text-sm font-semibold text-secondaryText mb-3">Attachments (PDF, DOCX, Images)</label>
              <button
                type="button"
                className="btn-secondary h-10 px-4 text-sm w-fit"
                onClick={() => !sending && attachmentInputRef.current?.click()}
                disabled={sending}
              >
                <Paperclip size={16} /> Add Attachment
              </button>
              <input
                type="file"
                multiple
                accept=".pdf,.doc,.docx,.png,.jpg,.jpeg,.gif,.webp"
                className="hidden"
                ref={attachmentInputRef}
                onChange={handleAttachmentUpload}
                disabled={sending}
              />
              {attachments.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-4">
                  {attachments.map((file, i) => (
                    <span key={i} className="flex items-center gap-2 px-3 py-1.5 bg-background border border-border rounded-lg text-xs text-body-text">
                      <Paperclip size={14} className="text-primary" />
                      {file.name}
                      <button onClick={() => removeAttachment(i)} className="text-muted hover:text-red-500 transition-colors ml-1">
                        <X size={14} />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ─── Right: Preview + Activity ─── */}
        <div className="space-y-6">
          <div className="card-container overflow-hidden p-0">
            <div className="px-6 py-4 border-b border-border bg-background">
              <h2 className="font-bold text-white text-base">Live Preview</h2>
              {contacts.length > 0 && (
                <p className="text-xs text-muted mt-1">Previewing with: {previewContact.email}</p>
              )}
            </div>
            <div className="p-6">
              <div className="mb-6 pb-6 border-b border-border/50">
                <p className="text-xs text-secondaryText uppercase tracking-wider font-semibold mb-2">Subject</p>
                <p className="font-semibold text-white text-lg">{renderPreview(subject) || <span className="text-muted italic font-normal">Subject goes here...</span>}</p>
              </div>
              <div>
                <p className="text-xs text-secondaryText uppercase tracking-wider font-semibold mb-3">Body</p>
                <div className="text-body-text whitespace-pre-wrap text-sm leading-relaxed min-h-[160px]">
                  {renderPreview(body) || <span className="text-muted italic">Email body preview...</span>}
                </div>
              </div>
              {attachments.length > 0 && (
                <div className="mt-6 pt-6 border-t border-border/50">
                  <p className="text-xs text-secondaryText font-semibold mb-3">{attachments.length} attachment(s)</p>
                  <div className="flex flex-wrap gap-3">
                    {attachments.map((f, i) => (
                      <span key={i} className="text-xs text-primary font-medium flex items-center gap-1.5">
                        <Paperclip size={12} /> {f.name}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="flex gap-4">
            <button className="btn-secondary flex-1" onClick={sendTest} disabled={sending}>
              <Send size={18} /> Send Test
            </button>
            {!sending ? (
              <button className="btn-primary flex-1" onClick={startCampaign} disabled={contacts.length === 0}>
                <Play size={18} fill="currentColor" /> Start Campaign
              </button>
            ) : (
              <button className="flex-1 py-3 px-4 bg-red-500/20 text-red-400 border border-red-500/40 rounded-xl hover:bg-red-500/30 transition-colors flex items-center justify-center gap-2 font-semibold" onClick={stopCampaign}>
                <StopCircle size={18} /> Stop
              </button>
            )}
          </div>

          <div className="card-container flex flex-col p-0 h-[400px]">
            <div className="px-6 py-4 border-b border-border flex items-center justify-between bg-background shrink-0">
              <h3 className="font-bold text-white text-base flex items-center gap-2">
                <RefreshCw size={16} className={sending ? 'animate-spin text-primary' : 'text-secondaryText'} />
                Live Activity
              </h3>
              <div className="flex gap-5 text-sm font-semibold">
                <span className="text-green-400">✓ {stats.sent}</span>
                <span className="text-red-400">✗ {stats.failed}</span>
                <span className="text-secondaryText">⏳ {stats.remaining}</span>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-6 space-y-2 bg-[#040710] font-mono text-sm">
              {logs.length === 0 && !sending && (
                <p className="text-muted text-center mt-16 text-sm">No activity yet. Start a campaign to see live logs.</p>
              )}
              {logs.map((log, index) => (
                <div key={index} className="flex items-start gap-3 py-1 border-b border-white/5 last:border-0">
                  {log.status === 'Sent'
                    ? <CheckCircle size={16} className="text-green-400 shrink-0 mt-0.5" />
                    : <XCircle size={16} className="text-red-400 shrink-0 mt-0.5" />
                  }
                  <span className={log.status === 'Sent' ? 'text-green-300' : 'text-red-300'}>{log.email}</span>
                  {log.error && <span className="text-muted truncate ml-auto text-xs mt-1">— {log.error}</span>}
                </div>
              ))}
              <div ref={logsEndRef} />
            </div>
          </div>
        </div>
      </div>

      {/* Save Template Modal */}
      {showTemplateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="card-container w-full max-w-md flex flex-col">
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-border">
              <h2 className="card-title mb-0">Save Template</h2>
              <button onClick={() => setShowTemplateModal(false)} className="text-secondaryText hover:text-white transition-colors">
                <X size={24} />
              </button>
            </div>
            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-sm font-semibold text-secondaryText mb-2">Template Name <span className="text-red-500">*</span></label>
                <input 
                  type="text" 
                  className="w-full bg-background border border-border rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary transition-colors text-sm"
                  placeholder="e.g. Q3 Follow Up"
                  value={templateName}
                  onChange={e => setTemplateName(e.target.value)}
                />
              </div>
            </div>
            <div className="flex gap-4">
              <button className="btn-secondary flex-1" onClick={() => setShowTemplateModal(false)}>Cancel</button>
              <button className="btn-primary flex-1" onClick={handleSaveTemplate} disabled={templateSaving || !templateName.trim()}>
                {templateSaving ? 'Saving...' : 'Save'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CampaignBuilder;
