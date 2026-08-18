import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { Home, AlertCircle } from 'lucide-react';

export function NotFoundPage() {
  return (
    <div className="min-h-screen bg-[#090D16] flex items-center justify-center p-6 text-center">
      <div className="max-w-md w-full glass-panel rounded-3xl p-8 sm:p-12 border border-slate-800 shadow-2xl">
        <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 flex items-center justify-center mx-auto mb-6">
          <AlertCircle className="w-8 h-8" />
        </div>
        <h1 className="text-4xl font-extrabold text-white font-heading">404</h1>
        <h2 className="text-lg font-bold text-slate-200 mt-2">Page Not Found</h2>
        <p className="text-xs text-slate-400 mt-2 mb-6 leading-relaxed">
          The warehouse route or resource you requested does not exist or has been relocated.
        </p>
        <Link to="/dashboard">
          <Button variant="primary" icon={Home} className="w-full">
            Return to Dashboard
          </Button>
        </Link>
      </div>
    </div>
  );
}
