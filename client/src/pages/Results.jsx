import React, { useState, useEffect } from 'react';
import api from '../lib/api';
import { Eye, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';

const Results = () => {
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchCampaigns = async () => {
      try {
        const { data } = await api.get('/campaigns');
        if (data.success) {
          setCampaigns(data.data);
        } else {
          setError(data.message);
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchCampaigns();
  }, []);

  return (
    <div className="p-12 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-10">
        <h1 className="page-title mb-0">Results</h1>
      </div>

      {error && (
        <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-sm font-medium mb-8">
          Failed to load results: {error}
        </div>
      )}

      <div className="card-container overflow-hidden p-0">
        {loading ? (
          <div className="p-12 text-center text-muted font-medium">Loading campaign results...</div>
        ) : campaigns.length === 0 ? (
          <div className="p-12 text-center text-muted font-medium">No campaigns found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-sidebar border-b border-border">
                <tr>
                  <th className="px-6 py-5 text-left text-xs font-bold text-secondaryText uppercase tracking-wider">Campaign Name</th>
                  <th className="px-6 py-5 text-left text-xs font-bold text-secondaryText uppercase tracking-wider">Status</th>
                  <th className="px-6 py-5 text-center text-xs font-bold text-secondaryText uppercase tracking-wider">Delivered</th>
                  <th className="px-6 py-5 text-center text-xs font-bold text-secondaryText uppercase tracking-wider">Failed</th>
                  <th className="px-6 py-5 text-right text-xs font-bold text-secondaryText uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {campaigns.map((c) => {
                  const isComplete = c.sent_count + c.failed_count >= c.total_contacts && c.total_contacts > 0;
                  return (
                    <tr key={c.id} className="hover:bg-sidebar/50 transition-colors">
                      <td className="px-6 py-5 whitespace-nowrap">
                        <div className="text-white font-bold mb-1">{c.name}</div>
                        <div className="text-muted text-xs flex items-center gap-1.5">
                          <Clock size={12} />
                          {new Date(c.created_at).toLocaleString()}
                        </div>
                      </td>
                      <td className="px-6 py-5 whitespace-nowrap">
                        {isComplete ? (
                          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-green-500/10 text-green-400 border border-green-500/20">
                            Completed
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-primary/10 text-primary border border-primary/20">
                            Sending
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-5 whitespace-nowrap text-center text-white font-medium">
                        {c.sent_count} <span className="text-muted font-normal text-xs ml-1">/ {c.total_contacts}</span>
                      </td>
                      <td className="px-6 py-5 whitespace-nowrap text-center text-red-400 font-medium">
                        {c.failed_count}
                      </td>
                      <td className="px-6 py-5 whitespace-nowrap text-right">
                        <Link 
                          to={`/history?id=${c.id}`}
                          className="btn-secondary h-9 px-4 text-xs font-semibold ml-auto w-fit"
                        >
                          <Eye size={14} /> View Details
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Results;
