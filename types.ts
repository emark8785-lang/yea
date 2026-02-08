
export interface CompletionItem {
  label: string;
  kind: 'Method' | 'Function' | 'Variable' | 'Class' | 'Keyword' | 'Snippet';
  detail: string;
  insertText: string;
}

export interface ExecutionResult {
  stdout: string;
  stderr: string;
  exitCode: number;
  explanation?: string;
}

export interface FileState {
  name: string;
  content: string;
  language: string;
}

export interface Message {
  role: 'user' | 'assistant';
  content: string;
}
