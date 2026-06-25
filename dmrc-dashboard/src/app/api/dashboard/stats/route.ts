import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const station = searchParams.get('station');
    const line = searchParams.get('line');

    let membersQuery = 'SELECT COUNT(*) as count FROM members';
    let membersParams: any[] = [];
    if (line) {
      membersQuery += ' WHERE assigned_line = ?';
      membersParams.push(line);
    }

    let stationloginsQuery = 'SELECT COUNT(*) as count FROM stationlogin WHERE stn_status = 1';
    let stationloginsParams: any[] = [];
    if (station) {
      stationloginsQuery += ' AND full_name = ?';
      stationloginsParams.push(station);
    } else if (line) {
      stationloginsQuery += ' AND line = ?';
      stationloginsParams.push(line);
    }

    let chemicalsQuery = 'SELECT COUNT(*) as count FROM chemical_utilize';
    let chemicalsParams: any[] = [];
    if (station) {
      chemicalsQuery += ' WHERE Station = ?';
      chemicalsParams.push(station);
    }

    let pestQuery = 'SELECT COUNT(*) as count FROM pest_control';
    let pestParams: any[] = [];
    if (station) {
      pestQuery += ' WHERE Station = ?';
      pestParams.push(station);
    }

    let shiftQuery = 'SELECT COUNT(*) as count FROM shift_activity';
    let shiftParams: any[] = [];
    if (station) {
      shiftQuery += ' WHERE Station = ?';
      shiftParams.push(station);
    }

    let machineryQuery = 'SELECT COUNT(*) as count FROM machinery_utilize';
    let machineryParams: any[] = [];
    if (station) {
      machineryQuery += ' WHERE Station = ?';
      machineryParams.push(station);
    }

    const [members] = await query(membersQuery, membersParams);
    const [stationlogins] = await query(stationloginsQuery, stationloginsParams);
    const [chemicals] = await query(chemicalsQuery, chemicalsParams);
    const [pestAlerts] = await query(pestQuery, pestParams);
    const [shiftActivities] = await query(shiftQuery, shiftParams);
    const [machinery] = await query(machineryQuery, machineryParams);

    // Manpower chart data
    let proposedQuery = 'SELECT StationName, SUM(Person) as total FROM manpower_proposed WHERE StationName IS NOT NULL';
    let proposedParams: any[] = [];
    if (station) {
      proposedQuery += ' AND StationName = ?';
      proposedParams.push(station);
    }
    proposedQuery += ' GROUP BY StationName LIMIT 10';

    let sanctionedQuery = 'SELECT StationName, SUM(Person) as total FROM manpower_sanctioned WHERE StationName IS NOT NULL AND StationName != ""';
    let sanctionedParams: any[] = [];
    if (station) {
      sanctionedQuery += ' AND StationName = ?';
      sanctionedParams.push(station);
    }
    sanctionedQuery += ' GROUP BY StationName LIMIT 10';

    const proposed = await query(proposedQuery, proposedParams);
    const sanctioned = await query(sanctionedQuery, sanctionedParams);

    // Recent activities
    let recentQuery = 'SELECT Activity, Station, Date, WeightPercentage FROM shift_activity';
    let recentParams: any[] = [];
    if (station) {
      recentQuery += ' WHERE Station = ?';
      recentParams.push(station);
    }
    recentQuery += ' ORDER BY CreatedAt DESC LIMIT 5';

    const recentActivities = await query(recentQuery, recentParams);

    return NextResponse.json({
      stats: {
        totalStaff: (members as any)[0]?.count || 0,
        activeStations: (stationlogins as any)[0]?.count || 0,
        chemicalsUsed: (chemicals as any)[0]?.count || 0,
        pestAlerts: (pestAlerts as any)[0]?.count || 0,
        shiftActivities: (shiftActivities as any)[0]?.count || 0,
        machineryLogs: (machinery as any)[0]?.count || 0,
      },
      manpowerChart: { proposed, sanctioned },
      recentActivities,
    });
  } catch (error: any) {
    console.error('Stats error:', error);
    return NextResponse.json({ error: 'Database error' }, { status: 500 });
  }
}
