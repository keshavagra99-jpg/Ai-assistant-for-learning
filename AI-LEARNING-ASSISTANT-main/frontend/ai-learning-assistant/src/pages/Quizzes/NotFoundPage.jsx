import React from 'react';
import { Link } from 'react-router-dom';
import { FileWarning, Home } from 'lucide-react';

const NotFoundPage = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50 text-center px-6">
      <FileWarning className="w-16 h-16 text-emerald-500 mb-6 bg-emerald-50 p-3.5 rounded-3xl" />
      <h1 className="text-3xl font-bold text-slate-800 tracking-tight">404 - Page Not Found</h1>
      <p className="text-slate-400 text-sm mt-2 max-w-xs leading-normal">
        The page you are looking for does not exist or has been moved.
      </p>
      <Link 
        to="/dashboard"
        className="h-11 px-6 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-semibold text-xs rounded-xl flex items-center gap-1.5 transition-all shadow-md shadow-emerald-500/10 mt-6"
      >
        <Home className="w-4 h-4" />
        Return to Dashboard
      </Link>
    </div>
  );
};

export default NotFoundPage;