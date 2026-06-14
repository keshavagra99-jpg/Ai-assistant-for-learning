import React, { useState } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { 
  LayoutDashboard, 
  FileText, 
  HelpCircle, 
  FolderHeart, 
  Trophy, 
  User, 
  LogOut, 
  Menu, 
  X, 
  BrainCircuit 
} from 'lucide-react';

const AppLayout = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Documents', path: '/documents', icon: FileText },
    { name: 'Flashcards', path: '/flashcards', icon: FolderHeart },
    { name: 'Leaderboard', path: '/leaderboard', icon: Trophy },
    { name: 'Profile', path: '/profile', icon: User },
  ];

  const getPageTitle = () => {
    const currentPath = location.pathname;
    if (currentPath === '/dashboard') return 'Dashboard';
    if (currentPath.startsWith('/documents')) return 'My Study Documents';
    if (currentPath.startsWith('/flashcards')) return 'Flashcards Study';
    if (currentPath.startsWith('/quizzes')) return 'Knowledge Quizzes';
    if (currentPath.startsWith('/leaderboard')) return 'Leaderboard Standings';
    if (currentPath.startsWith('/profile')) return 'My Account Settings';
    return 'Learning Assistant';
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex">
      {/* Background radial highlight */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute top-[-10%] right-[-5%] w-[500px] h-[500px] rounded-full bg-emerald-100/30 blur-3xl" />
        <div className="absolute bottom-[-10%] left-[-5%] w-[500px] h-[500px] rounded-full bg-teal-100/30 blur-3xl" />
      </div>

      {/* MOBILE SIDEBAR OVERLAY */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-40 lg:hidden transition-opacity duration-300"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* SIDEBAR NAVIGATION */}
      <aside className={`fixed lg:sticky top-0 left-0 h-screen w-64 bg-white/70 backdrop-blur-md border-r border-slate-200/80 z-50 flex flex-col justify-between py-6 px-4 transition-transform duration-300 lg:translate-x-0 ${
        sidebarOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>
        <div className="flex flex-col gap-8">
          {/* Logo Section */}
          <div className="flex items-center justify-between px-2">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-linear-to-br from-emerald-400 to-teal-500 shadow-md shadow-emerald-500/20 flex items-center justify-center text-white">
                <BrainCircuit className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-bold text-slate-900 leading-none text-base">StudyAI</h2>
                <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Assistant</span>
              </div>
            </div>
            {/* Close Mobile Sidebar button */}
            <button className="lg:hidden p-1 rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-600" onClick={() => setSidebarOpen(false)}>
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation Links */}
          <nav className="flex flex-col gap-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) => `flex items-center gap-3.5 px-4 py-3 rounded-xl font-medium text-sm transition-all duration-200 ${
                    isActive 
                      ? 'bg-linear-to-r from-emerald-500 to-teal-500 text-white shadow-lg shadow-emerald-500/15' 
                      : 'text-slate-500 hover:bg-slate-100/80 hover:text-slate-800'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  {item.name}
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* User Card & Logout */}
        <div className="flex flex-col gap-4 border-t border-slate-200/80 pt-5">
          <div className="flex items-center gap-3 px-2">
            <div className="w-10 h-10 rounded-full bg-linear-to-br from-emerald-100 to-teal-100 text-emerald-700 flex items-center justify-center font-bold text-base border border-emerald-200">
              {user?.username?.substring(0, 2).toUpperCase() || 'US'}
            </div>
            <div className="overflow-hidden">
              <p className="font-semibold text-sm text-slate-900 truncate">{user?.username || 'Student User'}</p>
              <p className="text-xs text-slate-400 truncate">{user?.email || 'student@school.com'}</p>
            </div>
          </div>

          <button 
            onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-2.5 rounded-xl font-semibold text-sm text-red-600 hover:bg-red-50 transition-colors duration-200 w-full text-left"
          >
            <LogOut className="w-5 h-5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* MAIN CONTAINER */}
      <div className="flex-1 flex flex-col min-w-0 relative z-10">
        {/* TOP NAVBAR */}
        <header className="sticky top-0 bg-white/50 backdrop-blur-md border-b border-slate-200/80 h-16 flex items-center justify-between px-6 z-30">
          <div className="flex items-center gap-4">
            {/* Hamburger Button for mobile */}
            <button 
              className="lg:hidden p-2 rounded-lg text-slate-500 hover:bg-slate-100 focus:outline-none"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="text-lg font-semibold text-slate-800">{getPageTitle()}</h1>
          </div>

          {/* Quick Stats Header indicator */}
          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200/50 text-emerald-700 text-xs font-semibold">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Active Study Session
            </div>
          </div>
        </header>

        {/* PAGE CONTENT */}
        <main className="flex-1 p-6 md:p-8 max-w-7xl mx-auto w-full">
          {children}
        </main>
      </div>
    </div>
  );
};

export default AppLayout;