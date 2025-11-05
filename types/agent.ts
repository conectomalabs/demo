export interface AgentSession {
  id: string;
  sessionId: string;
  timestamp: Date;
  duration?: number;
  status: 'running' | 'completed' | 'failed';
  subagentType?: string;
  description?: string;
  model?: string;
}

export interface AgentMetrics {
  tokenUsage: {
    input: number;
    output: number;
    total: number;
  };
  executionTime: number;
  toolCalls: number;
  tasksCompleted: number;
  tasksTotal: number;
}

export interface TodoItem {
  content: string;
  status: 'pending' | 'in_progress' | 'completed';
  activeForm: string;
}

export interface LogEntry {
  timestamp: string;
  type: 'user' | 'assistant' | 'system' | 'tool';
  content: string;
  toolName?: string;
  metadata?: Record<string, any>;
}

export interface AgentDetail extends AgentSession {
  metrics: AgentMetrics;
  todos: TodoItem[];
  logs: LogEntry[];
  githubActivity?: {
    commits: number;
    prs: number;
    issues: number;
  };
}
