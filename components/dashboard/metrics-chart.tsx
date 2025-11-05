'use client';

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';

interface MetricsData {
  name: string;
  tokens: number;
  toolCalls: number;
  tasks: number;
}

interface MetricsChartProps {
  data: MetricsData[];
}

export function MetricsChart({ data }: MetricsChartProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Performance Metrics</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="tokens" fill="#3b82f6" name="Tokens" />
            <Bar dataKey="toolCalls" fill="#10b981" name="Tool Calls" />
            <Bar dataKey="tasks" fill="#f59e0b" name="Tasks" />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
