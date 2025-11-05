import { NextResponse } from 'next/server';
import { getAggregatedMetrics } from '@/lib/parsers/log-parser';

export async function GET() {
  try {
    const metrics = await getAggregatedMetrics();
    return NextResponse.json(metrics);
  } catch (error) {
    console.error('Error fetching metrics:', error);
    return NextResponse.json(
      { error: 'Failed to fetch metrics' },
      { status: 500 }
    );
  }
}
