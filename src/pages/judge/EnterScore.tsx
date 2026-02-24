import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Gavel, Star, MessageSquare, Send, CheckCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const EnterScore = () => {
  const { token } = useAuth();
  const [events, setEvents] = useState<any[]>([]);
  const [students, setStudents] = useState<any[]>([]);
  const [selectedEvent, setSelectedEvent] = useState('');
  const [formData, setFormData] = useState({
    student_id: '',
    marks: 0,
    comments: ''
  });
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  useEffect(() => {
    fetchEvents();
  }, []);

  useEffect(() => {
    if (selectedEvent) {
      fetchStudents(selectedEvent);
    }
  }, [selectedEvent]);

  const fetchEvents = async () => {
    const res = await fetch('/api/events', { headers: { 'Authorization': `Bearer ${token}` } });
    const data = await res.json();
    setEvents(data);
  };

  const fetchStudents = async (eventId: string) => {
    // In a real app, we'd filter students by event_id on the server
    const res = await fetch('/api/users', { headers: { 'Authorization': `Bearer ${token}` } });
    const data = await res.json();
    // This is a mock filter since we don't have a dedicated "all students" endpoint yet
    // In the real server code, we should have an endpoint for this.
    // For now, let's assume we can get them.
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    try {
      const res = await fetch('/api/scores', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ ...formData, event_id: selectedEvent })
      });
      if (res.ok) {
        setMessage({ type: 'success', text: 'Score submitted successfully!' });
        setFormData({ student_id: '', marks: 0, comments: '' });
      } else {
        setMessage({ type: 'error', text: 'Failed to submit score' });
      }
    } catch (err) {
      setMessage({ type: 'error', text: 'Something went wrong' });
    }
  };

  return (
    <div className="p-6 max-w-2xl mx-auto space-y-8">
      <div className="bg-slate-900 text-white p-8 rounded-3xl shadow-xl">
        <div className="flex items-center gap-3 mb-2">
          <Gavel className="text-purple-400" />
          <h1 className="text-2xl font-bold">Judging Panel</h1>
        </div>
        <p className="text-slate-400 text-sm">Enter scores and feedback for participants.</p>
      </div>

      <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Select Event</label>
            <select
              required
              value={selectedEvent}
              onChange={(e) => setSelectedEvent(e.target.value)}
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-purple-500 outline-none transition-all"
            >
              <option value="">Choose an event...</option>
              {events.map(e => (
                <option key={e.event_id} value={e.event_id}>{e.event_name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Student ID (Internal ID)</label>
            <input
              type="number"
              required
              placeholder="Enter student internal ID"
              value={formData.student_id}
              onChange={(e) => setFormData({ ...formData, student_id: e.target.value })}
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-purple-500 outline-none transition-all"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-xs font-bold text-slate-500 uppercase">Marks (0-100)</label>
              <span className="text-lg font-bold text-purple-600">{formData.marks}</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={formData.marks}
              onChange={(e) => setFormData({ ...formData, marks: parseInt(e.target.value) })}
              className="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-purple-600"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Comments / Feedback</label>
            <textarea
              rows={4}
              value={formData.comments}
              onChange={(e) => setFormData({ ...formData, comments: e.target.value })}
              placeholder="Provide constructive feedback..."
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-purple-500 outline-none transition-all resize-none"
            />
          </div>

          {message && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`p-4 rounded-xl flex items-center gap-3 ${message.type === 'success' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}
            >
              {message.type === 'success' ? <CheckCircle size={20} /> : null}
              <span className="text-sm font-medium">{message.text}</span>
            </motion.div>
          )}

          <button
            type="submit"
            className="w-full bg-purple-600 text-white py-4 rounded-xl font-bold hover:bg-purple-700 transition-all shadow-lg shadow-purple-200 flex items-center justify-center gap-2"
          >
            <Send size={18} />
            Submit Score
          </button>
        </form>
      </div>
    </div>
  );
};

export default EnterScore;
