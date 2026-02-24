import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { LogIn, UserCircle, ShieldCheck, GraduationCap, Building2, Gavel, Calendar, ArrowLeft, Mail, Lock, User, CheckCircle2 } from 'lucide-react';

const Login = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const roleParam = searchParams.get('role');
  const modeParam = searchParams.get('mode');
  
  const [isRegister, setIsRegister] = useState(modeParam === 'register');
  const [uniqueId, setUniqueId] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const { login } = useAuth();

  const roles = {
    staff: { label: 'Staff', icon: ShieldCheck, color: 'bg-slate-800', desc: 'Admin, Manager, Judge, or Organizer' },
    college: { label: 'College', icon: Building2, color: 'bg-emerald-600', desc: 'Institution Management' },
    student: { label: 'Student', icon: GraduationCap, color: 'bg-indigo-600', desc: 'Participant Portal' },
  };

  const selectedRole = roleParam && roles[roleParam as keyof typeof roles] ? roles[roleParam as keyof typeof roles] : roles.staff;

  useEffect(() => {
    setIsRegister(modeParam === 'register');
  }, [modeParam]);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (isRegister) {
      try {
        const res = await fetch('/api/auth/register-college', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, email, password }),
        });
        const data = await res.json();
        if (res.ok) {
          setSuccess(`Registration successful! Your Unique ID is ${data.unique_id}. Please wait for admin approval.`);
          setIsRegister(false);
          setUniqueId(data.unique_id);
        } else {
          setError(data.message);
        }
      } catch (err) {
        setError('Registration failed');
      }
    } else {
      try {
        const response = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ unique_id: uniqueId, password }),
        });
        const data = await response.json();
        if (response.ok) {
          const staffRoles = ['admin', 'manager', 'judge', 'organizer'];
          if (roleParam === 'staff' && !staffRoles.includes(data.user.role)) {
            setError('This ID does not belong to the Staff portal.');
            return;
          }
          if (roleParam && roleParam !== 'staff' && data.user.role !== roleParam) {
            setError(`This ID does not belong to the ${roleParam} portal.`);
            return;
          }
          login(data.token, data.user);
          navigate('/dashboard');
        } else {
          setError(data.message || 'Login failed');
        }
      } catch (err) {
        setError('Something went wrong');
      }
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-4xl w-full bg-white rounded-[2.5rem] shadow-2xl overflow-hidden border border-slate-100 flex flex-col md:flex-row"
      >
        {/* Left Side: Branding */}
        <div className={`${selectedRole.color} md:w-2/5 p-10 text-white flex flex-col justify-between relative overflow-hidden`}>
          <div className="absolute top-0 right-0 w-64 h-64 bg-white opacity-10 -mr-32 -mt-32 rounded-full" />
          
          <button 
            onClick={() => navigate('/')}
            className="relative z-10 flex items-center gap-2 text-white/70 hover:text-white transition-colors font-bold text-sm"
          >
            <ArrowLeft size={18} /> Back
          </button>

          <div className="relative z-10">
            <div className="bg-white/20 w-16 h-16 rounded-2xl flex items-center justify-center mb-6 backdrop-blur-md">
              <selectedRole.icon size={32} />
            </div>
            <h1 className="text-3xl font-black mb-2">{selectedRole.label} Portal</h1>
            <p className="text-white/70 text-sm leading-relaxed">{selectedRole.desc}</p>
          </div>

          <div className="relative z-10 text-[10px] uppercase tracking-widest font-black opacity-50">
            ICM 2026 • SECURE ACCESS
          </div>
        </div>

        {/* Right Side: Form */}
        <div className="md:w-3/5 p-10 md:p-14">
          <div className="mb-10">
            <h2 className="text-2xl font-black text-slate-900 mb-2">
              {isRegister ? 'Create Account' : 'Welcome Back'}
            </h2>
            <p className="text-slate-500 text-sm">
              {isRegister ? 'Register your institution to join the meet.' : 'Enter your credentials to access your dashboard.'}
            </p>
          </div>

          <form onSubmit={handleAuth} className="space-y-5">
            <AnimatePresence mode="wait">
              {isRegister && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="space-y-5"
                >
                  <div className="relative">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input
                      type="text"
                      placeholder="Institution Name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full pl-12 pr-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all font-medium"
                      required
                    />
                  </div>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input
                      type="email"
                      placeholder="Official Email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full pl-12 pr-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all font-medium"
                      required
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {!isRegister && (
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input
                  type="text"
                  placeholder="Unique ID"
                  value={uniqueId}
                  onChange={(e) => setUniqueId(e.target.value)}
                  className="w-full pl-12 pr-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all font-medium"
                  required
                />
              </div>
            )}

            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-12 pr-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all font-medium"
                required
              />
            </div>

            {error && (
              <div className="p-4 bg-red-50 border border-red-100 rounded-2xl text-red-600 text-xs font-bold flex items-center gap-2">
                <ShieldCheck size={16} /> {error}
              </div>
            )}

            {success && (
              <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-2xl text-emerald-600 text-xs font-bold flex items-center gap-2">
                <CheckCircle2 size={16} /> {success}
              </div>
            )}

            <button
              type="submit"
              className={`w-full ${selectedRole.color} text-white py-4 rounded-2xl font-black shadow-xl shadow-indigo-100 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2`}
            >
              {isRegister ? 'Register Institution' : 'Sign In to Portal'}
              <LogIn size={20} />
            </button>
          </form>

          {roleParam === 'college' && (
            <div className="mt-8 text-center">
              <button 
                onClick={() => setIsRegister(!isRegister)}
                className="text-slate-500 text-sm font-bold hover:text-indigo-600 transition-colors"
              >
                {isRegister ? 'Already have an account? Login' : 'New Institution? Register Now'}
              </button>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
};

export default Login;
