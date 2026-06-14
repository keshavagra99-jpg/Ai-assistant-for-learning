import React, { useState, useEffect } from 'react';
import progressService from '../services/progressService';
import { Trophy, Medal, Award, CheckCircle, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';

const LeaderboardPage = () => {
  const [leaderboard, setLeaderboard] = useState([]);
  const [userRank, setUserRank] = useState(-1);
  const [loading, setLoading] = useState(true);

  const fetchLeaderboard = async () => {
    try {
      setLoading(true);
      const res = await progressService.getLeaderboard();
      if (res.success) {
        setLeaderboard(res.leaderboard);
        setUserRank(res.currentUserRank);
      }
    } catch (err) {
      console.error(err);
      toast.error('Could not retrieve leaderboard rankings.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaderboard();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // Separate top 3 for the visual podium
  const top3 = leaderboard.slice(0, 3);
  const others = leaderboard.slice(3);

  // Helper to render trophy color
  const getTrophyColor = (rank) => {
    if (rank === 1) return 'text-amber-500 bg-amber-50'; // Gold
    if (rank === 2) return 'text-slate-400 bg-slate-100'; // Silver
    return 'text-orange-600 bg-orange-50'; // Bronze
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-300">
      {/* Header section */}
      <div className="flex justify-between items-center">
        <div className="space-y-1">
          <h2 className="text-xl font-semibold text-slate-900">Leaderboard Rankings</h2>
          <p className="text-xs text-slate-400 font-medium">
            Review rankings of all students based on cumulative quiz points. Practice daily to reach the top!
          </p>
        </div>
        <button 
          onClick={fetchLeaderboard}
          className="p-2.5 rounded-xl border border-slate-200 text-slate-500 hover:text-slate-800 hover:bg-slate-50 transition-colors"
          title="Refresh rankings"
        >
          <RefreshCw className="w-4.5 h-4.5" />
        </button>
      </div>

      {/* 1. VISUAL PODIUM (Top 3 Users) */}
      {top3.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end max-w-4xl mx-auto pt-6">
          
          {/* Rank 2 - Left */}
          {top3[1] && (
            <div className={`bg-white rounded-3xl border ${top3[1].isCurrentUser ? 'border-emerald-500 ring-2 ring-emerald-500/10' : 'border-slate-200/80'} p-6 shadow-md flex flex-col items-center space-y-4 md:order-1 order-2 md:h-[260px] justify-center transition-all hover:scale-[1.02]`}>
              <div className="relative">
                <div className="w-16 h-16 rounded-full bg-slate-100 text-slate-800 flex items-center justify-center font-bold text-xl border-2 border-slate-200">
                  {top3[1].username.substring(0, 2).toUpperCase()}
                </div>
                <div className="absolute -bottom-2 -right-2 w-7 h-7 rounded-full bg-slate-200 text-slate-600 flex items-center justify-center text-xs font-bold border-2 border-white">
                  2
                </div>
              </div>
              <div className="text-center space-y-1">
                <h4 className="font-bold text-sm text-slate-900 truncate max-w-[120px]">{top3[1].username}</h4>
                <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">{top3[1].totalScore} Points</p>
                <span className="inline-block text-[10px] text-slate-400 font-medium bg-slate-50 border border-slate-100 px-2 py-0.5 rounded-full mt-1">
                  {top3[1].quizzesTaken} Quizzes
                </span>
              </div>
            </div>
          )}

          {/* Rank 1 - Center (Highlighted & Taller) */}
          {top3[0] && (
            <div className={`bg-white rounded-3xl border ${top3[0].isCurrentUser ? 'border-emerald-500 ring-3 ring-emerald-500/10' : 'border-slate-200/80'} p-8 shadow-xl flex flex-col items-center space-y-4 md:order-2 order-1 md:h-[300px] justify-center relative transition-all hover:scale-[1.02]`}>
              <div className="absolute -top-6 w-12 h-12 rounded-2xl bg-amber-500 text-white flex items-center justify-center shadow-lg shadow-amber-500/20 border-2 border-white animate-bounce">
                <Trophy className="w-6 h-6" />
              </div>
              <div className="relative mt-2">
                <div className="w-20 h-20 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center font-bold text-2xl border-2 border-amber-300">
                  {top3[0].username.substring(0, 2).toUpperCase()}
                </div>
                <div className="absolute -bottom-2 -right-2 w-8 h-8 rounded-full bg-amber-500 text-white flex items-center justify-center text-xs font-bold border-2 border-white">
                  1
                </div>
              </div>
              <div className="text-center space-y-1">
                <h4 className="font-bold text-base text-slate-900 truncate max-w-[140px]">{top3[0].username}</h4>
                <p className="text-xs font-bold text-amber-600 uppercase tracking-wider">{top3[0].totalScore} Points</p>
                <span className="inline-block text-[10px] text-amber-700 font-semibold bg-amber-50 border border-amber-100 px-2.5 py-0.5 rounded-full mt-1">
                  {top3[0].quizzesTaken} Quizzes
                </span>
              </div>
            </div>
          )}

          {/* Rank 3 - Right */}
          {top3[2] && (
            <div className={`bg-white rounded-3xl border ${top3[2].isCurrentUser ? 'border-emerald-500 ring-2 ring-emerald-500/10' : 'border-slate-200/80'} p-6 shadow-md flex flex-col items-center space-y-4 md:order-3 order-3 md:h-[240px] justify-center transition-all hover:scale-[1.02]`}>
              <div className="relative">
                <div className="w-16 h-16 rounded-full bg-orange-50 text-orange-800 flex items-center justify-center font-bold text-xl border-2 border-orange-200">
                  {top3[2].username.substring(0, 2).toUpperCase()}
                </div>
                <div className="absolute -bottom-2 -right-2 w-7 h-7 rounded-full bg-orange-500 text-white flex items-center justify-center text-xs font-bold border-2 border-white">
                  3
                </div>
              </div>
              <div className="text-center space-y-1">
                <h4 className="font-bold text-sm text-slate-900 truncate max-w-[120px]">{top3[2].username}</h4>
                <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">{top3[2].totalScore} Points</p>
                <span className="inline-block text-[10px] text-slate-400 font-medium bg-slate-50 border border-slate-100 px-2 py-0.5 rounded-full mt-1">
                  {top3[2].quizzesTaken} Quizzes
                </span>
              </div>
            </div>
          )}

        </div>
      )}

      {/* 2. LEADERBOARD LIST TABLE */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden max-w-4xl mx-auto">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200/60">
                <th className="py-4 px-6 text-xs font-bold text-slate-400 uppercase tracking-wider w-20">Rank</th>
                <th className="py-4 px-6 text-xs font-bold text-slate-400 uppercase tracking-wider">Student</th>
                <th className="py-4 px-6 text-xs font-bold text-slate-400 uppercase tracking-wider text-center">Quizzes Done</th>
                <th className="py-4 px-6 text-xs font-bold text-slate-400 uppercase tracking-wider text-right">Total Points</th>
              </tr>
            </thead>
            <tbody>
              {leaderboard.map((item) => {
                const isTop3 = item.rank <= 3;
                return (
                  <tr 
                    key={item.userId}
                    className={`border-b border-slate-100 last:border-b-0 hover:bg-slate-50/50 transition-colors ${
                      item.isCurrentUser ? 'bg-emerald-50/15 font-semibold' : ''
                    }`}
                  >
                    <td className="py-4 px-6">
                      {isTop3 ? (
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold ${getTrophyColor(item.rank)}`}>
                          {item.rank === 1 && <Trophy className="w-4.5 h-4.5" />}
                          {item.rank === 2 && <Medal className="w-4.5 h-4.5" />}
                          {item.rank === 3 && <Award className="w-4.5 h-4.5" />}
                        </div>
                      ) : (
                        <span className="text-slate-400 font-bold ml-3">{item.rank}</span>
                      )}
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center font-bold text-slate-700 text-xs border border-slate-200 shrink-0">
                          {item.username.substring(0, 2).toUpperCase()}
                        </div>
                        <div className="overflow-hidden">
                          <span className="text-slate-900 font-semibold flex items-center gap-1.5 text-sm">
                            {item.username}
                            {item.isCurrentUser && (
                              <span className="text-[9px] font-bold text-emerald-700 bg-emerald-100/80 px-1.5 py-0.5 rounded-full border border-emerald-200">
                                You
                              </span>
                            )}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-6 text-slate-600 text-center text-sm font-medium">
                      {item.quizzesTaken}
                    </td>
                    <td className="py-4 px-6 text-right text-slate-900 font-bold text-sm">
                      {item.totalScore}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default LeaderboardPage;
