import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import quizService from '../services/quizService';
import { 
  ArrowLeft, 
  Check, 
  X, 
  RefreshCw, 
  BookOpen, 
  Trophy,
  AlertCircle 
} from 'lucide-react';
import toast from 'react-hot-toast';

const QuizResultPage = () => {
  const { quizId } = useParams();
  const navigate = useNavigate();

  const [quiz, setQuiz] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchQuizResults = async () => {
      try {
        const res = await quizService.getQuizById(quizId);
        if (res.success) {
          setQuiz(res.quiz);
        }
      } catch (err) {
        console.error(err);
        toast.error('Failed to load quiz results.');
        navigate('/dashboard');
      } finally {
        setLoading(false);
      }
    };

    fetchQuizResults();
  }, [quizId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const scorePercentage = Math.round((quiz.score / quiz.totalQuestions) * 100);

  const getScoreFeedback = () => {
    if (scorePercentage >= 80) {
      return {
        title: 'Master Class! 🏆',
        desc: 'Incredible performance! You have fully grasped the material.',
        color: 'text-emerald-600 bg-emerald-50 border-emerald-100'
      };
    }
    if (scorePercentage >= 50) {
      return {
        title: 'Great Effort! 👍',
        desc: 'You did well, but reviewing the document summary could push your score higher.',
        color: 'text-blue-600 bg-blue-50 border-blue-100'
      };
    }
    return {
      title: 'Keep Studying! 📚',
      desc: 'Don\'t worry! Try chatting with the AI assistant to clarify some points and retake the quiz.',
      color: 'text-orange-600 bg-orange-50 border-orange-100'
    };
  };

  const feedback = getScoreFeedback();

  return (
    <div className="max-w-3xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-300">
      {/* Back button */}
      <div className="flex justify-between items-center">
        <Link 
          to={`/documents/${quiz.documentId}`}
          className="inline-flex items-center gap-2 text-slate-500 hover:text-slate-800 font-semibold text-sm transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Document Room
        </Link>
      </div>

      {/* Score overview header */}
      <div className="bg-white border border-slate-200/80 rounded-3xl p-8 shadow-md flex flex-col md:flex-row items-center justify-between gap-8">
        <div className="space-y-4 text-center md:text-left">
          <div className={`inline-flex px-3.5 py-1 rounded-full border text-xs font-bold ${feedback.color}`}>
            {feedback.title}
          </div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Quiz Results</h2>
          <p className="text-sm text-slate-400 font-medium max-w-sm">
            {feedback.desc}
          </p>
        </div>

        {/* Circular Percentage visual indicator */}
        <div className="relative w-36 h-36 flex items-center justify-center shrink-0">
          <svg className="w-full h-full transform -rotate-90">
            {/* Background circle */}
            <circle 
              cx="72" cy="72" r="62" 
              className="stroke-slate-100 fill-none" 
              strokeWidth="12" 
            />
            {/* Progress circle */}
            <circle 
              cx="72" cy="72" r="62" 
              className="stroke-emerald-500 fill-none transition-all duration-1000 ease-out" 
              strokeWidth="12" 
              strokeDasharray={2 * Math.PI * 62}
              strokeDashoffset={2 * Math.PI * 62 * (1 - scorePercentage / 100)}
              strokeLinecap="round"
            />
          </svg>
          <div className="absolute text-center">
            <span className="text-3xl font-bold text-slate-900 leading-none">{scorePercentage}%</span>
            <span className="block text-[10px] text-slate-400 font-semibold uppercase mt-1 tracking-wider">
              {quiz.score} / {quiz.totalQuestions}
            </span>
          </div>
        </div>
      </div>

      {/* Question review details */}
      <div className="space-y-5">
        <h3 className="font-bold text-base text-slate-900">Response Review</h3>

        <div className="space-y-6">
          {quiz.questions.map((question, index) => {
            const userAnswerObj = quiz.userAnswers.find(a => a.questionIndex === index);
            const selectedAnswer = userAnswerObj ? userAnswerObj.selectedAnswer : '';
            const isCorrect = userAnswerObj ? userAnswerObj.isCorrect : false;

            return (
              <div 
                key={index}
                className="bg-white border border-slate-200/80 rounded-2xl p-6 md:p-8 shadow-xs space-y-5"
              >
                {/* Header indicators */}
                <div className="flex justify-between items-start gap-4">
                  <span className="text-xs font-bold text-slate-500">
                    Question {index + 1}
                  </span>
                  
                  {isCorrect ? (
                    <span className="flex items-center gap-1 text-[11px] font-semibold text-emerald-600 bg-emerald-50 border border-emerald-100 px-3 py-1 rounded-full">
                      <Check className="w-3.5 h-3.5" />
                      Correct
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 text-[11px] font-semibold text-red-600 bg-red-50 border border-red-100 px-3 py-1 rounded-full">
                      <X className="w-3.5 h-3.5" />
                      Incorrect
                    </span>
                  )}
                </div>

                <h4 className="font-semibold text-slate-900 text-base leading-snug">
                  {question.question}
                </h4>

                {/* Options Review */}
                <div className="grid grid-cols-1 gap-3 pt-2">
                  {question.options.map((option, idx) => {
                    const isUserSelection = selectedAnswer === option;
                    const isCorrectAnswer = question.correctAnswer === option;
                    
                    let optionStyle = 'border-slate-100 bg-slate-50/50 text-slate-700';
                    let badge = null;

                    if (isCorrectAnswer) {
                      // Correct option is always highlighted green
                      optionStyle = 'border-emerald-500 bg-emerald-50/20 text-slate-900 font-semibold';
                      badge = <Check className="w-4 h-4 text-emerald-600 shrink-0" />;
                    } else if (isUserSelection && !isCorrect) {
                      // If user selected this option and it was wrong, highlight red
                      optionStyle = 'border-red-500 bg-red-50/20 text-slate-900 font-semibold';
                      badge = <X className="w-4 h-4 text-red-600 shrink-0" />;
                    }

                    return (
                      <div 
                        key={idx}
                        className={`p-3.5 px-4 rounded-xl border flex items-center justify-between gap-4 text-sm ${optionStyle}`}
                      >
                        <div className="flex items-center overflow-hidden">
                          <span className="inline-block w-6 h-6 rounded-full bg-slate-200/50 text-slate-500 font-bold text-[10px] text-center leading-6 mr-3 shrink-0">
                            {String.fromCharCode(65 + idx)}
                          </span>
                          <span className="truncate">{option}</span>
                        </div>
                        {badge}
                      </div>
                    );
                  })}
                </div>

                {/* AI Explanation Box */}
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 flex gap-3 text-xs leading-relaxed">
                  <AlertCircle className="w-4.5 h-4.5 text-slate-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="block font-bold text-slate-500 uppercase tracking-wider mb-1">
                      AI Explanation
                    </span>
                    <p className="text-slate-600 font-medium">{question.explanation || 'No explanation provided.'}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default QuizResultPage;