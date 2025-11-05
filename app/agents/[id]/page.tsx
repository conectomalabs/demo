'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Activity, Clock, CheckCircle } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { MetricCard } from '@/components/dashboard/metric-card';
import { AgentDetail } from '@/types';
import { format } from 'date-fns';

export default function AgentDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [agent, setAgent] = useState<AgentDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchAgent() {
      try {
        const res = await fetch(`/api/agents/${params.id}`);
        if (res.ok) {
          const data = await res.json();
          setAgent(data);
        }
      } catch (error) {
        console.error('Error fetching agent:', error);
      } finally {
        setLoading(false);
      }
    }

    fetchAgent();
  }, [params.id]);

  if (loading) {
    return (
      <div className="min-h-screen p-8 bg-gray-50 dark:bg-gray-900">
        <div className="max-w-7xl mx-auto">
          <p className="text-gray-600 dark:text-gray-400">Loading...</p>
        </div>
      </div>
    );
  }

  if (!agent) {
    return (
      <div className="min-h-screen p-8 bg-gray-50 dark:bg-gray-900">
        <div className="max-w-7xl mx-auto">
          <p className="text-gray-600 dark:text-gray-400">Agent not found</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-8 bg-gray-50 dark:bg-gray-900">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => router.push('/dashboard')}
            className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 mb-4"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Dashboard
          </button>

          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold text-gray-900 dark:text-gray-100">
                Session {agent.id}
              </h1>
              <p className="text-gray-600 dark:text-gray-400 mt-2">
                {format(new Date(agent.timestamp), 'MMMM d, yyyy - h:mm a')}
              </p>
            </div>
            <Badge
              variant={
                agent.status === 'completed'
                  ? 'success'
                  : agent.status === 'running'
                  ? 'warning'
                  : 'error'
              }
            >
              {agent.status}
            </Badge>
          </div>
        </div>

        {/* Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <MetricCard
            title="Tool Calls"
            value={agent.metrics.toolCalls}
            icon={Activity}
            description="Total tool invocations"
          />
          <MetricCard
            title="Token Usage"
            value={agent.metrics.tokenUsage.total.toLocaleString()}
            icon={Clock}
            description="Total tokens consumed"
          />
          <MetricCard
            title="Tasks Completed"
            value={`${agent.metrics.tasksCompleted}/${agent.metrics.tasksTotal}`}
            icon={CheckCircle}
            description="Task completion status"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Todo List */}
          <Card>
            <CardHeader>
              <CardTitle>Tasks</CardTitle>
            </CardHeader>
            <CardContent>
              {agent.todos.length === 0 ? (
                <p className="text-gray-500 dark:text-gray-400">No tasks tracked</p>
              ) : (
                <div className="space-y-3">
                  {agent.todos.map((todo, index) => (
                    <div
                      key={index}
                      className="flex items-start gap-3 p-3 border border-gray-200 dark:border-gray-700 rounded-lg"
                    >
                      <div className="mt-0.5">
                        {todo.status === 'completed' ? (
                          <CheckCircle className="w-5 h-5 text-green-500" />
                        ) : todo.status === 'in_progress' ? (
                          <Clock className="w-5 h-5 text-yellow-500" />
                        ) : (
                          <div className="w-5 h-5 border-2 border-gray-300 dark:border-gray-600 rounded-full" />
                        )}
                      </div>
                      <div className="flex-1">
                        <p
                          className={`text-sm ${
                            todo.status === 'completed'
                              ? 'line-through text-gray-500 dark:text-gray-400'
                              : 'text-gray-900 dark:text-gray-100'
                          }`}
                        >
                          {todo.content}
                        </p>
                        <Badge
                          variant={
                            todo.status === 'completed'
                              ? 'success'
                              : todo.status === 'in_progress'
                              ? 'warning'
                              : 'default'
                          }
                          className="mt-1"
                        >
                          {todo.status.replace('_', ' ')}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Logs */}
          <Card>
            <CardHeader>
              <CardTitle>Activity Log</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 max-h-[600px] overflow-y-auto">
                {agent.logs.length === 0 ? (
                  <p className="text-gray-500 dark:text-gray-400">No logs available</p>
                ) : (
                  agent.logs.map((log, index) => (
                    <div
                      key={index}
                      className="p-3 border border-gray-200 dark:border-gray-700 rounded-lg"
                    >
                      <div className="flex items-center justify-between mb-1">
                        <Badge variant={log.type === 'user' ? 'default' : 'success'}>
                          {log.type}
                        </Badge>
                        <span className="text-xs text-gray-500 dark:text-gray-400">
                          {format(new Date(log.timestamp), 'h:mm:ss a')}
                        </span>
                      </div>
                      <p className="text-sm text-gray-900 dark:text-gray-100 mt-2">
                        {log.content}
                      </p>
                      {log.toolName && (
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                          Tool: {log.toolName}
                        </p>
                      )}
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
