import { NextResponse } from 'next/server';
import { getSessionDetail } from '@/lib/parsers/log-parser';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const session = await getSessionDetail(id);

    if (!session) {
      return NextResponse.json(
        { error: 'Session not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(session);
  } catch (error) {
    console.error('Error fetching agent detail:', error);
    return NextResponse.json(
      { error: 'Failed to fetch agent detail' },
      { status: 500 }
    );
  }
}
