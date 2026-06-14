import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import progressService from '../services/progressService';
import documentService from '../services/documentService';
import { useAuth } from '../../context/AuthContext';
import { 
  FileText, 
  HelpCircle, 
  Layers, 
  TrendingUp, 
  Plus, 
  ArrowRight, 
  Clock, 
  CheckCircle, 
  XCircle, 
  AlertCircle,
  BrainCircuit
} from 'lucide-react';
import toast from 'react-hot-toast';

const Dashboardpage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    documentCount: 0,
    quizzesCount: 0,
    averageScorePercent: 0,
    totalCards: 0,
    totalReviews: 0,
    starredCount: 0
  });
  const [recentDocs, setRecentDocs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [statsRes, docsRes] = await Promise.all([
          progressService.getUserStats(),
          documentService.getDocuments()
        ]);
        
        if (statsRes.success) setStats(statsRes.stats);
        if (docsRes.success) setRecentDocs(docsRes.documents.slice(0, 3)); // Show top 3 recent docs
      } catch (err) {
        console.error('Failed to load dashboard data:', err);
        toast.error('Could not load study statistics.');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const statCards = [
    {
      title: 'Study Documents',
      value: stats.documentCount,
      description: 'PDFs uploaded',
      icon: FileText,
      color: 'from-emerald-500 to-teal-600',
      shadow: 'shadow-emerald-500/10'
    },
    {
      title: 'Quizzes Taken',
      value: stats.quizzesCount,
      description: 'Evaluations completed',
      icon: HelpCircle,
      color: 'from-blue-500 to-indigo-600',
      shadow: 'shadow-blue-500/10'
    },
    {
      title: 'Average Quiz Score',
      value: `${stats.averageScorePercent}%`,
      description: 'Quiz performance',
      icon: TrendingUp,
      color: 'from-amber-500 to-orange-600',
      shadow: 'shadow-amber-500/10'
    },
    {
      title: 'Flashcard Reviews',
      value: stats.totalReviews,
      description: `${stats.totalCards} cards generated`,
      icon: Layers,
      color: 'from-purple-500 to-pink-600',
      shadow: 'shadow-purple-500/10'
    }
  ];

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-300">
      {/* Welcome Hero */}
      <div className="bg-linear-to-r from-slate-900 via-slate-800 to-slate-950 text-white rounded-3xl p-8 md:p-10 relative overflow-hidden shadow-xl border border-slate-800">
        <div className="absolute inset-0 bg-[radial-gradient(#10b981_1px,transparent_1px)] bg-[size:24px_24px] opacity-15" />
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="space-y-2">
            <h2 className="text-2xl md:text-3xl font-semibold tracking-tight">
              Welcome back, {user?.username || 'Learner'}! 👋
            </h2>
            <p className="text-slate-400 text-sm md:text-base max-w-lg">
              Upload your course study guides or textbooks. Chat with them, test your knowledge with quizzes, and master terms using flashcards!
            </p>
          </div>
          <button 
            onClick={() => navigate('/documents')}
            className="flex items-center gap-2 px-5 h-12 bg-emerald-500 hover:bg-emerald-600 active:scale-[0.98] transition-all rounded-xl font-semibold text-sm text-slate-950 shadow-lg shadow-emerald-500/20"
          >
            <Plus className="w-4.5 h-4.5" />
            Upload Document
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((card, i) => {
          const Icon = card.icon;
          return (
            <div 
              key={i} 
              className={`bg-white rounded-2xl p-6 border border-slate-200/80 shadow-md ${card.shadow} flex items-center justify-between hover:scale-[1.02] transition-transform duration-200`}
            >
              <div className="space-y-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  {card.title}
                </span>
                <p className="text-3xl font-bold text-slate-900 tracking-tight">{card.value}</p>
                <p className="text-xs text-slate-500 font-medium">{card.description}</p>
              </div>
              <div className={`w-12 h-12 rounded-xl bg-linear-to-br ${card.color} flex items-center justify-center text-white shadow-md`}>
                <Icon className="w-5 h-5" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Recent Documents & Quick Links */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Documents */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-5">
          <div className="flex justify-between items-center">
            <h3 className="font-bold text-base text-slate-900">Recent Documents</h3>
            <Link to="/documents" className="text-xs font-bold text-emerald-600 hover:text-emerald-700 flex items-center gap-1">
              View All <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {recentDocs.length === 0 ? (
            <div className="border border-dashed border-slate-200 rounded-xl p-10 text-center space-y-4">
              <FileText className="w-10 h-10 text-slate-300 mx-auto" />
              <p className="text-sm text-slate-400 font-medium">No documents uploaded yet.</p>
              <button 
                onClick={() => navigate('/documents')}
                className="text-xs font-bold bg-slate-50 border border-slate-200 text-slate-700 px-4 py-2 rounded-lg hover:bg-slate-100 transition-colors"
              >
                Upload one now
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {recentDocs.map((doc) => (
                <div 
                  key={doc._id}
                  className="p-4 border border-slate-100 hover:border-slate-200 bg-slate-50/50 hover:bg-slate-50 rounded-xl flex items-center justify-between gap-4 transition-all"
                >
                  <div className="flex items-center gap-3 overflow-hidden">
                    <div className="p-2 rounded-lg bg-emerald-50 text-emerald-600 shrink-0">
                      <FileText className="w-5 h-5" />
                    </div>
                    <div className="overflow-hidden">
                      <h4 className="font-semibold text-sm text-slate-900 truncate">{doc.title}</h4>
                      <p className="text-xs text-slate-400 font-medium">
                        {(doc.fileSize / (1024 * 1024)).toFixed(2)} MB • {new Date(doc.uploadDate).toLocaleDateString()}
                      </p>
                    </div>
                  </div>

                  {/* Status / Link action */}
                  <div className="flex items-center gap-3 shrink-0">
                    {doc.status === 'processing' && (
                      <span className="flex items-center gap-1 text-[11px] font-semibold text-amber-600 bg-amber-50 border border-amber-200/50 px-2.5 py-1 rounded-full">
                        <Clock className="w-3 h-3 animate-spin" />
                        Processing
                      </span>
                    )}
                    {doc.status === 'error' && (
                      <span className="flex items-center gap-1 text-[11px] font-semibold text-red-600 bg-red-50 border border-red-200/50 px-2.5 py-1 rounded-full">
                        <XCircle className="w-3 h-3" />
                        Failed
                      </span>
                    )}
                    {doc.status === 'ready' && (
                      <Link 
                        to={`/documents/${doc._id}`}
                        className="flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100/80 border border-emerald-200/30 px-3.5 py-1.5 rounded-xl transition-all"
                      >
                        Study
                        <ArrowRight className="w-3 h-3" />
                      </Link>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Study Planner / Tips */}
        <div className="bg-linear-to-b from-white to-slate-50/50 rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-6">
          <h3 className="font-bold text-base text-slate-900">Weekly Study Tips</h3>
          
          <div className="space-y-4">
            <div className="flex gap-3">
              <div className="w-8 h-8 rounded-lg bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
                <AlertCircle className="w-4 h-4" />
              </div>
              <div>
                <h4 className="font-semibold text-sm text-slate-800">Spaced Repetition</h4>
                <p className="text-xs text-slate-400 mt-0.5 leading-normal">
                  Review flashcards with "Hard" ratings daily. As you flag cards "Easy", spacing reviews increases retention.
                </p>
              </div>
            </div>

            <div className="flex gap-3">
              <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                <CheckCircle className="w-4 h-4" />
              </div>
              <div>
                <h4 className="font-semibold text-sm text-slate-800">Interactive Quiz Timer</h4>
                <p className="text-xs text-slate-400 mt-0.5 leading-normal">
                  Set short 3-minute quiz durations to train quick recall. If time runs out, answers submit automatically!
                </p>
              </div>
            </div>

            <div className="flex gap-3">
              <div className="w-8 h-8 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
                <BrainCircuit className="w-4 h-4" />
              </div>
              <div>
                <h4 className="font-semibold text-sm text-slate-800">Gemini-Powered Chat</h4>
                <p className="text-xs text-slate-400 mt-0.5 leading-normal">
                  Can't find a formula? Ask the document chat assistant: "Summarize the formulas on page 3" for fast extraction.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboardpage;