import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { FileText, Download, CheckCircle, Trophy, User, Building2, Calendar } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { jsPDF } from 'jspdf';
import { QRCodeSVG } from 'qrcode.react';

const Certificates = () => {
  const { token, user } = useAuth();
  const [students, setStudents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    try {
      // For Admin/Manager, we fetch all students. For College, only their students.
      const endpoint = user?.role === 'college' ? '/api/college/students' : '/api/users';
      const res = await fetch(endpoint, { headers: { 'Authorization': `Bearer ${token}` } });
      const data = await res.json();
      // Filter for students if using /api/users
      setStudents(user?.role === 'college' ? data : data.filter((u: any) => u.role === 'student'));
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const generateCertificate = (student: any, type: 'participation' | 'winner') => {
    const doc = new jsPDF({
      orientation: 'landscape',
      unit: 'mm',
      format: 'a4'
    });

    // Border
    doc.setDrawColor(20, 20, 20);
    doc.setLineWidth(2);
    doc.rect(10, 10, 277, 190);
    doc.setLineWidth(0.5);
    doc.rect(12, 12, 273, 186);

    // Header
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(30);
    doc.setTextColor(20, 20, 20);
    doc.text('CERTIFICATE OF ' + type.toUpperCase(), 148.5, 45, { align: 'center' });

    doc.setFontSize(16);
    doc.setFont('helvetica', 'normal');
    doc.text('This is to certify that', 148.5, 65, { align: 'center' });

    // Student Name
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(24);
    doc.setTextColor(79, 70, 229); // Indigo
    doc.text(student.student_name || student.name, 148.5, 85, { align: 'center' });

    // Details
    doc.setFontSize(16);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(20, 20, 20);
    doc.text(`from ${student.college_name || 'their respective college'}`, 148.5, 100, { align: 'center' });
    doc.text(`has successfully ${type === 'winner' ? 'won a position' : 'participated'} in the event`, 148.5, 115, { align: 'center' });

    // Event Name
    doc.setFont('helvetica', 'bold');
    doc.text(student.event_name || 'Inter-College Meet 2026', 148.5, 130, { align: 'center' });

    // Footer
    doc.setFontSize(12);
    doc.setFont('helvetica', 'italic');
    doc.text('Authorized Signatory', 50, 170);
    doc.text('Event Organizer', 247, 170, { align: 'right' });

    doc.line(30, 165, 70, 165);
    doc.line(227, 165, 267, 165);

    // Unique ID
    doc.setFont('courier', 'normal');
    doc.setFontSize(10);
    doc.text(`Certificate ID: CERT-${student.student_unique_id || student.unique_id}-${Date.now()}`, 148.5, 185, { align: 'center' });

    doc.save(`${type}_certificate_${student.student_unique_id || student.unique_id}.pdf`);
  };

  return (
    <div className="p-6 space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900">Certificate Generation</h1>
        <div className="flex items-center gap-2 text-sm text-slate-500">
          <FileText size={18} />
          <span>Ready to Issue</span>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-slate-50 text-[10px] uppercase font-bold text-slate-500">
            <tr>
              <th className="px-6 py-3">Student</th>
              <th className="px-6 py-3">College</th>
              <th className="px-6 py-3">Event</th>
              <th className="px-6 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {students.map((s, i) => (
              <tr key={i} className="hover:bg-slate-50 transition-colors">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center">
                      <User size={16} />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-800">{s.student_name || s.name}</p>
                      <p className="text-[10px] font-mono text-slate-400">{s.student_unique_id || s.unique_id}</p>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <span className="text-xs text-slate-600">{s.college_name || 'N/A'}</span>
                </td>
                <td className="px-6 py-4">
                  <span className="text-xs font-medium text-slate-700">{s.event_name || 'N/A'}</span>
                </td>
                <td className="px-6 py-4 text-right space-x-2">
                  <button
                    onClick={() => generateCertificate(s, 'participation')}
                    className="inline-flex items-center gap-1 px-3 py-1.5 bg-slate-100 text-slate-700 rounded-lg text-xs font-bold hover:bg-slate-200 transition-colors"
                  >
                    <Download size={14} /> Participation
                  </button>
                  <button
                    onClick={() => generateCertificate(s, 'winner')}
                    className="inline-flex items-center gap-1 px-3 py-1.5 bg-yellow-100 text-yellow-700 rounded-lg text-xs font-bold hover:bg-yellow-200 transition-colors"
                  >
                    <Trophy size={14} /> Winner
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Certificates;
