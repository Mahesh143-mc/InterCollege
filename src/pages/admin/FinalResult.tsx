import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Trophy, Medal, Building2, User, Star } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const FinalResult = () => {
  const { token } = useAuth();
  const [events, setEvents] = useState<any[]>([]);
  const [selectedEvent, setSelectedEvent] = useState('');
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchEvents();
  }, []);

  useEffect(() => {
    if (selectedEvent) {
      fetchResults(selectedEvent);
    }
  }, [selectedEvent]);

  const fetchEvents = async () => {
    const res = await fetch('/api/events', { headers: { 'Authorization': `Bearer ${token}` } });
    const data = await res.json();
    setEvents(data);
  };

  const fetchResults = async (eventId: string) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/results/${eventId}`, { headers: { 'Authorization': `Bearer ${token}` } });
      const data = await res.json();
      setResults(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900">Final Results & Leaderboard</h1>
        <select
          value={selectedEvent}
          onChange={(e) => setSelectedEvent(e.target.value)}
          className="px-4 py-2 bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none shadow-sm"
        >
          <option value="">Select Event to View Results</option>
          {events.map(e => (
            <option key={e.event_id} value={e.event_id}>{e.event_name}</option>
          ))}
        </select>
      </div>

      {selectedEvent ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Top 3 Podium */}
          <div className="lg:col-span-1 space-y-4">
            <h2 className="text-sm font-bold text-slate-500 uppercase tracking-widest">Podium Finishers</h2>
            {results.slice(0, 3).map((res, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                className={`p-6 rounded-2xl shadow-sm border ${
                  i === 0 ? 'bg-yellow-50 border-yellow-200' : 
                  i === 1 ? 'bg-slate-50 border-slate-200' : 
                  'bg-orange-50 border-orange-200'
                }`}
              >
                <div className="flex items-center justify-between mb-4">
                  <Medal size={32} className={
                    i === 0 ? 'text-yellow-500' : 
                    i === 1 ? 'text-slate-400' : 
                    'text-orange-500'
                  } />
                  <span className="text-2xl font-black opacity-20">#0{i + 1}</span>
                </div>
                <h3 className="text-xl font-bold text-slate-800">{res.student_name}</h3>
                <p className="text-sm text-slate-500 flex items-center gap-1 mt-1">
                  <Building2 size={14} /> {res.college_name}
                </p>
                <div className="mt-4 flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Avg Score</span>
                  <span className="text-lg font-bold text-slate-900">{res.avg_score.toFixed(2)}</span>
                </div>
              </motion.div>
            ))}
            {results.length === 0 && !loading && (
              <div className="p-12 text-center text-slate-400 italic bg-white rounded-2xl border border-dashed border-slate-200">
                No scores submitted for this event yet.
              </div>
            )}
          </div>

          {/* Full Standings */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
              <div className="p-6 border-b border-slate-50 flex items-center justify-between">
                <h2 className="font-bold">Full Standings</h2>
                <Trophy size={20} className="text-yellow-500" />
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-slate-50 text-[10px] uppercase font-bold text-slate-500">
                    <tr>
                      <th className="px-6 py-3">Rank</th>
                      <th className="px-6 py-3">Participant</th>
                      <th className="px-6 py-3">College</th>
                      <th className="px-6 py-3 text-right">Score</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {results.map((res, i) => (
                      <tr key={i} className="hover:bg-slate-50 transition-colors">
                        <td className="px-6 py-4">
                          <span className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold ${
                            i < 3 ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-500'
                          }`}>
                            {i + 1}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-400">
                              <User size={16} />
                            </div>
                            <span className="text-sm font-bold text-slate-800">{res.student_name}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-xs text-slate-600">{res.college_name}</span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <span className="text-sm font-bold text-indigo-600">{res.avg_score.toFixed(2)}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="h-[60vh] flex flex-col items-center justify-center text-slate-400 space-y-4">
          <Trophy size={64} className="opacity-10" />
          <p className="text-lg font-medium">Select an event to view the leaderboard</p>
        </div>
      )}
    </div>
  );
};

export default FinalResult;
