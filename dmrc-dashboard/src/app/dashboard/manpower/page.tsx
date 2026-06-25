'use client';

import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';

interface ProposedItem {
  id: number;
  Date: string;
  Day: string;
  StationName: string;
  Agency: string;
  Shift: string;
  Manpower: string;
  Person: number;
}

interface SanctionedItem {
  id: number;
  Agency: string;
  Date: string;
  Manpower: string;
  Person: number;
  Shift: string;
  StationName: string;
}

export default function ManpowerPage() {
  const [proposed, setProposed] = useState<ProposedItem[]>([]);
  const [sanctioned, setSanctioned] = useState<SanctionedItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedShift, setSelectedShift] = useState('All');
  const [activeTab, setActiveTab] = useState<'compare' | 'proposed' | 'sanctioned'>('compare');

  useEffect(() => {
    fetch('/api/manpower')
      .then((res) => res.json())
      .then((data) => {
        setProposed(data.proposed || []);
        setSanctioned(data.sanctioned || []);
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
        <span className="ml-3 text-gray-600 font-medium">Loading Manpower Logs...</span>
      </div>
    );
  }

  // Filter functions
  const filterProposed = proposed.filter((item) => {
    const matchesSearch = item.StationName?.toLowerCase().includes(search.toLowerCase()) || 
                          item.Agency?.toLowerCase().includes(search.toLowerCase());
    const matchesShift = selectedShift === 'All' || item.Shift === selectedShift;
    return matchesSearch && matchesShift;
  });

  const filterSanctioned = sanctioned.filter((item) => {
    const matchesSearch = item.StationName?.toLowerCase().includes(search.toLowerCase()) || 
                          item.Agency?.toLowerCase().includes(search.toLowerCase());
    const matchesShift = selectedShift === 'All' || item.Shift === selectedShift;
    return matchesSearch && matchesShift;
  });

  // Calculate comparison key list of stations/shifts
  const stationMap: Record<string, { station: string; shift: string; proposed: number; sanctioned: number; agency: string }> = {};

  proposed.forEach((p) => {
    const key = `${p.StationName}_${p.Shift}`;
    if (!stationMap[key]) {
      stationMap[key] = { station: p.StationName, shift: p.Shift, proposed: 0, sanctioned: 0, agency: p.Agency };
    }
    stationMap[key].proposed += Number(p.Person || 0);
  });

  sanctioned.forEach((s) => {
    const key = `${s.StationName}_${s.Shift}`;
    if (!stationMap[key]) {
      stationMap[key] = { station: s.StationName, shift: s.Shift, proposed: 0, sanctioned: 0, agency: s.Agency };
    }
    stationMap[key].sanctioned += Number(s.Person || 0);
  });

  const compareData = Object.values(stationMap).filter((item) => {
    return item.station?.toLowerCase().includes(search.toLowerCase()) && 
           (selectedShift === 'All' || item.shift === selectedShift);
  });

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Manpower Management</h1>
          <p className="text-gray-500 mt-1">Review deployment rates, compare proposed vs sanctioned duties, and check deficit warnings.</p>
        </div>
      </div>

      {/* Tabs and Controls */}
      <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex gap-2">
          <button
            onClick={() => setActiveTab('compare')}
            className={`px-4 py-2 text-sm font-semibold rounded-xl transition ${
              activeTab === 'compare' ? 'bg-indigo-600 text-white shadow-sm' : 'text-gray-600 hover:bg-gray-50'
            }`}
          >
            Proposed vs Sanctioned
          </button>
          <button
            onClick={() => setActiveTab('proposed')}
            className={`px-4 py-2 text-sm font-semibold rounded-xl transition ${
              activeTab === 'proposed' ? 'bg-indigo-600 text-white shadow-sm' : 'text-gray-600 hover:bg-gray-50'
            }`}
          >
            Proposed Logs
          </button>
          <button
            onClick={() => setActiveTab('sanctioned')}
            className={`px-4 py-2 text-sm font-semibold rounded-xl transition ${
              activeTab === 'sanctioned' ? 'bg-indigo-600 text-white shadow-sm' : 'text-gray-600 hover:bg-gray-50'
            }`}
          >
            Sanctioned Logs
          </button>
        </div>

        <div className="flex flex-1 md:max-w-md gap-2">
          {/* Search bar */}
          <div className="relative flex-1">
            <Search className="text-gray-400 absolute left-3 top-2.5" size={18} />
            <input
              type="text"
              placeholder="Search station or agency..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 text-sm rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-gray-800"
            />
          </div>

          {/* Shift selector */}
          <select
            value={selectedShift}
            onChange={(e) => setSelectedShift(e.target.value)}
            className="px-3 py-2 text-sm rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-800"
          >
            <option value="All">All Shifts</option>
            <option value="A">Shift A</option>
            <option value="B">Shift B</option>
            <option value="C">Shift C</option>
            <option value="General">General</option>
          </select>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        {activeTab === 'compare' && (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Station Name</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Shift</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Agency</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider text-center">Proposed Count</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider text-center">Sanctioned Count</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider text-center">Disparity</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-gray-700">
                {compareData.map((item, idx) => {
                  const diff = item.proposed - item.sanctioned;
                  const isUnderstaffed = diff < 0;
                  const isOk = diff === 0;

                  return (
                    <tr key={idx} className="hover:bg-gray-50/50 transition duration-150">
                      <td className="px-6 py-4 font-semibold text-gray-900">{item.station || 'N/A'}</td>
                      <td className="px-6 py-4">
                        <span className="inline-flex px-2.5 py-1 text-xs font-semibold rounded-lg bg-indigo-50 text-indigo-700">
                          {item.shift}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-gray-500">{item.agency || 'N/A'}</td>
                      <td className="px-6 py-4 text-center font-semibold text-gray-800">{item.proposed}</td>
                      <td className="px-6 py-4 text-center font-semibold text-gray-800">{item.sanctioned}</td>
                      <td className={`px-6 py-4 text-center font-bold ${isUnderstaffed ? 'text-rose-600' : isOk ? 'text-emerald-600' : 'text-blue-600'}`}>
                        {diff > 0 ? `+${diff}` : diff}
                      </td>
                      <td className="px-6 py-4">
                        {isUnderstaffed ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-100">
                            <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse"></span> Deficit
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-100">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> Adequate
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
                {compareData.length === 0 && (
                  <tr>
                    <td colSpan={7} className="text-center py-12 text-gray-400">
                      No records found matching search filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'proposed' && (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Date</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Station</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Agency</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Shift</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Category</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider text-center">Persons Logged</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-gray-700">
                {filterProposed.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50/50 transition">
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {new Date(item.Date).toLocaleDateString()} ({item.Day})
                    </td>
                    <td className="px-6 py-4 font-semibold text-gray-900">{item.StationName}</td>
                    <td className="px-6 py-4 text-gray-600">{item.Agency}</td>
                    <td className="px-6 py-4">
                      <span className="inline-flex px-2.5 py-1 text-xs font-semibold rounded-lg bg-gray-100 text-gray-700">
                        {item.Shift}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-gray-500">{item.Manpower}</td>
                    <td className="px-6 py-4 text-center font-bold text-gray-900">{item.Person}</td>
                  </tr>
                ))}
                {filterProposed.length === 0 && (
                  <tr>
                    <td colSpan={6} className="text-center py-12 text-gray-400">
                      No proposed logs found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'sanctioned' && (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Date</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Station</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Agency</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Shift</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Category</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider text-center">Sanctioned Persons</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-gray-700">
                {filterSanctioned.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50/50 transition">
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {new Date(item.Date).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 font-semibold text-gray-900">{item.StationName}</td>
                    <td className="px-6 py-4 text-gray-600">{item.Agency}</td>
                    <td className="px-6 py-4">
                      <span className="inline-flex px-2.5 py-1 text-xs font-semibold rounded-lg bg-emerald-50 text-emerald-700">
                        {item.Shift}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-gray-500">{item.Manpower}</td>
                    <td className="px-6 py-4 text-center font-bold text-gray-900">{item.Person}</td>
                  </tr>
                ))}
                {filterSanctioned.length === 0 && (
                  <tr>
                    <td colSpan={6} className="text-center py-12 text-gray-400">
                      No sanctioned logs found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
