'use client';

import { useEffect, useState } from 'react';
import { Train, Bug } from 'lucide-react';

interface Station {
  id: number;
  full_name: string;
  line: string;
  user_name: string;
}

interface Activity {
  id: number;
  Activity: string;
  WeightPercentage: number;
  Date: string;
  Shift: string;
  Station: string;
}

interface PestLog {
  id: number;
  Date: string;
  Station: string;
  PestType: string;
  Severity: string;
  Agency: string;
  Remarks: string;
}

export default function StationPage() {
  const [user, setUser] = useState<any>(null);
  const [stations, setStations] = useState<Station[]>([]);
  const [selectedStation, setSelectedStation] = useState<string>('');
  const [activities, setActivities] = useState<Activity[]>([]);
  const [pestLogs, setPestLogs] = useState<PestLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [stationLoading, setStationLoading] = useState(false);

  useEffect(() => {
    // Get user details
    const userData = localStorage.getItem('dmrc_user');
    let currentUser = null;
    if (userData) {
      currentUser = JSON.parse(userData);
      setUser(currentUser);
    }

    // Fetch station list
    fetch('/api/stations')
      .then((res) => res.json())
      .then((data) => {
        const list = data.stations || [];
        setStations(list);
        if (currentUser && currentUser.type === 'station') {
          setSelectedStation(currentUser.name);
        } else if (list.length > 0) {
          setSelectedStation(list[0].full_name);
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    if (!selectedStation) return;
    setStationLoading(true);

    // Fetch activities and pest logs and filter them
    fetch('/api/reports')
      .then((res) => res.json())
      .then((data) => {
        const filteredActivities = (data.activities || []).filter(
          (act: Activity) => act.Station?.toLowerCase() === selectedStation.toLowerCase()
        );
        const filteredPest = (data.pestControl || []).filter(
          (pest: PestLog) => {
            // Some stations in pest log might be stored as station ID or Name
            const stationMatch = stations.find(s => s.full_name.toLowerCase() === selectedStation.toLowerCase());
            return pest.Station?.toLowerCase() === selectedStation.toLowerCase() || 
                   pest.Station === String(stationMatch?.id);
          }
        );
        setActivities(filteredActivities);
        setPestLogs(filteredPest);
        setStationLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setStationLoading(false);
      });
  }, [selectedStation, stations]);

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent"></div>
        <span className="ml-3 text-gray-600 font-medium">Loading Station View...</span>
      </div>
    );
  }

  const activeStationDetails = stations.find(s => s.full_name === selectedStation);

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Station View</h1>
          <p className="text-gray-500 mt-1">Deep-dive into activities, logs, and inspections for any DMRC station.</p>
        </div>

        {/* Station Selector */}
        {user?.type !== 'station' && (
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-gray-500">Select Station:</span>
            <select
              value={selectedStation}
              onChange={(e) => setSelectedStation(e.target.value)}
              className="px-4 py-2 bg-white text-sm font-semibold text-gray-700 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {stations.map((stn) => (
                <option key={stn.id} value={stn.full_name}>
                  {stn.full_name} ({stn.line})
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {activeStationDetails && (
        <div className="bg-gradient-to-r from-indigo-50 to-violet-50 p-6 rounded-2xl border border-indigo-100/50 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-white border border-indigo-100 flex items-center justify-center text-indigo-600">
              <Train size={24} className="text-indigo-600" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">{activeStationDetails.full_name}</h2>
              <p className="text-sm text-gray-500">Metro Line: {activeStationDetails.line} • Code: {activeStationDetails.user_name}</p>
            </div>
          </div>
          <div className="flex gap-2">
            <span className="px-3 py-1 bg-indigo-100 text-indigo-800 text-xs font-bold rounded-full">
              Status: Active
            </span>
          </div>
        </div>
      )}

      {stationLoading ? (
        <div className="flex h-64 items-center justify-center">
          <div className="h-6 w-6 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent"></div>
          <span className="ml-3 text-gray-500 text-sm">Fetching station reports...</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Shift completion */}
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-6">
            <div>
              <h3 className="text-lg font-bold text-gray-800">Shift Completion & Cleanliness</h3>
              <p className="text-sm text-gray-400 mt-0.5">Cleaning activities performance metric.</p>
            </div>

            <div className="space-y-4 max-h-[400px] overflow-y-auto pr-1">
              {activities.map((act) => (
                <div key={act.id} className="p-4 border border-gray-100 rounded-xl hover:bg-gray-50/50 transition">
                  <div className="flex justify-between items-start mb-2">
                    <p className="font-semibold text-gray-800 text-sm">{act.Activity}</p>
                    <span className="text-xs font-bold px-2 py-0.5 bg-indigo-50 text-indigo-700 rounded-lg">
                      Shift {act.Shift}
                    </span>
                  </div>
                  <div className="flex items-center gap-4 mt-3">
                    <div className="flex-1 bg-gray-100 h-2 rounded-full overflow-hidden">
                      <div
                        className="bg-indigo-600 h-full rounded-full transition-all duration-300"
                        style={{ width: `${act.WeightPercentage}%` }}
                      ></div>
                    </div>
                    <span className="text-xs font-bold text-gray-900">{act.WeightPercentage}%</span>
                  </div>
                  <p className="text-[11px] text-gray-400 mt-2">
                    Logged Date: {new Date(act.Date).toLocaleDateString()}
                  </p>
                </div>
              ))}
              {activities.length === 0 && (
                <div className="text-center py-12 text-gray-400 text-sm">
                  No shift activities logged for this station.
                </div>
              )}
            </div>
          </div>

          {/* Pest control logs */}
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-6">
            <div>
              <h3 className="text-lg font-bold text-gray-800">Pest Control Inspections</h3>
              <p className="text-sm text-gray-400 mt-0.5">Timeline of latest pest monitoring and sprays.</p>
            </div>

            <div className="space-y-4 max-h-[400px] overflow-y-auto pr-1">
              {pestLogs.map((pest) => (
                <div key={pest.id} className="p-4 border border-gray-100 rounded-xl hover:bg-gray-50/50 transition space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-semibold text-gray-800 flex items-center gap-1.5">
                      <Bug size={18} className="text-amber-500" />
                      {pest.PestType}
                    </span>
                    <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${
                      pest.Severity === 'High' 
                        ? 'bg-rose-50 text-rose-700 border-rose-100'
                        : pest.Severity === 'Medium'
                        ? 'bg-amber-50 text-amber-700 border-amber-100'
                        : 'bg-emerald-50 text-emerald-700 border-emerald-100'
                    }`}>
                      {pest.Severity} Severity
                    </span>
                  </div>
                  {pest.Remarks && <p className="text-xs text-gray-500">{pest.Remarks}</p>}
                  <div className="flex justify-between items-center text-[10px] text-gray-400 pt-1">
                    <span>Agency: {pest.Agency || 'N/A'}</span>
                    <span>Date: {new Date(pest.Date).toLocaleDateString()}</span>
                  </div>
                </div>
              ))}
              {pestLogs.length === 0 && (
                <div className="text-center py-12 text-gray-400 text-sm">
                  No pest control logs for this station.
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
