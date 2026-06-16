import React, { useState, useEffect } from 'react';
import { useLocation, Link } from 'react-router-dom';
import api from '../lib/api';
import { ArrowLeft, CheckCircle, XCircle, Clock } from 'lucide-react';

const History = () => {
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const campaignId = searchParams.get('id');

  const [campaigns, setCampaigns] = useState([]);
  const [details, setDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
        if (campaignId) {
          const { data } = await api.get(`/campaigns/${campaignId}`);
          if (data.success) {
            setDetails(data.data);
          } else {
            setError(data.message);
          }
        } else {
          const { data } = await api.get('/campaigns');
          if (data.success) {
            setCampaigns(data.data);
          } else {
            setError(data.message);
          }
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [campaignId]);

  if (loading) return <div className="p-12 text-center text-muted font-medium">Loading history...</div>;
  if (error) return <div className="p-12 text-red-400 font-medium">Error: {error}</div>;

  if (campaignId && details) {
    const { campaign, recipients } = details;
    return (
      <div className="p-12 max-w-7xl mx-auto">
        <div className="mb-10">
          <Link to="/history" className="inline-flex items-center gap-2 text-secondaryText hover:text-white mb-6 transition-colors font-medium">
            <ArrowLeft size={18} /> Back to History
          </Link>
          <h1 className="page-title mb-2">{campaign.name}</h1>
          <p className="text-muted flex items-center gap-2">
            <Clock size={16} /> {new Date(campaign.created_at).toLocaleString()}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          <div className="card-container text-center">
            <p className="text-sm font-semibold text-secondaryText uppercase tracking-wider mb-2">Total Contacts</p>
            <p className="text-4xl font-extrabold text-white">{campaign.total_contacts}</p>
          </div>
          <div className="card-container text-center border-green-500/20 bg-green-500/5">
            <p className="text-sm font-semibold text-green-400/80 uppercase tracking-wider mb-2">Delivered</p>
            <p className="text-4xl font-extrabold text-green-400">{campaign.sent_count}</p>
          </div>
          <div className="card-container text-center border-red-500/20 bg-red-500/5">
            <p className="text-sm font-semibold text-red-400/80 uppercase tracking-wider mb-2">Failed</p>
            <p className="text-4xl font-extrabold text-red-400">{campaign.failed_count}</p>
          </div>
        </div>

        <div className="card-container p-0 overflow-hidden">
          <div className="px-6 py-4 border-b border-border bg-sidebar">
            <h2 className="text-base font-bold text-white">Recipient Details</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-background border-b border-border">
                <tr>
                  <th className="px-6 py-4 text-left font-semibold text-secondaryText">Email</th>
                  <th className="px-6 py-4 text-left font-semibold text-secondaryText">Name / Company</th>
                  <th className="px-6 py-4 text-left font-semibold text-secondaryText">Status</th>
                  <th className="px-6 py-4 text-left font-semibold text-secondaryText">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {recipients.map((r) => (
                  <tr key={r.id} className="hover:bg-sidebar/30 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap text-white font-medium">{r.recipient_email}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-muted">
                      {r.recipient_name || '—'} {r.company ? `(${r.company})` : ''}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {r.status === 'Sent' ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-green-500/10 text-green-400">
                          <CheckCircle size={12} /> Delivered
                        </span>
                      ) : r.status === 'Failed' ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-red-500/10 text-red-400">
                          <XCircle size={12} /> Failed
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-secondary text-secondaryText">
                          Pending
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-xs text-muted max-w-xs truncate">
                      {r.error_message || '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  // List view
  return (
    <div className="p-12 max-w-7xl mx-auto">
      <h1 className="page-title">Campaign History</h1>
      
      {campaigns.length === 0 ? (
        <div className="card-container text-center py-24">
          <p className="text-muted">No campaigns sent yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {campaigns.map(c => (
            <Link key={c.id} to={`/history?id=${c.id}`} className="card-container block hover:border-primary/50 hover:shadow-soft transition-all duration-300">
              <h3 className="card-title truncate mb-2">{c.name}</h3>
              <p className="text-xs text-secondaryText flex items-center gap-1.5 mb-6">
                <Clock size={14} /> {new Date(c.created_at).toLocaleDateString()}
              </p>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-background border border-border rounded-xl p-3 text-center">
                  <p className="text-[10px] uppercase tracking-wider font-semibold text-secondaryText mb-1">Delivered</p>
                  <p className="text-xl font-bold text-green-400">{c.sent_count}</p>
                </div>
                <div className="bg-background border border-border rounded-xl p-3 text-center">
                  <p className="text-[10px] uppercase tracking-wider font-semibold text-secondaryText mb-1">Failed</p>
                  <p className="text-xl font-bold text-red-400">{c.failed_count}</p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default History;
