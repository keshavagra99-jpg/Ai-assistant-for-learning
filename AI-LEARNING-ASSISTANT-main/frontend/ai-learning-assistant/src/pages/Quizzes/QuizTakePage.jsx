import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import quizService from '../services/quizService';
import { 
  ArrowLeft, 
  Clock, 
  HelpCircle, 
  ChevronLeft, 
  ChevronRight, 
  CheckCircle,
  AlertTriangle 
} from 'lucide-react';
import toast from 'react-hot-toast';

const QuizTakePage = () => {
  const { quizId } = useParams();
  const navigate = useNavigate();

  const [quiz, setQuiz] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // Setup config state
  const [quizStarted, setQuizStarted] = useState(false);
  const [selectedDuration, setSelectedDuration] = useState(300); // 5 mins in seconds default
  
  // Timer state
  const [timeLeft, setTimeLeft] = useState(0);
  const timerRef = useRef(null);

  // Active quiz taking state
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState([]); // Array of { questionIndex, selectedAnswer }
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchQuizDetails = async () => {
      try {
        const res = await quizService.getQuizById(quizId);
        if (res.success) {
          setQuiz(res.quiz);
          
          // Pre-populate empty user answers
          const initialAnswers = res.quiz.questions.map((_, index) => ({
            questionIndex: index,
            selectedAnswer: ''
          }));
          setAnswers(initialAnswers);
        }
      } catch (err) {
        console.error(err);
        toast.error('Failed to load quiz details.');
        navigate('/dashboard');
      } finally {
        setLoading(false);
      }
    };

    fetchQuizDetails();
  }, [quizId]);

  // Handle Quiz Timer Countdown
  useEffect(() => {
    if (quizStarted && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            clearInterval(timerRef.current);
            // Time is up! Trigger auto submit
            handleAutoSubmit();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [quizStarted, timeLeft]);

  const startQuiz = () => {
    setTimeLeft(selectedDuration);
    setQuizStarted(true);
  };

  const handleOptionSelect = (option) => {
    const updatedAnswers = [...answers];
    updatedAnswers[currentIndex] = {
      questionIndex: currentIndex,
      selectedAnswer: option
    };
    setAnswers(updatedAnswers);
  };

  const handleNext = () => {
    if (currentIndex < quiz.questions.length - 1) {
      setCurrentIndex(prev => prev + 1);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(prev => prev - 1);
    }
  };

  const handleAutoSubmit = async () => {
    toast.error('Time limit reached! Auto-submitting your quiz...');
    await executeSubmission(true);
  };

  const handleManualSubmit = async () => {
    // Check if there are unanswered questions
    const unansweredCount = answers.filter(a => !a.selectedAnswer).length;
    
    let confirmMsg = 'Are you sure you want to submit?';
    if (unansweredCount > 0) {
      confirmMsg = `You have ${unansweredCount} unanswered questions. ${confirmMsg}`;
    }

    if (window.confirm(confirmMsg)) {
      await executeSubmission(false);
    }
  };

  const executeSubmission = async (isAuto = false) => {
    setSubmitting(true);
    const toastId = isAuto ? null : toast.loading('Scoring your responses...');
    
    try {
      // Clean up answers by setting defaults for unselected ones
      const cleanedAnswers = answers.map((ans, idx) => ({
        questionIndex: idx,
        selectedAnswer: ans.selectedAnswer || 'Not Answered'
      }));

      const res = await quizService.submitQuiz(quizId, cleanedAnswers);
      if (res.success) {
        if (!isAuto) {
          toast.success('Quiz submitted and scored!', { id: toastId });
        }
        navigate(`/quizzes/${quizId}/results`);
      }
    } catch (err) {
      console.error(err);
      if (!isAuto) {
        toast.error('Failed to submit answers.', { id: toastId });
      } else {
        toast.error('Auto-submission failed. Please contact support.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // Duration Options list (seconds)
  const durationOptions = [
    { label: '1 Minute (Speed practice)', value: 60 },
    { label: '3 Minutes', value: 180 },
    { label: '5 Minutes', value: 300 },
    { label: '10 Minutes', value: 600 }
  ];

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
      {/* 1. QUIZ CONFIG SETUP OVERLAY */}
      {!quizStarted ? (
        <div className="bg-white border border-slate-200/80 rounded-3xl p-8 md:p-10 shadow-md space-y-8">
          <div className="space-y-3">
            <button 
              onClick={() => navigate(`/documents/${quiz?.documentId}`)}
              className="inline-flex items-center gap-1.5 text-slate-500 hover:text-slate-800 font-semibold text-xs transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Cancel and return
            </button>
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight mt-2">{quiz?.title}</h2>
            <p className="text-sm text-slate-400 font-medium">
              Configure your study session timer limit below. You must complete the {quiz?.questions.length} questions before the countdown timer runs out.
            </p>
          </div>

          {/* Selector */}
          <div className="space-y-4">
            <span className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
              Select Timer Duration
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {durationOptions.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => setSelectedDuration(opt.value)}
                  className={`h-14 px-4 border rounded-xl font-semibold text-sm text-left transition-all ${
                    selectedDuration === opt.value
                      ? 'border-emerald-500 bg-emerald-50/20 text-emerald-700 shadow-xs'
                      : 'border-slate-200 hover:border-slate-300 bg-white text-slate-700'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={startQuiz}
            className="w-full h-12 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-emerald-500/15"
          >
            Start Quiz Practice
            <Clock className="w-4.5 h-4.5" />
          </button>
        </div>
      ) : (
        /* 2. ACTIVE QUIZ RUNNING */
        <div className="space-y-6">
          {/* Header metadata & Timer */}
          <div className="flex justify-between items-center bg-white border border-slate-200/80 p-4 px-6 rounded-2xl shadow-xs">
            <span className="text-xs font-bold text-slate-500">
              Question {currentIndex + 1} of {quiz?.questions.length}
            </span>

            {/* Timer component */}
            <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-sm font-bold transition-all ${
              timeLeft < 30 
                ? 'border-red-200 bg-red-50 text-red-600 animate-pulse' 
                : 'border-slate-200 bg-slate-50 text-slate-700'
            }`}>
              <Clock className="w-4 h-4" />
              {formatTime(timeLeft)}
            </div>
          </div>

          {/* Question card */}
          <div className="bg-white border border-slate-200/80 rounded-3xl p-6 md:p-8 shadow-md space-y-6">
            <div className="flex justify-between items-center">
              <span className="text-[10px] font-bold tracking-wider uppercase bg-orange-50 border border-orange-100 text-orange-700 px-3 py-1 rounded-full">
                Difficulty: {quiz?.questions[currentIndex].difficulty}
              </span>
            </div>

            <h3 className="text-lg md:text-xl font-semibold text-slate-800 leading-snug">
              {quiz?.questions[currentIndex].question}
            </h3>

            {/* Options grid */}
            <div className="grid grid-cols-1 gap-4 pt-2">
              {quiz?.questions[currentIndex].options.map((option, idx) => {
                const isSelected = answers[currentIndex]?.selectedAnswer === option;
                return (
                  <button
                    key={idx}
                    onClick={() => handleOptionSelect(option)}
                    className={`p-4 rounded-xl border-2 font-medium text-sm text-left transition-all ${
                      isSelected
                        ? 'border-emerald-500 bg-emerald-50/10 text-slate-900 shadow-xs'
                        : 'border-slate-100 hover:border-slate-200 bg-slate-50/40 hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <span className="inline-block w-6 h-6 rounded-full bg-slate-200/50 text-slate-600 font-bold text-xs text-center leading-6 mr-3">
                      {String.fromCharCode(65 + idx)}
                    </span>
                    {option}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Navigation Controls */}
          <div className="flex justify-between items-center">
            <button 
              onClick={handlePrev}
              disabled={currentIndex === 0 || submitting}
              className="h-11 px-4 border border-slate-200 hover:border-slate-300 disabled:opacity-30 disabled:cursor-not-allowed bg-white text-slate-700 rounded-xl font-semibold text-xs flex items-center gap-1 transition-all"
            >
              <ChevronLeft className="w-4 h-4" />
              Back
            </button>

            {currentIndex === quiz?.questions.length - 1 ? (
              <button 
                onClick={handleManualSubmit}
                disabled={submitting}
                className="h-11 px-6 bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 text-slate-950 font-bold rounded-xl flex items-center gap-1.5 transition-all shadow-md shadow-emerald-500/10"
              >
                {submitting ? 'Submitting...' : 'Submit Answers'}
                <CheckCircle className="w-4.5 h-4.5" />
              </button>
            ) : (
              <button 
                onClick={handleNext}
                disabled={submitting}
                className="h-11 px-4 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-semibold text-xs flex items-center gap-1 transition-all"
              >
                Next Question
                <ChevronRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default QuizTakePage;