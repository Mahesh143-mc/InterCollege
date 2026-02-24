import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { LayoutDashboard, Users, Calendar, Gavel, Building2, GraduationCap, LogOut, Menu, X, Trophy, FileText, Settings } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const Sidebar = ({ isOpen, setIsOpen }: { isOpen: boolean, setIsOpen: (v: boolean) => void }) => {
  const { user, logout } = useAuth();
  const location = useLocation();

  const menuItems = {
    admin: [
      { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
      { icon: Calendar, label: 'Manage Events', path: '/dashboard/events' },
      { icon: Trophy, label: 'Final Results', path: '/dashboard/results' },
      { icon: FileText, label: 'Certificates', path: '/dashboard/certificates' },
      { icon: GraduationCap, label: 'Manage Students', path: '/dashboard/students' },
      { icon: Gavel, label: 'Manage Judges', path: '/dashboard/judges' },
      { icon: Users, label: 'Manage Managers', path: '/dashboard/managers' },
      { icon: Building2, label: 'Approve Colleges', path: '/dashboard/colleges' },
    ],
    manager: [
      { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
      { icon: Calendar, label: 'Manage Events', path: '/dashboard/events' },
      { icon: FileText, label: 'Certificates', path: '/dashboard/certificates' },
      { icon: GraduationCap, label: 'Manage Students', path: '/dashboard/students' },
      { icon: Gavel, label: 'Manage Judges', path: '/dashboard/judges' },
    ],
    judge: [
      { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
      { icon: Calendar, label: 'Assigned Events', path: '/dashboard/assigned-events' },
      { icon: Gavel, label: 'Enter Score', path: '/dashboard/enter-score' },
    ],
    college: [
      { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
      { icon: GraduationCap, label: 'Add Students', path: '/dashboard/add-students' },
      { icon: Calendar, label: 'Register Events', path: '/dashboard/register-events' },
      { icon: Trophy, label: 'View Scores', path: '/dashboard/view-scores' },
    ],
    student: [
      { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
      { icon: Calendar, label: 'My Events', path: '/dashboard/my-events' },
      { icon: Trophy, label: 'My Scores', path: '/dashboard/my-scores' },
      { icon: FileText, label: 'My Certificates', path: '/dashboard/my-certificates' },
    ],
    organizer: [
      { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
      { icon: Calendar, label: 'View Events', path: '/dashboard/view-events' },
    ],
  };

  const items = user ? menuItems[user.role] : [];

  return (
    <>
      <div className={`fixed inset-y-0 left-0 z-50 w-64 bg-slate-900 text-white transform ${isOpen ? 'translate-x-0' : '-translate-x-full'} transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0`}>
        <div className="h-full flex flex-col">
          <div className="p-6 flex items-center justify-between">
            <h2 className="text-xl font-bold tracking-tight">ICM System</h2>
            <button onClick={() => setIsOpen(false)} className="lg:hidden">
              <X size={24} />
            </button>
          </div>

          <div className="flex-1 px-4 space-y-2 overflow-y-auto">
            <div className="mb-6 px-2">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Main Menu</p>
              {items.map((item) => {
                const isActive = location.pathname === item.path;
                return (
                  <Link
                    key={item.label}
                    to={item.path}
                    onClick={() => setIsOpen(false)}
                    className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-all group ${
                      isActive 
                        ? 'bg-indigo-600 text-white' 
                        : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                    }`}
                  >
                    <item.icon size={20} className={`${isActive ? '' : 'group-hover:scale-110'} transition-transform`} />
                    <span className="text-sm font-medium">{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>

          <div className="p-4 border-t border-slate-800">
            <div className="flex items-center gap-3 px-3 py-2 mb-4">
              <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center text-xs font-bold">
                {user?.name.charAt(0)}
              </div>
              <div className="flex-1 overflow-hidden">
                <p className="text-sm font-medium truncate">{user?.name}</p>
                <p className="text-[10px] text-slate-500 uppercase font-bold">{user?.role}</p>
              </div>
            </div>
            <button
              onClick={logout}
              className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-red-400 hover:bg-red-400/10 transition-all"
            >
              <LogOut size={20} />
              <span className="text-sm font-medium">Logout</span>
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default Sidebar;
