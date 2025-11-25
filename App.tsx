import React, { useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { ChatArea } from './components/ChatArea';
import { SchematicFinder } from './components/SchematicFinder';
import { AppMode } from './types';

const App: React.FC = () => {
  const [mode, setMode] = useState<AppMode>(AppMode.DIAGNOSTIC_CHAT);

  return (
    <div className="flex h-screen w-full bg-circuit-900 text-gray-100 font-sans overflow-hidden selection:bg-circuit-accent selection:text-black">
      <Sidebar currentMode={mode} setMode={setMode} />
      
      <main className="flex-1 relative flex flex-col h-full">
        {mode === AppMode.DIAGNOSTIC_CHAT && <ChatArea />}
        {mode === AppMode.SCHEMATIC_SEARCH && <SchematicFinder />}
      </main>
      
      {/* Background texture overlay for "tech" feel */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.02]" 
           style={{ 
             backgroundImage: `radial-gradient(#22d3ee 1px, transparent 1px)`, 
             backgroundSize: '24px 24px' 
           }} 
      />
    </div>
  );
};

export default App;
