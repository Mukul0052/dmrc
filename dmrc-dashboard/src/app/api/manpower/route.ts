import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function GET() {
  try {
    const proposed = await query(
      'SELECT id, Date, Day, StationName, Agency, Shift, Manpower, Person FROM manpower_proposed ORDER BY Date DESC LIMIT 50'
    );
    const sanctioned = await query(
      'SELECT id, Agency, Date, Manpower, Person, Shift, StationName FROM manpower_sanctioned ORDER BY Date DESC LIMIT 50'
    );
    return NextResponse.json({ proposed, sanctioned });
  } catch (error: any) {
    console.error('Manpower error:', error);
    return NextResponse.json({ error: 'Database error' }, { status: 500 });
  }
}
