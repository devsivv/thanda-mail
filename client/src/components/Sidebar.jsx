import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, MailPlus, LayoutTemplate, BarChart3, History, Settings, BookOpen } from 'lucide-react';

const Sidebar = () => {
  const navItems = [
    { name: 'Overview', path: '/', icon: LayoutDashboard },
    { name: 'Campaign Builder', path: '/builder', icon: MailPlus },
    { name: 'Templates', path: '/templates', icon: LayoutTemplate },
    { name: 'Results', path: '/results', icon: BarChart3 },
    { name: 'History', path: '/history', icon: History },
    { name: 'Settings', path: '/settings', icon: Settings },
    { name: 'Guide', path: '/guide', icon: BookOpen },
  ];

  return (
    <div className="fixed inset-y-0 left-0 w-[260px] bg-sidebar border-r border-border flex flex-col text-body-text">
      {/* Header */}
      <div className="p-8 pb-6 border-b border-border/50">
        <h1 className="text-xl font-extrabold bg-gradient-to-r from-primary to-orange-400 bg-clip-text text-transparent tracking-wider mb-1 uppercase">
          THANDA MAIL
        </h1>
        <p className="text-xs text-muted font-medium">
          Cold outreach. Delivered reliably.
        </p>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-6 px-3 space-y-1.5 overflow-y-auto">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-lg font-medium border-l-2 transition-colors duration-200 ${
                isActive
                  ? 'bg-primary/10 text-white border-primary'
                  : 'text-secondaryText border-transparent hover:text-white hover:bg-white/5'
              }`
            }
          >
            <item.icon size={18} className="shrink-0" />
            <span className="text-sm">{item.name}</span>
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div className="p-6 border-t border-border/50 text-xs text-muted space-y-1 font-medium">
        <p className="opacity-80">Thanda Mail v1.0.0</p>
      </div>
    </div>
  );
};

export default Sidebar;
