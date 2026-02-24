import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { GraduationCap, Calendar, Trophy, FileText, Clock, MapPin } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface StudentData {
  student: {
    student_name: string;
    student_unique_id: string;
    department: string;
    year: string;
    college_name: string;
    event_name: string;
    date: string;
    time: string;
    venue: string;
  };
  scores: Array<{
    marks: number;
    comments: string;
    judge_name: string;
  }>;
}

const StudentDashboard = () => {
  const { token } = useAuth();
  const [data, setData] = useState<StudentData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch('/api/student/dashboard', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const json = await res.json();
        setData(json);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [token]);

  if (loading) return <div className="p-8">Loading...</div>;
  if (!data) return <div className="p-8 text-red-500">Failed to load dashboard data.</div>;

  const { student, scores } = data;

  return (
    <div className="p-6 space-y-6">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Welcome, {student.student_name}</h1>
          <p className="text-slate-500">Student ID: {student.student_unique_id} | {student.college_name}</p>
        </div>
        <div className="flex gap-2">
          <span className="px-3 py-1 bg-indigo-100 text-indigo-700 rounded-full text-xs font-bold uppercase">{student.department}</span>
          <span className="px-3 py-1 bg-slate-100 text-slate-700 rounded-full text-xs font-bold uppercase">Year {student.year}</span>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Event Card */}
        <motion.div 
          whileHover={{ y: -5 }}
          className="md:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-slate-100"
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-bold flex items-center gap-2">
              <Calendar className="text-indigo-500" /> Registered Event
            </h2>
            <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2 py-1 rounded">UPCOMING</span>
          </div>
          
          {student.event_name ? (
            <div className="space-y-4">
              <h3 className="text-2xl font-bold text-slate-800">{student.event_name}</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center gap-3 text-slate-600">
                  <Clock size={18} />
                  <div>
                    <p className="text-[10px] uppercase font-bold text-slate-400">Date & Time</p>
                    <p className="text-sm font-medium">{student.date} @ {student.time}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 text-slate-600">
                  <MapPin size={18} />
                  <div>
                    <p className="text-[10px] uppercase font-bold text-slate-400">Venue</p>
                    <p className="text-sm font-medium">{student.venue}</p>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <p className="text-slate-400 italic">No event registered yet.</p>
          )}
        </motion.div>

        {/* Quick Stats */}
        <div className="space-y-6">
          <motion.div whileHover={{ scale: 1.02 }} className="bg-slate-900 text-white p-6 rounded-2xl shadow-lg">
            <div className="flex items-center justify-between mb-2">
              <Trophy className="text-yellow-400" />
              <span className="text-[10px] font-bold uppercase tracking-widest opacity-60">Avg Score</span>
            </div>
            <p className="text-4xl font-bold">
              {scores.length > 0 
                ? (scores.reduce((acc, s) => acc + s.marks, 0) / scores.length).toFixed(1)
                : 'N/A'}
            </p>
            <p className="text-xs opacity-60 mt-2">Based on {scores.length} judge reviews</p>
          </motion.div>

          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
            <div className="flex items-center gap-2 mb-4">
              <FileText className="text-emerald-500" />
              <h3 className="font-bold">Certificates</h3>
            </div>
            <button className="w-full py-2 bg-slate-50 text-slate-400 rounded-lg text-sm font-medium cursor-not-allowed">
              Not Available Yet
            </button>
          </div>
        </div>
      </div>

      {/* Score Details */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-6 border-b border-slate-50">
          <h2 className="text-lg font-bold">Performance Breakdown</h2>
        </div>
        <div className="divide-y divide-slate-50">
          {scores.length > 0 ? scores.map((score, i) => (
            <div key={i} className="p-6 flex items-start justify-between">
              <div>
                <p className="text-sm font-bold text-slate-800">Judge: {score.judge_name}</p>
                <p className="text-sm text-slate-500 mt-1 italic">"{score.comments || 'No comments provided.'}"</p>
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold text-indigo-600">{score.marks}</p>
                <p className="text-[10px] font-bold text-slate-400 uppercase">Marks</p>
              </div>
            </div>
          )) : (
            <div className="p-12 text-center text-slate-400">
              <p>No scores have been entered for your performance yet.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;
