
import React from 'react';
import { Terminal as TerminalIcon, Info, XCircle, ChevronUp, ChevronDown } from 'lucide-react';
import { ExecutionResult } from '../types';

interface TerminalProps {
  result: ExecutionResult | null;
  isExecuting: boolean;
  isMinimized: boolean;
  onToggle: () => void;
  onClear: () => void;
}

const Terminal: React.FC<TerminalProps> = ({ result, isExecuting, isMinimized, onToggle, onClear }) => {
  return (
    <div className={`flex flex-col bg-[#0f172a] border-t border-[#334155] ${isMinimized ? 'h-10' : 'h-64'}`}>
      <div className="flex items-center justify-between px-4 h-10 bg-[#1e293b] border-b border-[#334155] shrink-0 cursor-pointer" onClick={onToggle}>
        <div className="flex items-center gap-2">
          <TerminalIcon className="w-4 h-4 text-slate-400" />
          <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">Output</span>
          {isExecuting && <span className="text-xs text-blue-400 animate-pulse ml-2">Running...</span>}
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={(e) => { e.stopPropagation(); onClear(); }}
            className="text-[10px] text-slate-500 hover:text-slate-300 transition-colors uppercase tracking-widest font-bold"
          >
            Clear
          </button>
          {isMinimized ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
        </div>
      </div>

      {!isMinimized && (
        <div className="flex-1 overflow-auto p-4 font-mono text-sm">
          {!result && !isExecuting && (
            <div className="text-slate-600 italic">No output yet. Click "Run Code" to execute.</div>
          )}
          
          {isExecuting && (
            <div className="space-y-2">
              <div className="text-blue-400">Initializing C++ environment...</div>
              <div className="text-blue-400">Compiling with Gemini-LLVM 3.0...</div>
            </div>
          )}

          {result && (
            <div className="space-y-4">
              {result.stdout && (
                <div className="text-slate-100 whitespace-pre-wrap">{result.stdout}</div>
              )}
              {result.stderr && (
                <div className="text-rose-400 bg-rose-500/10 p-2 rounded border border-rose-500/20 whitespace-pre-wrap">
                  <div className="flex items-center gap-2 mb-1">
                    <XCircle className="w-3 h-3" />
                    <span className="font-bold">Execution Error</span>
                  </div>
                  {result.stderr}
                </div>
              )}
              {result.explanation && (
                <div className="text-indigo-300 bg-indigo-500/10 p-3 rounded border border-indigo-500/20">
                  <div className="flex items-center gap-2 mb-1">
                    <Info className="w-3 h-3" />
                    <span className="font-bold">AI Insight</span>
                  </div>
                  {result.explanation}
                </div>
              )}
              <div className="text-slate-500 border-t border-slate-800 pt-2 text-[10px]">
                Process finished with exit code {result.exitCode}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Terminal;
