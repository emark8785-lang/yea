
import React from 'react';
import { Play, Share2, Settings, Cpu, Code2 } from 'lucide-react';

interface HeaderProps {
  onRun: () => void;
  isExecuting: boolean;
}

const Header: React.FC<HeaderProps> = ({ onRun, isExecuting }) => {
  return (
    <header className="h-14 bg-[#1e293b] border-b border-[#334155] flex items-center justify-between px-6 shrink-0 z-10">
      <div className="flex items-center gap-3">
        <div className="bg-blue-600 p-1.5 rounded-lg">
          <Code2 className="text-white w-5 h-5" />
        </div>
        <div>
          <h1 className="text-slate-100 font-bold text-lg leading-tight">Gemini C++ Studio</h1>
          <p className="text-slate-400 text-xs font-medium">AI-Powered Development Environment</p>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <button 
          onClick={onRun}
          disabled={isExecuting}
          className={`flex items-center gap-2 px-4 py-2 rounded-md font-semibold text-sm transition-all shadow-lg active:scale-95 ${
            isExecuting 
              ? 'bg-slate-700 text-slate-400 cursor-not-allowed' 
              : 'bg-emerald-600 hover:bg-emerald-500 text-white'
          }`}
        >
          {isExecuting ? (
            <div className="animate-spin rounded-full h-4 w-4 border-2 border-white/30 border-t-white" />
          ) : (
            <Play className="w-4 h-4 fill-current" />
          )}
          {isExecuting ? 'Compiling...' : 'Run Code'}
        </button>

        <div className="h-6 w-px bg-slate-700" />

        <div className="flex items-center gap-2">
          <button className="p-2 text-slate-400 hover:text-slate-100 hover:bg-slate-800 rounded-md transition-colors">
            <Share2 className="w-4 h-4" />
          </button>
          <button className="p-2 text-slate-400 hover:text-slate-100 hover:bg-slate-800 rounded-md transition-colors">
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;
