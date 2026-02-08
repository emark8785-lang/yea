
import React, { useState, useEffect, useRef } from 'react';
import MonacoEditor, { OnMount, Monaco } from '@monaco-editor/react';
import Header from './components/Header';
import Terminal from './components/Terminal';
import { runCppCode, getCodeCompletions } from './services/gemini';
import { ExecutionResult } from './types';
import { FileCode, Layers, MessageSquare, Search, GitBranch } from 'lucide-react';

const DEFAULT_CODE = `#include <iostream>
#include <vector>
#include <string>

int main() {
    std::vector<std::string> greetings = {"Hello", "Bonjour", "Hola", "Ciao"};
    
    std::cout << "Gemini C++ Studio v1.0" << std::endl;
    std::cout << "-----------------------" << std::endl;
    
    for(const auto& greeting : greetings) {
        std::cout << greeting << ", Gemini!" << std::endl;
    }
    
    return 0;
}`;

const App: React.FC = () => {
  const [code, setCode] = useState(DEFAULT_CODE);
  const [isExecuting, setIsExecuting] = useState(false);
  const [result, setResult] = useState<ExecutionResult | null>(null);
  const [terminalMinimized, setTerminalMinimized] = useState(false);
  const editorRef = useRef<any>(null);
  const monacoRef = useRef<Monaco | null>(null);

  // Trigger editor layout when terminal size changes to prevent cursor misalignment
  useEffect(() => {
    if (editorRef.current) {
      setTimeout(() => editorRef.current.layout(), 50);
    }
  }, [terminalMinimized]);

  const handleEditorDidMount: OnMount = (editor, monaco) => {
    editorRef.current = editor;
    monacoRef.current = monaco;

    monaco.editor.defineTheme('gemini-dark', {
      base: 'vs-dark',
      inherit: true,
      rules: [
        { token: 'comment', foreground: '64748b', fontStyle: 'italic' },
        { token: 'keyword', foreground: 'fb7185', fontStyle: 'bold' },
        { token: 'string', foreground: '34d399' },
        { token: 'number', foreground: 'fbbf24' },
        { token: 'type', foreground: '60a5fa' },
      ],
      colors: {
        'editor.background': '#0f172a',
        'editor.lineHighlightBackground': '#1e293b',
        'editorCursor.foreground': '#60a5fa',
        'editor.selectionBackground': '#334155',
        'editorLineNumber.foreground': '#475569',
        'editorSuggestWidget.background': '#1e293b',
        'editorSuggestWidget.border': '#334155',
        'editorSuggestWidget.selectedBackground': '#334155',
        'editorSuggestWidget.highlightForeground': '#60a5fa',
      }
    });

    monaco.editor.setTheme('gemini-dark');

    // Register Gemini Autocomplete Provider
    monaco.languages.registerCompletionItemProvider('cpp', {
      triggerCharacters: ['.', '>', ':', ' '],
      provideCompletionItems: async (model, position) => {
        const word = model.getWordUntilPosition(position);
        const range = {
          startLineNumber: position.lineNumber,
          endLineNumber: position.lineNumber,
          startColumn: word.startColumn,
          endColumn: word.endColumn
        };

        const aiSuggestions = await getCodeCompletions(
          model.getValue(),
          position.lineNumber,
          position.column
        );

        const suggestions = aiSuggestions.map(item => {
          // Map string kinds to Monaco enum values
          let kind = monaco.languages.CompletionItemKind.Text;
          switch (item.kind) {
            case 'Method': kind = monaco.languages.CompletionItemKind.Method; break;
            case 'Function': kind = monaco.languages.CompletionItemKind.Function; break;
            case 'Variable': kind = monaco.languages.CompletionItemKind.Variable; break;
            case 'Class': kind = monaco.languages.CompletionItemKind.Class; break;
            case 'Keyword': kind = monaco.languages.CompletionItemKind.Keyword; break;
            case 'Snippet': kind = monaco.languages.CompletionItemKind.Snippet; break;
          }

          return {
            label: item.label,
            kind: kind,
            detail: item.detail,
            insertText: item.insertText,
            range: range,
            sortText: '0' + item.label, // Prioritize AI results
          };
        });

        return { suggestions };
      }
    });
  };

  const handleRun = async () => {
    setIsExecuting(true);
    setResult(null);
    try {
      const output = await runCppCode(code);
      setResult(output);
      if (terminalMinimized) setTerminalMinimized(false);
    } catch (error) {
      setResult({
        stdout: "",
        stderr: "Failed to communicate with execution server.",
        exitCode: 1
      });
    } finally {
      setIsExecuting(false);
    }
  };

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-[#0f172a] text-slate-200">
      <Header onRun={handleRun} isExecuting={isExecuting} />
      
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar Mini */}
        <aside className="w-14 bg-[#1e293b] border-r border-[#334155] flex flex-col items-center py-4 gap-6 shrink-0">
          <button className="text-slate-400 hover:text-blue-400 transition-colors p-2 bg-slate-800 rounded-lg">
            <FileCode className="w-6 h-6" />
          </button>
          <button className="text-slate-500 hover:text-slate-300 transition-colors">
            <Search className="w-5 h-5" />
          </button>
          <button className="text-slate-500 hover:text-slate-300 transition-colors">
            <GitBranch className="w-5 h-5" />
          </button>
          <div className="mt-auto flex flex-col gap-6 items-center">
             <button className="text-slate-500 hover:text-slate-300 transition-colors">
              <MessageSquare className="w-5 h-5" />
            </button>
            <button className="text-slate-500 hover:text-slate-300 transition-colors">
              <Layers className="w-5 h-5" />
            </button>
          </div>
        </aside>

        {/* Main Editor Section */}
        <main className="flex-1 flex flex-col min-w-0">
          <div className="h-8 bg-[#1e293b] border-b border-[#334155] flex items-center px-4 shrink-0">
             <div className="flex items-center gap-2 bg-[#0f172a] px-3 h-full border-t-2 border-blue-500 rounded-t-sm">
                <FileCode className="w-3 h-3 text-blue-400" />
                <span className="text-xs font-medium">main.cpp</span>
             </div>
          </div>
          
          <div className="flex-1 min-h-0 relative">
            <MonacoEditor
              height="100%"
              language="cpp"
              value={code}
              theme="gemini-dark"
              onChange={(value) => setCode(value || '')}
              onMount={handleEditorDidMount}
              options={{
                fontSize: 14,
                fontFamily: "'Fira Code', monospace",
                minimap: { enabled: true },
                scrollBeyondLastLine: false,
                automaticLayout: true,
                padding: { top: 16 },
                cursorSmoothCaretAnimation: "on",
                smoothScrolling: true,
                suggestOnTriggerCharacters: true,
                quickSuggestions: { 
                  other: true, 
                  comments: false, 
                  strings: true 
                },
                quickSuggestionsDelay: 10,
                wordBasedSuggestions: "off",
                fixedOverflowWidgets: true,
                renderLineHighlight: "all",
                cursorBlinking: "expand",
                mouseWheelZoom: true,
                lineNumbersMinChars: 3,
                glyphMargin: true,
                scrollbar: {
                  vertical: 'visible',
                  horizontal: 'visible',
                  useShadows: false,
                  verticalHasArrows: false,
                  horizontalHasArrows: false,
                  verticalScrollbarSize: 10,
                  horizontalScrollbarSize: 10,
                },
              }}
            />
          </div>

          <Terminal 
            result={result} 
            isExecuting={isExecuting} 
            isMinimized={terminalMinimized}
            onToggle={() => setTerminalMinimized(!terminalMinimized)}
            onClear={() => setResult(null)} 
          />
        </main>
      </div>
    </div>
  );
};

export default App;
