import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function GET() {
  try {
    const products = await query(
      'SELECT id, ChemicalName, MeasuringUnit, QtyAgreement, MonthyQuantity, DailyUtilize FROM chemical_product'
    );
    const utilization = await query(
      'SELECT id, Line, Station, ChemicalName, VendorName, Quantity, MeasuringUnit, Date FROM chemical_utilize ORDER BY Date DESC LIMIT 20'
    );
    const machinery = await query(
      'SELECT id, MachineryName, NumberOfDay, Station FROM machinery_product'
    );
    const machineryUsage = await query(
      'SELECT id, MachineryName, BrandReq, Station, Date FROM machinery_utilize ORDER BY Date DESC LIMIT 20'
    );
    return NextResponse.json({ products, utilization, machinery, machineryUsage });
  } catch (error: any) {
    console.error('Resources error:', error);
    return NextResponse.json({ error: 'Database error' }, { status: 500 });
  }
}
