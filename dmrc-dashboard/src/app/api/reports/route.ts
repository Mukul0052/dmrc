import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function GET() {
  try {
    const activities = await query(
      'SELECT id, Activity, WeightPercentage, Date, Shift, Station FROM shift_activity ORDER BY Date DESC LIMIT 20'
    );
    const pestControl = await query(
      'SELECT id, Date, Station, PestType, Severity, Agency, Remarks FROM pest_control ORDER BY Date DESC LIMIT 20'
    );
    return NextResponse.json({ activities, pestControl });
  } catch (error: any) {
    console.error('Reports error:', error);
    return NextResponse.json({ error: 'Database error' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { type, ...data } = body;

    if (type === 'shift_activity') {
      await query(
        'INSERT INTO shift_activity (Activity, WeightPercentage, Date, Shift, Station, CreatedAt, CreatedBy, ip) VALUES (?, ?, ?, ?, ?, NOW(), ?, ?)',
        [data.activity, data.weightPercentage, data.date, data.shift, data.station, data.createdBy || '', '']
      );
    } else if (type === 'chemical_utilize') {
      await query(
        'INSERT INTO chemical_utilize (Line, Station, ChemicalName, VendorName, ContractName, Quantity, Date, CreatedAt, CreatedBy, UpdatedAt, UpdatedBy, ip) VALUES (?, ?, ?, ?, ?, ?, ?, NOW(), ?, NOW(), ?, ?)',
        [data.line || 0, data.station || '', data.chemicalName, data.vendorName || '', data.contractName || '', data.quantity, data.date, data.createdBy || '', '', '']
      );
    } else if (type === 'pest_control') {
      await query(
        'INSERT INTO pest_control (Date, Station, PestType, Severity, Agency, Remarks, CreatedAt, CreatedBy, UpdatedAt, UpdatedBy, Ip) VALUES (?, ?, ?, ?, ?, ?, NOW(), ?, NOW(), ?, ?)',
        [data.date, data.station || 0, data.pestType, data.severity, data.agency || '', data.remarks || '', data.createdBy || '', '', '']
      );
    }

    return NextResponse.json({ message: 'Report submitted successfully' });
  } catch (error: any) {
    console.error('Report submit error:', error);
    return NextResponse.json({ error: 'Failed to submit report' }, { status: 500 });
  }
}
