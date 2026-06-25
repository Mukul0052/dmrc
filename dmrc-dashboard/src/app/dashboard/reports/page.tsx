'use client';

import { useEffect, useState } from 'react';
import { CheckCircle2, AlertTriangle } from 'lucide-react';

interface Activity {
  id: number;
  Activity: string;
  WeightPercentage: number;
  Date: string;
  Shift: string;
  Station: string;
}

interface PestControl {
  id: number;
  Date: string;
  Station: string;
  PestType: string;
  Severity: string;
  Agency: string;
  Remarks: string;
}

export default function ReportsPage() {
  const [activeForm, setActiveForm] = useState<'shift' | 'chemical' | 'pest'>('shift');
  const [activities, setActivities] = useState<Activity[]>([]);
  const [pestControl, setPestControl] = useState<PestControl[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Form states
  const [shiftData, setShiftData] = useState({
    activity: '',
    weightPercentage: 100,
    date: new Date().toISOString().split('T')[0],
    shift: 'A',
    station: '',
  });

  const [chemicalData, setChemicalData] = useState({
    line: 1,
    station: '',
    chemicalName: '',
    vendorName: '',
    contractName: '',
    quantity: 1,
    date: new Date().toISOString().split('T')[0],
  });

  const [pestData, setPestData] = useState({
    date: new Date().toISOString().split('T')[0],
    station: '',
    pestType: 'Mosquitoes',
    severity: 'Low',
    agency: '',
    remarks: '',
  });

  const fetchLogs = () => {
    fetch('/api/reports')
      .then((res) => res.json())
      .then((data) => {
        setActivities(data.activities || []);
        setPestControl(data.pestControl || []);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  };

  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    fetchLogs();
    const userData = localStorage.getItem('dmrc_user');
    if (userData) {
      const parsedUser = JSON.parse(userData);
      setUser(parsedUser);
      if (parsedUser.type === 'station') {
        setShiftData(prev => ({ ...prev, station: parsedUser.name }));
        setChemicalData(prev => ({ ...prev, station: parsedUser.name }));
        setPestData(prev => ({ ...prev, station: parsedUser.name }));
      }
    }
  }, []);

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setSuccessMsg('');
    setErrorMsg('');

    let payload: any = { type: '' };
    let user = { username: 'admin' };
    try {
      const userData = localStorage.getItem('dmrc_user');
      if (userData) user = JSON.parse(userData);
    } catch (e) {}

    if (activeForm === 'shift') {
      payload = {
        type: 'shift_activity',
        ...shiftData,
        createdBy: user.username,
      };
    } else if (activeForm === 'chemical') {
      payload = {
        type: 'chemical_utilize',
        ...chemicalData,
        createdBy: user.username,
      };
    } else if (activeForm === 'pest') {
      payload = {
        type: 'pest_control',
        ...pestData,
        createdBy: user.username,
      };
    }

    try {
      const res = await fetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to submit report');

      setSuccessMsg('Report submitted successfully!');
      fetchLogs(); // refresh lists
      
      // Reset some fields
      if (activeForm === 'shift') {
        setShiftData(prev => ({ ...prev, activity: '', weightPercentage: 100 }));
      } else if (activeForm === 'chemical') {
        setChemicalData(prev => ({ ...prev, chemicalName: '', quantity: 1 }));
      } else if (activeForm === 'pest') {
        setPestData(prev => ({ ...prev, remarks: '' }));
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Server error occurred');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Reports & Data Entry</h1>
        <p className="text-gray-500 mt-1">Submit daily audits, log shift accomplishments, or record chemical utilization.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Form panel */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-6">
          <div className="flex border-b border-gray-100 pb-2 gap-2">
            <button
              onClick={() => { setActiveForm('shift'); setSuccessMsg(''); setErrorMsg(''); }}
              className={`px-4 py-2 text-sm font-semibold rounded-xl transition ${
                activeForm === 'shift' ? 'bg-indigo-50 text-indigo-700' : 'text-gray-500 hover:bg-gray-50'
              }`}
            >
              Log Shift Activity
            </button>
            <button
              onClick={() => { setActiveForm('chemical'); setSuccessMsg(''); setErrorMsg(''); }}
              className={`px-4 py-2 text-sm font-semibold rounded-xl transition ${
                activeForm === 'chemical' ? 'bg-indigo-50 text-indigo-700' : 'text-gray-500 hover:bg-gray-50'
              }`}
            >
              Log Chemical Usage
            </button>
            <button
              onClick={() => { setActiveForm('pest'); setSuccessMsg(''); setErrorMsg(''); }}
              className={`px-4 py-2 text-sm font-semibold rounded-xl transition ${
                activeForm === 'pest' ? 'bg-indigo-50 text-indigo-700' : 'text-gray-500 hover:bg-gray-50'
              }`}
            >
              Pest Control Report
            </button>
          </div>

          {successMsg && (
            <div className="p-4 bg-emerald-50 border border-emerald-100 text-emerald-800 rounded-xl text-sm font-semibold flex items-center gap-2">
              <CheckCircle2 size={18} className="text-emerald-500" />
              {successMsg}
            </div>
          )}

          {errorMsg && (
            <div className="p-4 bg-rose-50 border border-rose-100 text-rose-800 rounded-xl text-sm font-semibold flex items-center gap-2">
              <AlertTriangle size={18} className="text-rose-500" />
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleFormSubmit} className="space-y-4">
            {activeForm === 'shift' && (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Station Name</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Dwarka Sector 21"
                      value={shiftData.station}
                      onChange={(e) => setShiftData({ ...shiftData, station: e.target.value })}
                      disabled={user?.type === 'station'}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-800 disabled:bg-slate-50 disabled:text-slate-400 disabled:cursor-not-allowed"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Shift</label>
                    <select
                      value={shiftData.shift}
                      onChange={(e) => setShiftData({ ...shiftData, shift: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-800"
                    >
                      <option value="A">Shift A (Morning)</option>
                      <option value="B">Shift B (Evening)</option>
                      <option value="C">Shift C (Night)</option>
                      <option value="General">General</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Activity Description</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Track cleaning and platform sweeping"
                    value={shiftData.activity}
                    onChange={(e) => setShiftData({ ...shiftData, activity: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-800"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Completion Weight (%)</label>
                    <input
                      type="number"
                      required
                      min="0"
                      max="100"
                      value={shiftData.weightPercentage}
                      onChange={(e) => setShiftData({ ...shiftData, weightPercentage: Number(e.target.value) })}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-800"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Date</label>
                    <input
                      type="date"
                      required
                      value={shiftData.date}
                      onChange={(e) => setShiftData({ ...shiftData, date: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-800"
                    />
                  </div>
                </div>
              </>
            )}

            {activeForm === 'chemical' && (
              <>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Line Number</label>
                    <input
                      type="number"
                      required
                      value={chemicalData.line}
                      onChange={(e) => setChemicalData({ ...chemicalData, line: Number(e.target.value) })}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-800"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Station Name</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Noida City Centre"
                      value={chemicalData.station}
                      onChange={(e) => setChemicalData({ ...chemicalData, station: e.target.value })}
                      disabled={user?.type === 'station'}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-800 disabled:bg-slate-50 disabled:text-slate-400 disabled:cursor-not-allowed"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Chemical Name</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. TASKI R2"
                      value={chemicalData.chemicalName}
                      onChange={(e) => setChemicalData({ ...chemicalData, chemicalName: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-800"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Quantity</label>
                    <input
                      type="number"
                      required
                      min="1"
                      value={chemicalData.quantity}
                      onChange={(e) => setChemicalData({ ...chemicalData, quantity: Number(e.target.value) })}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-800"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Date</label>
                    <input
                      type="date"
                      required
                      value={chemicalData.date}
                      onChange={(e) => setChemicalData({ ...chemicalData, date: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-800"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Vendor Name</label>
                    <input
                      type="text"
                      placeholder="e.g. Diversey India"
                      value={chemicalData.vendorName}
                      onChange={(e) => setChemicalData({ ...chemicalData, vendorName: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-800"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Contract Name</label>
                    <input
                      type="text"
                      placeholder="e.g. DMRC-HK-2026"
                      value={chemicalData.contractName}
                      onChange={(e) => setChemicalData({ ...chemicalData, contractName: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-800"
                    />
                  </div>
                </div>
              </>
            )}

            {activeForm === 'pest' && (
              <>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Station Name</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Rajiv Chowk"
                      value={pestData.station}
                      onChange={(e) => setPestData({ ...pestData, station: e.target.value })}
                      disabled={user?.type === 'station'}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-800 disabled:bg-slate-50 disabled:text-slate-400 disabled:cursor-not-allowed"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Pest Type</label>
                    <select
                      value={pestData.pestType}
                      onChange={(e) => setPestData({ ...pestData, pestType: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-800"
                    >
                      <option value="Mosquitoes">Mosquitoes</option>
                      <option value="Rodents">Rodents / Rats</option>
                      <option value="Cockroaches">Cockroaches</option>
                      <option value="Termites">Termites</option>
                      <option value="Flies">Flies / Insects</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Severity</label>
                    <select
                      value={pestData.severity}
                      onChange={(e) => setPestData({ ...pestData, severity: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-800"
                    >
                      <option value="Low">Low</option>
                      <option value="Medium">Medium</option>
                      <option value="High">High / Critical</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Spraying Agency</label>
                    <input
                      type="text"
                      placeholder="e.g. Pest Control India"
                      value={pestData.agency}
                      onChange={(e) => setPestData({ ...pestData, agency: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-800"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Date of Sprayed</label>
                    <input
                      type="date"
                      required
                      value={pestData.date}
                      onChange={(e) => setPestData({ ...pestData, date: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-800"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Remarks / Details</label>
                  <textarea
                    rows={3}
                    placeholder="Describe infestation areas or details of treatment used..."
                    value={pestData.remarks}
                    onChange={(e) => setPestData({ ...pestData, remarks: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-800"
                  />
                </div>
              </>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm rounded-xl shadow-sm hover:shadow-md transition disabled:opacity-50"
            >
              {submitting ? 'Submitting Report...' : 'Submit Report'}
            </button>
          </form>
        </div>

        {/* History panel */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-6">
          <div>
            <h3 className="text-lg font-bold text-gray-800">Audit Submissions</h3>
            <p className="text-sm text-gray-400 mt-0.5">Timeline of recently filed audits.</p>
          </div>

          <div className="space-y-4 max-h-[480px] overflow-y-auto pr-1">
            {loading ? (
              <div className="text-center py-8 text-gray-400 text-sm">Loading logs...</div>
            ) : (
              <>
                {activities.slice(0, 5).map((act) => (
                  <div key={`act-${act.id}`} className="p-3 bg-gray-50 border border-gray-100 rounded-xl space-y-1">
                    <div className="flex justify-between items-start">
                      <span className="text-xs font-semibold px-2 py-0.5 bg-indigo-50 text-indigo-700 rounded-lg">Shift Audit</span>
                      <span className="text-[10px] text-gray-400">{new Date(act.Date).toLocaleDateString()}</span>
                    </div>
                    <p className="text-xs font-bold text-gray-800">{act.Activity}</p>
                    <p className="text-[10px] text-gray-500">Station: {act.Station} • Score: {act.WeightPercentage}%</p>
                  </div>
                ))}

                {pestControl.slice(0, 5).map((pest) => (
                  <div key={`pest-${pest.id}`} className="p-3 bg-gray-50 border border-gray-100 rounded-xl space-y-1">
                    <div className="flex justify-between items-start">
                      <span className="text-xs font-semibold px-2 py-0.5 bg-amber-50 text-amber-700 rounded-lg">Pest Control</span>
                      <span className="text-[10px] text-gray-400">{new Date(pest.Date).toLocaleDateString()}</span>
                    </div>
                    <p className="text-xs font-bold text-gray-800">{pest.PestType} ({pest.Severity} Severity)</p>
                    {pest.Remarks && <p className="text-[10px] text-gray-500 truncate">{pest.Remarks}</p>}
                  </div>
                ))}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
