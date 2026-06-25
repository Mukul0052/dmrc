import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function GET() {
  try {
    const stations = await query(
      'SELECT s.id, s.full_name, s.line, s.user_name FROM stationlogin s WHERE s.stn_status = 1 ORDER BY s.line, s.full_name'
    );
    return NextResponse.json({ stations });
  } catch (error: any) {
    console.error('Stations error:', error);
    return NextResponse.json({ error: 'Database error' }, { status: 500 });
  }
}
