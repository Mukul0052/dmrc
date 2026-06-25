'use client';

import { useEffect, useState } from 'react';
import { Wrench } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface ChemicalProduct {
  id: number;
  ChemicalName: string;
  MeasuringUnit: string;
  QtyAgreement: number;
  MonthyQuantity: number;
  DailyUtilize: number;
}

interface ChemicalUtilize {
  id: number;
  Line: number;
  Station: string;
  ChemicalName: string;
  VendorName: string;
  Quantity: number;
  MeasuringUnit: string;
  Date: string;
}

interface MachineryProduct {
  id: number;
  MachineryName: string;
  NumberOfDay: number;
  Station: string;
}

interface MachineryUtilize {
  id: number;
  MachineryName: string;
  BrandReq: string;
  Station: string;
  Date: string;
}

export default function ResourcesPage() {
  const [products, setProducts] = useState<ChemicalProduct[]>([]);
  const [utilization, setUtilization] = useState<ChemicalUtilize[]>([]);
  const [machinery, setMachinery] = useState<MachineryProduct[]>([]);
  const [machineryUsage, setMachineryUsage] = useState<MachineryUtilize[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeSubTab, setActiveSubTab] = useState<'chemicals' | 'machinery'>('chemicals');

  useEffect(() => {
    fetch('/api/resources')
      .then((res) => res.json())
      .then((data) => {
        setProducts(data.products || []);
        setUtilization(data.utilization || []);
        setMachinery(data.machinery || []);
        setMachineryUsage(data.machineryUsage || []);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent"></div>
        <span className="ml-3 text-gray-600 font-medium">Loading Resource Inventory...</span>
      </div>
    );
  }

  // Prepping chart data for Chemical Agreement vs Monthly limits
  const chartData = products.slice(0, 8).map((p) => ({
    name: p.ChemicalName.length > 15 ? p.ChemicalName.substring(0, 15) + '...' : p.ChemicalName,
    Agreement: Number(p.QtyAgreement || 0),
    MonthlyLimit: Number(p.MonthyQuantity || 0),
  }));

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Chemicals & Machinery</h1>
        <p className="text-gray-500 mt-1">Monitor chemical consumable stock levels, agreement quotas, and machinery allocation status.</p>
      </div>

      {/* Sub tabs selection */}
      <div className="flex border-b border-gray-200">
        <button
          onClick={() => setActiveSubTab('chemicals')}
          className={`pb-4 px-6 font-semibold text-sm transition-all border-b-2 ${
            activeSubTab === 'chemicals'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-gray-400 hover:text-gray-600'
          }`}
        >
          Chemical Inventory & Consumption
        </button>
        <button
          onClick={() => setActiveSubTab('machinery')}
          className={`pb-4 px-6 font-semibold text-sm transition-all border-b-2 ${
            activeSubTab === 'machinery'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-gray-400 hover:text-gray-600'
          }`}
        >
          Machinery Stock & Deployment
        </button>
      </div>

      {activeSubTab === 'chemicals' && (
        <div className="space-y-8">
          {/* Chart & Summary */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
              <h3 className="text-lg font-bold text-gray-800 mb-6">Chemical Limits comparison</h3>
              <div className="h-72 w-full">
                {chartData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F3F4F6" />
                      <XAxis dataKey="name" stroke="#9CA3AF" fontSize={11} tickLine={false} />
                      <YAxis stroke="#9CA3AF" fontSize={11} tickLine={false} />
                      <Tooltip />
                      <Legend verticalAlign="top" height={36} iconType="circle" />
                      <Bar dataKey="Agreement" fill="#4F46E5" radius={[4, 4, 0, 0]} name="Agreement Quota" />
                      <Bar dataKey="MonthlyLimit" fill="#06B6D4" radius={[4, 4, 0, 0]} name="Monthly Quota" />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex h-full items-center justify-center text-gray-400">
                    No chemical limits data to display
                  </div>
                )}
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
              <h3 className="text-lg font-bold text-gray-800 mb-4">Chemical List ({products.length})</h3>
              <div className="space-y-4 max-h-[300px] overflow-y-auto pr-1">
                {products.map((item) => (
                  <div key={item.id} className="p-3 border border-gray-100 rounded-xl hover:bg-gray-50 transition">
                    <div className="flex justify-between items-start">
                      <p className="font-semibold text-gray-800 text-sm truncate max-w-[180px]">{item.ChemicalName}</p>
                      <span className="text-xs font-semibold px-2 py-0.5 bg-indigo-50 text-indigo-700 rounded-lg">
                        {item.MeasuringUnit}
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-2 mt-3 text-center">
                      <div className="bg-gray-50 p-1.5 rounded-lg">
                        <span className="text-[10px] text-gray-400 uppercase font-bold block">Agreement</span>
                        <span className="text-xs font-semibold text-gray-700">{item.QtyAgreement}</span>
                      </div>
                      <div className="bg-gray-50 p-1.5 rounded-lg">
                        <span className="text-[10px] text-gray-400 uppercase font-bold block">Monthly</span>
                        <span className="text-xs font-semibold text-gray-700">{item.MonthyQuantity}</span>
                      </div>
                      <div className="bg-gray-50 p-1.5 rounded-lg">
                        <span className="text-[10px] text-gray-400 uppercase font-bold block">Daily</span>
                        <span className="text-xs font-semibold text-gray-700">{item.DailyUtilize}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Utilization Table */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-gray-50">
              <h3 className="font-bold text-lg text-gray-800">Recent Chemical Consumption Logs</h3>
              <p className="text-sm text-gray-400 mt-1">Logs of chemical deployment across Metro Line stations.</p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100">
                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Date</th>
                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Line No.</th>
                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Station Name</th>
                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Chemical Name</th>
                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider text-right">Quantity Consumed</th>
                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Vendor</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-gray-700">
                  {utilization.map((item) => (
                    <tr key={item.id} className="hover:bg-gray-50/50 transition">
                      <td className="px-6 py-4 text-sm text-gray-500">
                        {new Date(item.Date).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4">Line {item.Line}</td>
                      <td className="px-6 py-4 font-semibold text-gray-900">{item.Station}</td>
                      <td className="px-6 py-4 text-gray-600">{item.ChemicalName}</td>
                      <td className="px-6 py-4 text-right font-bold text-gray-900">
                        {item.Quantity} {item.MeasuringUnit}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500">{item.VendorName}</td>
                    </tr>
                  ))}
                  {utilization.length === 0 && (
                    <tr>
                      <td colSpan={6} className="text-center py-12 text-gray-400">
                        No chemical utilization history available.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeSubTab === 'machinery' && (
        <div className="space-y-8">
          {/* Machinery Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {machinery.map((item) => (
              <div key={item.id} className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition">
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-3">
                    <div className="p-3 bg-violet-50 text-violet-600 rounded-xl">
                      <Wrench size={20} className="block" />
                    </div>
                    <div>
                      <h4 className="font-bold text-gray-900 text-sm">{item.MachineryName}</h4>
                      <p className="text-xs text-gray-400 mt-0.5">Station: {item.Station || 'All'}</p>
                    </div>
                  </div>
                </div>
                <div className="mt-4 pt-4 border-t border-gray-50 flex justify-between items-center text-sm">
                  <span className="text-gray-400">Target Working Days:</span>
                  <span className="font-bold text-indigo-600 bg-indigo-50 px-2 py-1 rounded-lg">
                    {item.NumberOfDay} days
                  </span>
                </div>
              </div>
            ))}
            {machinery.length === 0 && (
              <div className="col-span-full text-center py-12 text-gray-400">
                No machinery products inventory found.
              </div>
            )}
          </div>

          {/* Machinery logs */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-gray-50">
              <h3 className="font-bold text-lg text-gray-800">Machinery Deployment Logs</h3>
              <p className="text-sm text-gray-400 mt-1">Live status of machinery deployment and brands used at stations.</p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100">
                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Date</th>
                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Machinery Name</th>
                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Station Name</th>
                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Required Brand</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-gray-700">
                  {machineryUsage.map((item) => (
                    <tr key={item.id} className="hover:bg-gray-50/50 transition">
                      <td className="px-6 py-4 text-sm text-gray-500">
                        {new Date(item.Date).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 font-semibold text-gray-900">{item.MachineryName}</td>
                      <td className="px-6 py-4 text-gray-600">{item.Station}</td>
                      <td className="px-6 py-4">
                        <span className="inline-flex px-2.5 py-1 text-xs font-semibold rounded-lg bg-emerald-50 text-emerald-700">
                          {item.BrandReq}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {machineryUsage.length === 0 && (
                    <tr>
                      <td colSpan={4} className="text-center py-12 text-gray-400">
                        No machinery utilization history available.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
