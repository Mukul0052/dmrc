import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import crypto from 'crypto';

export async function POST(req: NextRequest) {
  try {
    const { username, password } = await req.json();

    if (!username || !password) {
      return NextResponse.json({ message: 'Username and password are required' }, { status: 400 });
    }

    const md5Password = crypto.createHash('md5').update(password).digest('hex');

    // Check members table
    const members = await query(
      'SELECT member_id, firstname, login, profile FROM members WHERE login = ? AND (passwd = ? OR passwd = ?)',
      [username, password, md5Password]
    );

    if (members.length > 0) {
      const user = members[0] as any;
      return NextResponse.json({
        user: { id: user.member_id, name: user.firstname, username: user.login, role: user.profile, type: 'member' }
      });
    }

    // Check stationlogin table
    const stations = await query(
      'SELECT id, full_name, user_name, line FROM stationlogin WHERE user_name = ? AND user_pwd = ? AND stn_status = 1',
      [username, password]
    );

    if (stations.length > 0) {
      const station = stations[0] as any;
      return NextResponse.json({
        user: { id: station.id, name: station.full_name, username: station.user_name, role: 'station', line: station.line, type: 'station' }
      });
    }

    return NextResponse.json({ message: 'Invalid credentials' }, { status: 401 });
  } catch (error: any) {
    console.error('Login error:', error);
    return NextResponse.json({ message: 'Database connection error. Is MySQL running?' }, { status: 500 });
  }
}
