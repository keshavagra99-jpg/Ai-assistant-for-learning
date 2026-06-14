import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import documentService from '../services/documentService';
import aiService from '../services/aiService';
import quizService from '../services/quizService';
import flashcardService from '../services/flashcardService';
import ReactMarkdown from 'react-markdown';
import { 
  MessageSquare, 
  FileText, 
  HelpCircle, 
  Layers, 
  Send, 
  Bot, 
  User, 
  Zap, 
  CheckCircle,
  Clock, 
  ArrowLeft 
} from 'lucide-react';
import toast from 'react-hot-toast';

const DocumentDetailpage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [document, setDocument] = useState(null);
  const [activeTab, setActiveTab] = useState('chat');
  const [loading, setLoading] = useState(true);
  
  // Chat state
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const chatBottomRef = useRef(null);

  // Summary state
  const [summary, setSummary] = useState('');
  const [summaryLoading, setSummaryLoading] = useState(false);

  // Tools state
  const [quizzes, setQuizzes] = useState([]);
  const [flashcards, setFlashcards] = useState(null);
  const [generatingQuiz, setGeneratingQuiz] = useState(false);
  const [generatingCards, setGeneratingCards] = useState(false);

  const fetchDocumentDetails = async () => {
    try {
      const docRes = await documentService.getDocumentById(id);
      if (docRes.success) {
        setDocument(docRes.document);
        setSummary(docRes.document.summary || '');
      }
    } catch (err) {
      console.error(err);
      toast.error('Could not find document details.');
      navigate('/documents');
    }
  };

  const fetchToolDetails = async () => {
    try {
      const [quizRes, cardsRes] = await Promise.all([
        quizService.getQuizzesByDocument(id),
        flashcardService.getFlashcardsByDocument(id)
      ]);
      if (quizRes.success) setQuizzes(quizRes.quizzes);
      if (cardsRes.success) setFlashcards(cardsRes.flashcards);
    } catch (err) {
      console.error('Failed to load quizzes/flashcards details:', err);
    }
  };

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      await fetchDocumentDetails();
      await fetchToolDetails();
      setLoading(false);
    };
    loadData();
  }, [id]);

  // Scroll to bottom of chat when new message arrives
  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, chatLoading]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputMessage.trim() || chatLoading) return;

    const userMessage = inputMessage.trim();
    setInputMessage('');
    
    // Add user message locally
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setChatLoading(true);

    try {
      const res = await aiService.chatWithDocument(id, userMessage);
      if (res.success) {
        setMessages(prev => [...prev, { role: 'assistant', content: res.reply }]);
      }
    } catch (err) {
      console.error(err);
      toast.error(err.message || 'Failed to get response.');
    } finally {
      setChatLoading(false);
    }
  };

  const handleGenerateSummary = async () => {
    setSummaryLoading(true);
    const toastId = toast.loading('Generating comprehensive summary...');
    try {
      const res = await aiService.genereateSummary(id);
      if (res.success) {
        setSummary(res.summary);
        toast.success('Summary generated successfully!', { id: toastId });
      }
    } catch (err) {
      console.error(err);
      toast.error('Summary generation failed.', { id: toastId });
    } finally {
      setSummaryLoading(false);
    }
  };

  const handleGenerateQuiz = async () => {
    setGeneratingQuiz(true);
    const toastId = toast.loading('Gemini is formulating multiple choice quiz...');
    try {
      const res = await aiService.generateQuiz(id, { numQuestions: 10 });
      if (res.success) {
        toast.success('Quiz generated successfully!', { id: toastId });
        setQuizzes(prev => [res.quiz, ...prev]);
        navigate(`/quizzes/${res.quiz._id}`);
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to generate quiz.', { id: toastId });
    } finally {
      setGeneratingQuiz(false);
    }
  };

  const handleGenerateFlashcards = async () => {
    setGeneratingCards(true);
    const toastId = toast.loading('Gemini is generating 10 study flashcards...');
    try {
      const res = await aiService.generateFlashcard(id);
      if (res.success) {
        toast.success('Flashcards created successfully!', { id: toastId });
        setFlashcards(res.flashcards);
        navigate(`/documents/${id}/flashcards`);
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to generate flashcards.', { id: toastId });
    } finally {
      setGeneratingCards(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
      {/* Top navigation header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <button 
          onClick={() => navigate('/documents')}
          className="inline-flex items-center gap-2 text-slate-500 hover:text-slate-800 font-semibold text-sm transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Documents
        </button>
        <div className="flex items-center gap-3">
          <span className="text-xs font-semibold px-3 py-1 rounded-full bg-slate-100 border border-slate-200 text-slate-600">
            {document?.FileName}
          </span>
        </div>
      </div>

      {/* Main Tabs structure */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden flex flex-col h-[75vh]">
        {/* Tab Headers */}
        <div className="flex border-b border-slate-200 bg-slate-50/50 shrink-0">
          <button 
            onClick={() => setActiveTab('chat')}
            className={`flex-1 flex items-center justify-center gap-2 py-4 text-sm font-semibold border-b-2 transition-all ${
              activeTab === 'chat' 
                ? 'border-emerald-500 text-emerald-600 bg-white' 
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <MessageSquare className="w-4.5 h-4.5" />
            AI Chat Assistant
          </button>
          <button 
            onClick={() => setActiveTab('summary')}
            className={`flex-1 flex items-center justify-center gap-2 py-4 text-sm font-semibold border-b-2 transition-all ${
              activeTab === 'summary' 
                ? 'border-emerald-500 text-emerald-600 bg-white' 
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <FileText className="w-4.5 h-4.5" />
            Document Summary
          </button>
          <button 
            onClick={() => setActiveTab('tools')}
            className={`flex-1 flex items-center justify-center gap-2 py-4 text-sm font-semibold border-b-2 transition-all ${
              activeTab === 'tools' 
                ? 'border-emerald-500 text-emerald-600 bg-white' 
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Zap className="w-4.5 h-4.5" />
            Study Tools
          </button>
        </div>

        {/* Tab Content Panes */}
        <div className="flex-1 overflow-hidden relative flex flex-col bg-slate-50/20">
          {/* CHAT TAB */}
          {activeTab === 'chat' && (
            <>
              {/* Message scroll container */}
              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {messages.length === 0 && (
                  <div className="h-full flex flex-col items-center justify-center text-center max-w-md mx-auto space-y-4">
                    <Bot className="w-12 h-12 text-emerald-600 bg-emerald-50 p-2.5 rounded-2xl shadow-xs" />
                    <div>
                      <h4 className="font-semibold text-slate-800 text-sm">Ask anything about this document</h4>
                      <p className="text-xs text-slate-400 mt-1 leading-normal">
                        Type a question below. The AI assistant will review the PDF contents and provide instant study explanations.
                      </p>
                    </div>
                  </div>
                )}

                {messages.map((msg, i) => (
                  <div 
                    key={i}
                    className={`flex items-start gap-3.5 max-w-3xl ${
                      msg.role === 'user' ? 'ml-auto flex-row-reverse' : ''
                    }`}
                  >
                    {/* Avatar */}
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 shadow-xs border ${
                      msg.role === 'user' 
                        ? 'bg-slate-100 border-slate-200 text-slate-700' 
                        : 'bg-emerald-500 border-emerald-600 text-white'
                    }`}>
                      {msg.role === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                    </div>

                    {/* Chat Bubble */}
                    <div className={`p-4 rounded-2xl text-sm leading-relaxed border ${
                      msg.role === 'user'
                        ? 'bg-linear-to-br from-emerald-500 to-teal-500 text-white border-emerald-600 rounded-tr-none'
                        : 'bg-white text-slate-800 border-slate-200/60 rounded-tl-none shadow-xs'
                    }`}>
                      <ReactMarkdown className="markdown-chat font-medium">{msg.content}</ReactMarkdown>
                    </div>
                  </div>
                ))}

                {chatLoading && (
                  <div className="flex items-start gap-3.5">
                    <div className="w-8 h-8 rounded-lg bg-emerald-500 border border-emerald-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                      <Bot className="w-4 h-4" />
                    </div>
                    <div className="bg-white border border-slate-200/60 p-4 rounded-2xl rounded-tl-none shadow-xs flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce" />
                      <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce [animation-delay:0.2s]" />
                      <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce [animation-delay:0.4s]" />
                    </div>
                  </div>
                )}
                <div ref={chatBottomRef} />
              </div>

              {/* Input section */}
              <form onSubmit={handleSendMessage} className="p-4 border-t border-slate-200/60 bg-white shrink-0 flex gap-3">
                <input 
                  type="text"
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  placeholder="Ask a question about this guide..."
                  className="flex-1 h-11 px-4 border border-slate-200 rounded-xl bg-slate-50 text-sm font-medium focus:outline-none focus:border-emerald-500 focus:bg-white transition-all"
                  disabled={chatLoading}
                />
                <button 
                  type="submit"
                  disabled={chatLoading || !inputMessage.trim()}
                  className="w-11 h-11 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold rounded-xl flex items-center justify-center transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-md shadow-emerald-500/10 active:scale-95"
                >
                  <Send className="w-4.5 h-4.5" />
                </button>
              </form>
            </>
          )}

          {/* SUMMARY TAB */}
          {activeTab === 'summary' && (
            <div className="flex-1 overflow-y-auto p-6 md:p-8 space-y-6">
              {!summary && !summaryLoading ? (
                <div className="h-full flex flex-col items-center justify-center text-center max-w-sm mx-auto space-y-4">
                  <FileText className="w-12 h-12 text-emerald-600 bg-emerald-50 p-2.5 rounded-2xl shadow-xs" />
                  <div>
                    <h4 className="font-semibold text-slate-800 text-sm">No summary generated yet</h4>
                    <p className="text-xs text-slate-400 mt-1 leading-normal">
                      Click the button below to generate a detailed summary using Gemini AI.
                    </p>
                  </div>
                  <button 
                    onClick={handleGenerateSummary}
                    className="h-11 px-6 bg-emerald-500 hover:bg-emerald-600 font-semibold text-slate-950 rounded-xl transition-all shadow-md shadow-emerald-500/10"
                  >
                    Generate Summary
                  </button>
                </div>
              ) : summaryLoading ? (
                <div className="h-full flex flex-col items-center justify-center text-center space-y-3">
                  <div className="w-8 h-8 border-3 border-emerald-500 border-t-transparent rounded-full animate-spin" />
                  <p className="text-xs text-slate-400 font-medium">Gemini is reading pages and generating summary...</p>
                </div>
              ) : (
                <div className="bg-white rounded-2xl border border-slate-200/60 p-6 md:p-8 shadow-xs max-w-3xl mx-auto prose prose-slate">
                  <ReactMarkdown className="markdown-content">{summary}</ReactMarkdown>
                </div>
              )}
            </div>
          )}

          {/* STUDY TOOLS TAB */}
          {activeTab === 'tools' && (
            <div className="flex-1 overflow-y-auto p-6 md:p-8 max-w-4xl mx-auto w-full grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
              {/* QUIZ TOOL CARD */}
              <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-5 flex flex-col justify-between h-72">
                <div className="space-y-3">
                  <div className="w-12 h-12 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center shadow-xs">
                    <HelpCircle className="w-6 h-6" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="font-bold text-slate-900 text-base">Smart Quiz Practice</h4>
                    <p className="text-xs text-slate-400 leading-normal">
                      Generate a custom 10-question multiple-choice quiz based on the PDF contents. Select your preferred timer duration to test active recall under pressure.
                    </p>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                  {quizzes.length > 0 ? (
                    <div className="flex flex-col">
                      <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Previous Quizzes</span>
                      <Link 
                        to={`/quizzes/${quizzes[0]._id}`} 
                        className="text-xs font-bold text-orange-600 hover:text-orange-700 mt-1 flex items-center gap-1"
                      >
                        Retake last quiz ({quizzes[0].score}/{quizzes[0].totalQuestions})
                      </Link>
                    </div>
                  ) : (
                    <span className="text-xs text-slate-400 font-medium">No quiz generated yet</span>
                  )}

                  <button 
                    onClick={handleGenerateQuiz}
                    disabled={generatingQuiz}
                    className="h-10 px-4 bg-orange-500 hover:bg-orange-600 disabled:opacity-50 text-white font-semibold text-xs rounded-xl flex items-center gap-1.5 transition-all shadow-md shadow-orange-500/10"
                  >
                    {generatingQuiz ? (
                      <>
                        <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        Generating...
                      </>
                    ) : (
                      <>
                        Create Quiz
                        <Zap className="w-3.5 h-3.5" />
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* FLASHCARDS CARD */}
              <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-5 flex flex-col justify-between h-72">
                <div className="space-y-3">
                  <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center shadow-xs">
                    <Layers className="w-6 h-6" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="font-bold text-slate-900 text-base">Key Term Flashcards</h4>
                    <p className="text-xs text-slate-400 leading-normal">
                      Extract high-yield concepts and definitions into a study deck. Uses spaced repetition mechanisms to help you evaluate and remember key facts.
                    </p>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                  {flashcards ? (
                    <div className="flex flex-col">
                      <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Flashcard Deck</span>
                      <Link 
                        to={`/documents/${id}/flashcards`} 
                        className="text-xs font-bold text-purple-600 hover:text-purple-700 mt-1 flex items-center gap-1"
                      >
                        Study Deck ({flashcards.cards.length} cards)
                      </Link>
                    </div>
                  ) : (
                    <span className="text-xs text-slate-400 font-medium">No deck generated yet</span>
                  )}

                  <button 
                    onClick={handleGenerateFlashcards}
                    disabled={generatingCards}
                    className="h-10 px-4 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white font-semibold text-xs rounded-xl flex items-center gap-1.5 transition-all shadow-md shadow-purple-500/10"
                  >
                    {generatingCards ? (
                      <>
                        <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        Generating...
                      </>
                    ) : (
                      <>
                        Create Deck
                        <Zap className="w-3.5 h-3.5" />
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DocumentDetailpage;