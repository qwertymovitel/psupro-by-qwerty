import React from 'react';
import { AppMode } from '../types';
import { Zap, Search, Activity, Cpu } from 'lucide-react';

interface SidebarProps {
  currentMode: AppMode;
  setMode: (mode: AppMode) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentMode, setMode }) => {
  const navItems = [
    { 
      mode: AppMode.DIAGNOSTIC_CHAT, 
      label: 'AI Workbench', 
      icon: <Activity className="w-5 h-5" />,
      desc: 'Diagnose & Repair'
    },
    { 
      mode: AppMode.SCHEMATIC_SEARCH, 
      label: 'Schematic Finder', 
      icon: <Search className="w-5 h-5" />,
      desc: 'Search Datasheets'
    },
  ];

  return (
    <div className="w-full md:w-64 bg-circuit-900 border-r border-circuit-700 flex-shrink-0 flex flex-col h-full">
      <div className="p-6 border-b border-circuit-700">
        <div className="flex items-center gap-2 text-circuit-accent">
          <Zap className="w-8 h-8" />
          <div>
            <h1 className="font-bold text-xl tracking-tighter text-white">PSU<span className="text-circuit-accent">PRO</span></h1>
            <p className="text-xs text-circuit-500">Engineering Assistant</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-2">
        {navItems.map((item) => (
          <button
            key={item.label}
            onClick={() => setMode(item.mode)}
            className={`w-full flex items-center gap-3 p-3 rounded-lg transition-all duration-200 ${
              currentMode === item.mode
                ? 'bg-circuit-800 text-circuit-accent border border-circuit-700 shadow-[0_0_10px_rgba(6,182,212,0.1)]'
                : 'text-circuit-500 hover:bg-circuit-800 hover:text-gray-300'
            }`}
          >
            {item.icon}
            <div className="text-left">
              <div className="font-medium">{item.label}</div>
              <div className="text-[10px] opacity-70">{item.desc}</div>
            </div>
          </button>
        ))}
      </nav>

      <div className="p-4 border-t border-circuit-700">
        <div className="bg-circuit-800 rounded-lg p-3 border border-circuit-700">
          <div className="flex items-center gap-2 text-circuit-accent mb-2">
            <Cpu className="w-4 h-4" />
            <span className="text-xs font-bold uppercase">System Status</span>
          </div>
          <div className="space-y-1">
            <div className="flex justify-between text-[10px] text-gray-400">
              <span>Core</span>
              <span className="text-green-500">Online</span>
            </div>
            <div className="flex justify-between text-[10px] text-gray-400">
              <span>Vision</span>
              <span className="text-green-500">Active</span>
            </div>
            <div className="flex justify-between text-[10px] text-gray-400">
              <span>Database</span>
              <span className="text-green-500">Connected</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
