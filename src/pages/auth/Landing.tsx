import React from 'react';
import { motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { ShieldCheck, UserCircle, Gavel, Calendar, Building2, GraduationCap, ArrowRight } from 'lucide-react';

const Landing = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  React.useEffect(() => {
    if (user) {
      navigate('/dashboard');
    }
  }, [user, navigate]);

  const roles = [
    { 
      id: 'staff', 
      label: 'Staff Portal', 
      icon: ShieldCheck, 
      color: 'bg-slate-800', 
      desc: 'For Admins, Managers, Judges, and Organizers',
      path: '/login?role=staff'
    },
    { 
      id: 'college', 
      label: 'College Portal', 
      icon: Building2, 
      color: 'bg-emerald-600', 
      desc: 'Register your college and manage your students',
      path: '/login?role=college'
    },
    { 
      id: 'student', 
      label: 'Student Portal', 
      icon: GraduationCap, 
      color: 'bg-indigo-600', 
      desc: 'View your schedule, scores, and certificates',
      path: '/login?role=student'
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6">
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-12"
      >
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-50 text-indigo-700 rounded-full text-sm font-bold mb-6">
          <Calendar size={16} />
          <span>February 24 - 28, 2026</span>
        </div>
        <h1 className="text-4xl md:text-6xl font-black text-slate-900 mb-4 tracking-tight">
          Inter-College Meet <span className="text-indigo-600">2026</span>
        </h1>
        <p className="text-slate-500 text-lg max-w-2xl mx-auto">
          The ultimate platform for talent, competition, and excellence.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl w-full">
        {roles.map((role, i) => (
          <motion.button
            key={role.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            whileHover={{ y: -8 }}
            onClick={() => navigate(role.path)}
            className="bg-white p-10 rounded-[2.5rem] shadow-sm border border-slate-100 text-left group transition-all hover:shadow-2xl hover:border-indigo-100 flex flex-col h-full relative overflow-hidden"
          >
            <div className={`absolute top-0 right-0 w-32 h-32 ${role.color} opacity-[0.03] -mr-16 -mt-16 rounded-full group-hover:scale-150 transition-transform duration-500`} />
            
            <div className={`${role.color} w-16 h-16 rounded-2xl text-white flex items-center justify-center mb-8 shadow-xl shadow-indigo-100 group-hover:rotate-6 transition-transform`}>
              <role.icon size={32} />
            </div>
            
            <h3 className="text-2xl font-black text-slate-900 mb-3">{role.label}</h3>
            <p className="text-slate-500 leading-relaxed mb-10 flex-1">{role.desc}</p>
            
            <div className="flex items-center justify-between mt-auto">
              <span className="text-indigo-600 font-bold text-sm uppercase tracking-widest group-hover:translate-x-2 transition-transform inline-flex items-center gap-2">
                Get Started <ArrowRight size={18} />
              </span>
            </div>
          </motion.button>
        ))}
      </div>

      <div className="mt-20 flex flex-col items-center gap-4">
        <p className="text-slate-400 text-sm font-medium">New College? Register your institution to participate.</p>
        <button 
          onClick={() => navigate('/login?role=college&mode=register')}
          className="px-8 py-3 bg-white border border-slate-200 rounded-full text-slate-700 font-bold hover:bg-slate-50 transition-all shadow-sm"
        >
          Register Institution
        </button>
      </div>
    </div>
  );
};

export default Landing;
