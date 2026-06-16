import React from 'react';
import { Mail, ShieldAlert, Key, Server, AlertTriangle, CheckSquare } from 'lucide-react';

const Guide = () => {
  return (
    <div className="p-12 max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="page-title mb-2">SMTP Setup Guide</h1>
        <p className="text-muted text-sm">Follow these instructions to configure your email provider correctly.</p>
      </div>

      <div className="card-container">
        <h2 className="card-title flex items-center gap-2 mb-6 text-primary"><Mail size={22}/> Section 1 — Gmail SMTP</h2>
        <div className="grid grid-cols-2 gap-4 text-sm bg-background border border-border rounded-xl p-6">
          <div>
            <p className="text-secondaryText font-semibold mb-1">SMTP Host:</p>
            <p className="text-white">smtp.gmail.com</p>
          </div>
          <div>
            <p className="text-secondaryText font-semibold mb-1">Ports:</p>
            <p className="text-white">465 (SSL) / 587 (TLS)</p>
          </div>
          <div>
            <p className="text-secondaryText font-semibold mb-1">Username:</p>
            <p className="text-white">Your Gmail Address</p>
          </div>
          <div>
            <p className="text-secondaryText font-semibold mb-1">Password:</p>
            <p className="text-white">Google App Password</p>
          </div>
        </div>
      </div>

      <div className="card-container">
        <h2 className="card-title flex items-center gap-2 mb-6 text-primary"><Key size={22}/> Section 2 — Create Google App Password</h2>
        <div className="space-y-4 text-sm text-body-text">
          <div className="p-4 bg-background border border-border rounded-xl">
            <span className="font-bold text-white mb-1 block">Step 1</span>
            <p>Enable 2-Factor Authentication via <a href="https://myaccount.google.com/security" target="_blank" rel="noreferrer" className="text-primary hover:underline">Security Settings</a>.</p>
          </div>
          <div className="p-4 bg-background border border-border rounded-xl">
            <span className="font-bold text-white mb-1 block">Step 2</span>
            <p>Open <a href="https://myaccount.google.com/apppasswords" target="_blank" rel="noreferrer" className="text-primary hover:underline">App Passwords</a>.</p>
          </div>
          <div className="p-4 bg-background border border-border rounded-xl">
            <span className="font-bold text-white mb-1 block">Step 3</span>
            <p>Create an App Password. Choose <b>Mail</b>, then click <b>Generate Password</b>.</p>
          </div>
          <div className="p-4 bg-background border border-border rounded-xl">
            <span className="font-bold text-white mb-1 block">Step 4 & 5</span>
            <p>Copy the generated 16-character password and paste it into the <b>SMTP Password</b> field inside Thanda Mail.</p>
          </div>
        </div>
      </div>

      <div className="card-container">
        <h2 className="card-title flex items-center gap-2 mb-6 text-primary"><ShieldAlert size={22}/> Section 3 — Gmail Notes</h2>
        <ul className="list-disc pl-5 space-y-2 text-sm text-body-text">
          <li><b>Never</b> use your actual Gmail account password.</li>
          <li>Use the App Password only.</li>
          <li>2FA must stay enabled. If you disable it, your App Password becomes invalid immediately.</li>
        </ul>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="card-container">
          <h2 className="card-title flex items-center gap-2 mb-6 text-primary"><Server size={22}/> Section 4 — Outlook</h2>
          <div className="space-y-3 text-sm">
            <div>
              <p className="text-secondaryText font-semibold mb-1">Host:</p>
              <p className="text-white">smtp.office365.com</p>
            </div>
            <div>
              <p className="text-secondaryText font-semibold mb-1">Port:</p>
              <p className="text-white">587</p>
            </div>
            <a href="https://learn.microsoft.com/exchange/clients-and-mobile-in-exchange-online/authenticated-client-smtp-submission" target="_blank" rel="noreferrer" className="text-primary hover:underline inline-block mt-2">View Documentation →</a>
          </div>
        </div>
        
        <div className="card-container">
          <h2 className="card-title flex items-center gap-2 mb-6 text-primary"><Server size={22}/> Section 5 — Zoho</h2>
          <div className="space-y-3 text-sm">
            <div>
              <p className="text-secondaryText font-semibold mb-1">Host:</p>
              <p className="text-white">smtp.zoho.com</p>
            </div>
            <div>
              <p className="text-secondaryText font-semibold mb-1">Port:</p>
              <p className="text-white">465</p>
            </div>
            <a href="https://www.zoho.com/mail/help/imap-access.html" target="_blank" rel="noreferrer" className="text-primary hover:underline inline-block mt-2">View Documentation →</a>
          </div>
        </div>
      </div>

      <div className="card-container">
        <h2 className="card-title flex items-center gap-2 mb-6 text-primary"><AlertTriangle size={22}/> Section 6 — Common Errors</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-body-text">
          <div className="bg-background border border-border p-4 rounded-xl">
            <span className="font-bold text-red-400 block mb-1">ETIMEDOUT</span>
            <p>Port blocked by network, ISP, firewall, VPS provider, or local machine.</p>
          </div>
          <div className="bg-background border border-border p-4 rounded-xl">
            <span className="font-bold text-red-400 block mb-1">Authentication Failed</span>
            <p>Wrong username or password.</p>
          </div>
          <div className="bg-background border border-border p-4 rounded-xl">
            <span className="font-bold text-red-400 block mb-1">Invalid Login</span>
            <p>Wrong App Password.</p>
          </div>
          <div className="bg-background border border-border p-4 rounded-xl">
            <span className="font-bold text-red-400 block mb-1">Connection Refused</span>
            <p>Wrong SMTP host or port.</p>
          </div>
        </div>
      </div>

      <div className="card-container border-primary/30">
        <h2 className="card-title flex items-center gap-2 mb-6 text-primary"><CheckSquare size={22}/> Section 7 — Pre-Send Checklist</h2>
        <div className="space-y-3 text-sm text-white font-medium">
          <div className="flex items-center gap-3"><span className="text-green-400">✓</span> SMTP Profile Saved</div>
          <div className="flex items-center gap-3"><span className="text-green-400">✓</span> SMTP Test Successful</div>
          <div className="flex items-center gap-3"><span className="text-green-400">✓</span> CSV Uploaded</div>
          <div className="flex items-center gap-3"><span className="text-green-400">✓</span> Variables Verified</div>
          <div className="flex items-center gap-3"><span className="text-green-400">✓</span> Send Test Email</div>
          <div className="flex items-center gap-3"><span className="text-green-400">✓</span> Launch Campaign</div>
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

export default Guide;
