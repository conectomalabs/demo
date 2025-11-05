import { NextResponse } from 'next/server';
import {
  getRecentCommits,
  getRecentPullRequests,
  getRecentIssues,
} from '@/lib/github/client';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type') || 'commits';
    const limit = parseInt(searchParams.get('limit') || '10');

    let data;

    switch (type) {
      case 'commits':
        data = await getRecentCommits(limit);
        break;
      case 'pulls':
        data = await getRecentPullRequests('all', limit);
        break;
      case 'issues':
        data = await getRecentIssues('all', limit);
        break;
      default:
        return NextResponse.json(
          { error: 'Invalid type parameter' },
          { status: 400 }
        );
    }

    return NextResponse.json(data);
  } catch (error) {
    console.error('Error fetching GitHub data:', error);
    return NextResponse.json(
      { error: 'Failed to fetch GitHub data' },
      { status: 500 }
    );
  }
}
