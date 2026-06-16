import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Cloud, FileSpreadsheet, Users, Activity, Sparkles, Server, BarChart2 } from 'lucide-react';

const Overview = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <div className="pt-24 pb-20 px-12 max-w-6xl">
        <h1 className="text-hero-title font-extrabold tracking-tight mb-8">
          <div className="text-white">Cold outreach.</div>
          <div className="text-primary">Delivered</div>
          <div className="text-white">reliably.</div>
        </h1>
        
        <p className="text-body-text text-lg max-w-2xl mb-12">
          SMTP-powered cold email campaigns with live tracking, templates, campaign history, and delivery insights.
        </p>
        
        <button 
          onClick={() => navigate('/builder')}
          className="btn-primary w-48 text-lg"
        >
          Get Started
        </button>
      </div>

      {/* Feature Row - 4 Columns */}
      <div className="border-y border-border bg-card/30">
        <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-border">
          <div className="p-6 flex items-center gap-3">
            <Cloud className="text-primary shrink-0" size={20} />
            <span className="text-sm font-semibold text-white">SMTP Powered</span>
          </div>
          <div className="p-6 flex items-center gap-3">
            <FileSpreadsheet className="text-primary shrink-0" size={20} />
            <span className="text-sm font-semibold text-white">CSV Driven</span>
          </div>
          <div className="p-6 flex items-center gap-3">
            <Users className="text-primary shrink-0" size={20} />
            <span className="text-sm font-semibold text-white">Personalized Outreach</span>
          </div>
          <div className="p-6 flex items-center gap-3">
            <Activity className="text-primary shrink-0" size={20} />
            <span className="text-sm font-semibold text-white">Real-Time Results</span>
          </div>
        </div>
      </div>

      {/* 3 Feature Cards */}
      <div className="p-6 md:p-12 max-w-7xl">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="card-container flex flex-col hover:border-primary/50 transition-colors duration-300">
            <Sparkles className="text-primary mb-6" size={28} />
            <h3 className="card-title">Personalization at Scale</h3>
            <p className="text-body-text text-sm leading-relaxed flex-1">
              Use variables like <code className="text-primary">{'{{name}}'}</code>, <code className="text-primary">{'{{company}}'}</code>, and <code className="text-primary">{'{{email}}'}</code> to craft tailored outreach for every recipient — automatically.
            </p>
          </div>

          <div className="card-container flex flex-col hover:border-primary/50 transition-colors duration-300">
            <BarChart2 className="text-primary mb-6" size={28} />
            <h3 className="card-title">Live Campaign Results</h3>
            <p className="text-body-text text-sm leading-relaxed flex-1">
              Monitor delivery in real-time with a live activity feed. Track delivered, failed, and skipped counts with full recipient-level breakdowns.
            </p>
          </div>

          <div className="card-container flex flex-col hover:border-primary/50 transition-colors duration-300">
            <Server className="text-primary mb-6" size={28} />
            <h3 className="card-title">SMTP Powered</h3>
            <p className="text-body-text text-sm leading-relaxed flex-1">
              Enterprise-grade email infrastructure with high deliverability. Bring your own credentials — just upload your CSV and send.
            </p>
          </div>
        </div>
      </div>

      {/* Author Credit */}
      <div className="mt-16 pb-8 flex justify-center">
        <a 
          href="https://github.com/devsivv" 
          target="_blank" 
          rel="noopener noreferrer"
          className="flex items-center gap-2 text-[14px] font-medium text-[#9ca3af] hover:text-[#ffffff] transition-colors"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/><path d="M9 18c-4.51 2-5-2-7-2"/></svg> Built by Shivam Dubey
        </a>
      </div>
    </div>
  );
};

export default Overview;
