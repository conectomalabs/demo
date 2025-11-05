import fs from 'fs/promises';
import path from 'path';
import { AgentSession, AgentDetail, AgentMetrics, TodoItem, LogEntry } from '@/types';

const LOGS_DIR = path.join(process.cwd(), '.claude/logs');

interface SessionMetadata {
  session_id: string;
  short_session_id: string;
  date: string;
  finalized_at?: string;
  stop_data?: {
    total_tokens: number;
    total_cost: number;
    stop_reason: string;
  };
}

interface ToolUseEvent {
  timestamp: string;
  session_id: string;
  tool_name: string;
  tool_input: any;
  permission_mode?: string;
}

interface UserPromptEvent {
  timestamp: string;
  session_id: string;
  prompt: string;
  permission_mode?: string;
}

/**
 * List all session directories from the logs archive
 */
export async function listSessions(): Promise<AgentSession[]> {
  try {
    const archivePath = path.join(LOGS_DIR, 'archive');
    const dates = await fs.readdir(archivePath);

    const sessions: AgentSession[] = [];

    for (const date of dates) {
      const datePath = path.join(archivePath, date);
      const stat = await fs.stat(datePath);

      if (!stat.isDirectory()) continue;

      const sessionDirs = await fs.readdir(datePath);

      for (const sessionDir of sessionDirs) {
        if (!sessionDir.startsWith('session-')) continue;

        const sessionPath = path.join(datePath, sessionDir);
        const metadata = await parseSessionMetadata(sessionPath);

        if (metadata) {
          sessions.push({
            id: metadata.short_session_id,
            sessionId: metadata.session_id,
            timestamp: new Date(metadata.date),
            status: metadata.stop_data ? 'completed' : 'running',
          });
        }
      }
    }

    // Sort by timestamp, most recent first
    sessions.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());

    return sessions;
  } catch (error) {
    console.error('Error listing sessions:', error);
    return [];
  }
}

/**
 * Parse session metadata from a session directory
 */
async function parseSessionMetadata(sessionPath: string): Promise<SessionMetadata | null> {
  try {
    const metadataPath = path.join(sessionPath, 'session_metadata.json');
    const content = await fs.readFile(metadataPath, 'utf-8');
    return JSON.parse(content);
  } catch (error) {
    return null;
  }
}

/**
 * Get detailed information about a specific session
 */
export async function getSessionDetail(sessionId: string): Promise<AgentDetail | null> {
  try {
    const sessionPath = await findSessionPath(sessionId);
    if (!sessionPath) return null;

    const metadata = await parseSessionMetadata(sessionPath);
    if (!metadata) return null;

    const [preToolEvents, postToolEvents, userPrompts] = await Promise.all([
      parseToolUseEvents(sessionPath, 'pre_tool_use.json'),
      parseToolUseEvents(sessionPath, 'post_tool_use.json'),
      parseUserPrompts(sessionPath),
    ]);

    const metrics = calculateMetrics(metadata, preToolEvents);
    const todos = extractTodos(preToolEvents);
    const logs = buildLogEntries(userPrompts, preToolEvents, postToolEvents);

    return {
      id: metadata.short_session_id,
      sessionId: metadata.session_id,
      timestamp: new Date(metadata.date),
      status: metadata.stop_data ? 'completed' : 'running',
      metrics,
      todos,
      logs,
    };
  } catch (error) {
    console.error('Error getting session detail:', error);
    return null;
  }
}

/**
 * Find the filesystem path for a session ID
 */
async function findSessionPath(sessionId: string): Promise<string | null> {
  try {
    const archivePath = path.join(LOGS_DIR, 'archive');
    const dates = await fs.readdir(archivePath);

    for (const date of dates) {
      const sessionPath = path.join(archivePath, date, `session-${sessionId}`);
      try {
        await fs.access(sessionPath);
        return sessionPath;
      } catch {
        // Session not in this date directory
      }
    }

    return null;
  } catch (error) {
    return null;
  }
}

/**
 * Parse tool use events (pre or post)
 */
async function parseToolUseEvents(sessionPath: string, filename: string): Promise<ToolUseEvent[]> {
  try {
    const filePath = path.join(sessionPath, filename);
    const content = await fs.readFile(filePath, 'utf-8');
    return JSON.parse(content);
  } catch (error) {
    return [];
  }
}

/**
 * Parse user prompt events
 */
async function parseUserPrompts(sessionPath: string): Promise<UserPromptEvent[]> {
  try {
    const filePath = path.join(sessionPath, 'user_prompt_submit.json');
    const content = await fs.readFile(filePath, 'utf-8');
    return JSON.parse(content);
  } catch (error) {
    return [];
  }
}

/**
 * Calculate metrics from session data
 */
function calculateMetrics(
  metadata: SessionMetadata,
  toolEvents: ToolUseEvent[]
): AgentMetrics {
  const tokenUsage = {
    input: 0,
    output: 0,
    total: metadata.stop_data?.total_tokens || 0,
  };

  const toolCalls = toolEvents.length;

  // Extract todo-related metrics
  const todoEvents = toolEvents.filter(e => e.tool_name === 'TodoWrite');
  let tasksCompleted = 0;
  let tasksTotal = 0;

  for (const event of todoEvents) {
    if (event.tool_input?.todos) {
      const todos = event.tool_input.todos;
      tasksTotal = todos.length;
      tasksCompleted = todos.filter((t: any) => t.status === 'completed').length;
    }
  }

  return {
    tokenUsage,
    executionTime: 0, // Could calculate from timestamps if needed
    toolCalls,
    tasksCompleted,
    tasksTotal,
  };
}

/**
 * Extract the most recent todo list from tool events
 */
function extractTodos(toolEvents: ToolUseEvent[]): TodoItem[] {
  // Find the most recent TodoWrite event
  const todoEvents = toolEvents.filter(e => e.tool_name === 'TodoWrite');

  if (todoEvents.length === 0) return [];

  const latestTodoEvent = todoEvents[todoEvents.length - 1];

  if (latestTodoEvent.tool_input?.todos) {
    return latestTodoEvent.tool_input.todos;
  }

  return [];
}

/**
 * Build a unified log entry timeline
 */
function buildLogEntries(
  userPrompts: UserPromptEvent[],
  preToolEvents: ToolUseEvent[],
  postToolEvents: ToolUseEvent[]
): LogEntry[] {
  const entries: LogEntry[] = [];

  // Add user prompts
  for (const prompt of userPrompts) {
    entries.push({
      timestamp: prompt.timestamp,
      type: 'user',
      content: prompt.prompt,
    });
  }

  // Add tool use events
  for (const event of preToolEvents) {
    entries.push({
      timestamp: event.timestamp,
      type: 'tool',
      content: `Tool: ${event.tool_name}`,
      toolName: event.tool_name,
      metadata: event.tool_input,
    });
  }

  // Sort by timestamp
  entries.sort((a, b) =>
    new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
  );

  return entries;
}

/**
 * Get aggregated metrics across all sessions
 */
export async function getAggregatedMetrics() {
  const sessions = await listSessions();

  let totalSessions = sessions.length;
  let completedSessions = sessions.filter(s => s.status === 'completed').length;
  let runningSessions = sessions.filter(s => s.status === 'running').length;

  return {
    totalSessions,
    completedSessions,
    runningSessions,
    successRate: totalSessions > 0 ? (completedSessions / totalSessions) * 100 : 0,
  };
}
