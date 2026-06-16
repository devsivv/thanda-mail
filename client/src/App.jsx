import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Overview from './pages/Overview';
import CampaignBuilder from './pages/CampaignBuilder';
import Templates from './pages/Templates';
import Results from './pages/Results';
import History from './pages/History';
import Settings from './pages/Settings';
import Guide from './pages/Guide';

function App() {
  return (
    <BrowserRouter>
      <div className="flex min-h-screen bg-background text-foreground font-sans">
        <Sidebar />
        <main className="flex-1 ml-[260px] overflow-y-auto">
          <Routes>
            <Route path="/" element={<Overview />} />
            <Route path="/builder" element={<CampaignBuilder />} />
            <Route path="/templates" element={<Templates />} />
            <Route path="/results" element={<Results />} />
            <Route path="/history" element={<History />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/guide" element={<Guide />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App;
