'use client';

import { useEffect, useState } from 'react';
import { Activity, CheckCircle, Clock, TrendingUp } from 'lucide-react';
import { MetricCard } from '@/components/dashboard/metric-card';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { AgentSession } from '@/types';
import { format } from 'date-fns';

interface AggregatedMetrics {
  totalSessions: number;
  completedSessions: number;
  runningSessions: number;
  successRate: number;
}

export default function DashboardPage() {
  const [metrics, setMetrics] = useState<AggregatedMetrics | null>(null);
  const [sessions, setSessions] = useState<AgentSession[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const [metricsRes, sessionsRes] = await Promise.all([
          fetch('/api/metrics'),
          fetch('/api/agents'),
        ]);

        const metricsData = await metricsRes.json();
        const sessionsData = await sessionsRes.json();

        setMetrics(metricsData);
        setSessions(sessionsData);
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen p-8">
        <div className="max-w-7xl mx-auto">
          <p className="text-gray-600 dark:text-gray-400">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-8 bg-gray-50 dark:bg-gray-900">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-gray-100">
            Claude Code Agent Monitor
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Monitor and analyze your Claude Code agent executions
          </p>
        </div>

        {/* Metrics Grid */}
        {metrics && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <MetricCard
              title="Total Sessions"
              value={metrics.totalSessions}
              icon={Activity}
              description="All agent runs"
            />
            <MetricCard
              title="Completed"
              value={metrics.completedSessions}
              icon={CheckCircle}
              description="Successfully finished"
            />
            <MetricCard
              title="Running"
              value={metrics.runningSessions}
              icon={Clock}
              description="Currently active"
            />
            <MetricCard
              title="Success Rate"
              value={`${metrics.successRate.toFixed(1)}%`}
              icon={TrendingUp}
              description="Completion rate"
            />
          </div>
        )}

        {/* Recent Sessions */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Agent Sessions</CardTitle>
          </CardHeader>
          <CardContent>
            {sessions.length === 0 ? (
              <p className="text-gray-500 dark:text-gray-400">No sessions found</p>
            ) : (
              <div className="space-y-4">
                {sessions.slice(0, 10).map((session) => (
                  <Link
                    key={session.id}
                    href={`/agents/${session.id}`}
                    className="block p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3">
                          <h3 className="font-medium text-gray-900 dark:text-gray-100">
                            Session {session.id}
                          </h3>
                          <Badge
                            variant={
                              session.status === 'completed'
                                ? 'success'
                                : session.status === 'running'
                                ? 'warning'
                                : 'error'
                            }
                          >
                            {session.status}
                          </Badge>
                          {session.subagentType && (
                            <Badge variant="default">{session.subagentType}</Badge>
                          )}
                        </div>
                        {session.description && (
                          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                            {session.description}
                          </p>
                        )}
                      </div>
                      <div className="text-sm text-gray-500 dark:text-gray-400">
                        {format(new Date(session.timestamp), 'MMM d, yyyy h:mm a')}
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
