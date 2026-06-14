import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import flashcardService from '../services/flashcardService';
import aiService from '../services/aiService';
import { 
  ArrowLeft, 
  Star, 
  RotateCw, 
  ChevronLeft, 
  ChevronRight, 
  CheckCircle,
  Zap, 
  HelpCircle,
  RefreshCw 
} from 'lucide-react';
import toast from 'react-hot-toast';

const FlashcardPage = () => {
  const { id } = useParams(); // documentId
  const navigate = useNavigate();

  const [deck, setDeck] = useState(null);
  const [cards, setCards] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [studySessionCompleted, setStudySessionCompleted] = useState(false);
  
  // Track stars and reviews in local state to avoid slow reload delay
  const [starredCount, setStarredCount] = useState(0);

  const fetchFlashcards = async () => {
    try {
      setLoading(true);
      const res = await flashcardService.getFlashcardsByDocument(id);
      if (res.success && res.flashcards) {
        setDeck(res.flashcards);
        setCards(res.flashcards.cards || []);
        
        // Count initial starred cards
        const starred = res.flashcards.cards.filter(c => c.isStarred).length;
        setStarredCount(starred);
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to load flashcards.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFlashcards();
  }, [id]);

  const handleGenerateDeck = async () => {
    setGenerating(true);
    const toastId = toast.loading('Generating 10 study flashcards from document...');
    try {
      const res = await aiService.generateFlashcard(id);
      if (res.success) {
        toast.success('Flashcard deck created successfully!', { id: toastId });
        await fetchFlashcards();
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to generate cards.', { id: toastId });
    } finally {
      setGenerating(false);
    }
  };

  const handleStarToggle = async (e) => {
    e.stopPropagation(); // Prevent card from flipping
    if (cards.length === 0) return;
    
    const card = cards[currentIndex];
    try {
      const res = await flashcardService.starFlashcard(card._id);
      if (res.success) {
        const updatedCards = [...cards];
        updatedCards[currentIndex] = res.card;
        setCards(updatedCards);
        
        // Adjust starred count
        setStarredCount(prev => res.card.isStarred ? prev + 1 : prev - 1);
        toast.success(res.card.isStarred ? 'Card starred' : 'Card unstarred');
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to star card.');
    }
  };

  const handleRating = async (difficulty) => {
    if (cards.length === 0) return;
    const card = cards[currentIndex];
    
    try {
      const res = await flashcardService.reviewFlashcard(card._id, difficulty);
      if (res.success) {
        // Update local state
        const updatedCards = [...cards];
        updatedCards[currentIndex] = res.card;
        setCards(updatedCards);

        toast.success(`Marked as ${difficulty}!`);
        
        // Automatically advance to the next card
        setTimeout(() => {
          handleNext();
        }, 300);
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to register card rating.');
    }
  };

  const handleNext = () => {
    setFlipped(false);
    if (currentIndex < cards.length - 1) {
      setCurrentIndex(prev => prev + 1);
    } else {
      setStudySessionCompleted(true);
    }
  };

  const handlePrev = () => {
    setFlipped(false);
    if (currentIndex > 0) {
      setCurrentIndex(prev => prev - 1);
    }
  };

  const restartSession = () => {
    setCurrentIndex(0);
    setFlipped(false);
    setStudySessionCompleted(false);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // 3D CSS Flip definition
  const flipStyles = `
    .perspective-1000 {
      perspective: 1000px;
    }
    .preserve-3d {
      transform-style: preserve-3d;
    }
    .backface-hidden {
      backface-visibility: hidden;
    }
    .rotate-y-180 {
      transform: rotateY(180deg);
    }
  `;

  return (
    <div className="space-y-6 max-w-2xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-300">
      <style>{flipStyles}</style>

      {/* Header */}
      <div className="flex justify-between items-center">
        <Link 
          to="/flashcards"
          className="inline-flex items-center gap-2 text-slate-500 hover:text-slate-800 font-semibold text-sm transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Decks
        </Link>
        {cards.length > 0 && !studySessionCompleted && (
          <span className="text-xs font-bold text-slate-500">
            Card {currentIndex + 1} of {cards.length}
          </span>
        )}
      </div>

      {/* Empty deck state */}
      {cards.length === 0 ? (
        <div className="bg-white border border-slate-200/80 rounded-3xl p-12 text-center space-y-6 shadow-xs">
          <HelpCircle className="w-16 h-16 text-purple-600 bg-purple-50 p-3.5 rounded-3xl mx-auto shadow-xs" />
          <div className="space-y-2">
            <h3 className="text-xl font-bold text-slate-900">Flashcards Not Ready</h3>
            <p className="text-sm text-slate-400 max-w-sm mx-auto leading-normal">
              You haven't generated a flashcard study set for this document yet. Click below to let Gemini AI extract key concepts.
            </p>
          </div>
          <button
            onClick={handleGenerateDeck}
            disabled={generating}
            className="h-11 px-6 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white font-semibold text-sm rounded-xl inline-flex items-center gap-2 shadow-md shadow-purple-500/10 transition-all"
          >
            {generating ? (
              <>
                <div className="w-4.5 h-4.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Generating Study Set...
              </>
            ) : (
              <>
                Generate Flashcard Deck
                <Zap className="w-4.5 h-4.5" />
              </>
            )}
          </button>
        </div>
      ) : studySessionCompleted ? (
        /* Study Session Finished */
        <div className="bg-white border border-slate-200/80 rounded-3xl p-10 text-center space-y-8 shadow-md">
          <div className="space-y-4">
            <div className="w-16 h-16 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center mx-auto shadow-md">
              <CheckCircle className="w-8 h-8" />
            </div>
            <div className="space-y-1">
              <h3 className="text-2xl font-bold text-slate-900">Study Session Complete! 🎉</h3>
              <p className="text-sm text-slate-400 max-w-xs mx-auto leading-normal">
                Awesome! You reviewed all {cards.length} flashcards in this deck.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 max-w-xs mx-auto text-left">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
              <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Starred Cards</p>
              <p className="text-2xl font-bold text-slate-800 mt-1">{starredCount}</p>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
              <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Accuracy Rating</p>
              <p className="text-2xl font-bold text-slate-800 mt-1">
                {Math.round(((cards.length - starredCount) / cards.length) * 100)}%
              </p>
            </div>
          </div>

          <div className="flex gap-4 max-w-sm mx-auto">
            <button
              onClick={restartSession}
              className="flex-1 h-11 border border-slate-200 hover:border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-700 font-semibold text-sm rounded-xl flex items-center justify-center gap-2 transition-all"
            >
              <RefreshCw className="w-4 h-4" />
              Review Again
            </button>
            <Link
              to="/flashcards"
              className="flex-1 h-11 bg-purple-600 hover:bg-purple-700 text-white font-semibold text-sm rounded-xl flex items-center justify-center transition-all shadow-md shadow-purple-500/10"
            >
              Exit Deck
            </Link>
          </div>
        </div>
      ) : (
        /* Active Study Cards */
        <div className="space-y-8">
          {/* Card container */}
          <div 
            onClick={() => setFlipped(!flipped)}
            className="perspective-1000 w-full h-96 cursor-pointer relative"
          >
            {/* Card inner flip box */}
            <div className={`preserve-3d w-full h-full duration-500 transition-transform ${
              flipped ? 'rotate-y-180' : ''
            }`}>
              
              {/* CARD FRONT (Question) */}
              <div className="backface-hidden border border-slate-200/80 rounded-3xl p-8 bg-white flex flex-col justify-between w-full h-full shadow-md absolute inset-0">
                <div className="flex justify-between items-start w-full">
                  <span className="text-[10px] font-bold tracking-wider uppercase bg-purple-50 border border-purple-100 text-purple-700 px-3 py-1 rounded-full">
                    Question • {cards[currentIndex].difficulty}
                  </span>
                  <button 
                    onClick={handleStarToggle}
                    className={`p-2.5 rounded-xl border transition-colors ${
                      cards[currentIndex].isStarred 
                        ? 'bg-amber-50 border-amber-200 text-amber-500' 
                        : 'border-slate-200 text-slate-400 hover:text-amber-500 hover:bg-slate-50'
                    }`}
                  >
                    <Star className="w-4.5 h-4.5" fill={cards[currentIndex].isStarred ? "currentColor" : "none"} />
                  </button>
                </div>

                <div className="text-center py-6">
                  <h3 className="text-xl md:text-2xl font-semibold text-slate-800 leading-snug px-4">
                    {cards[currentIndex].question}
                  </h3>
                </div>

                <div className="flex items-center justify-center gap-1.5 text-xs text-slate-400 font-semibold uppercase tracking-wider">
                  <RotateCw className="w-3.5 h-3.5" />
                  Click Card to reveal answer
                </div>
              </div>

              {/* CARD BACK (Answer) */}
              <div className="backface-hidden rotate-y-180 border border-slate-200/80 rounded-3xl p-8 bg-slate-900 text-white flex flex-col justify-between w-full h-full shadow-md absolute inset-0">
                <div className="flex justify-between items-start w-full">
                  <span className="text-[10px] font-bold tracking-wider uppercase bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-3 py-1 rounded-full">
                    Correct Answer
                  </span>
                  <button 
                    onClick={handleStarToggle}
                    className={`p-2.5 rounded-xl border border-slate-800 transition-colors ${
                      cards[currentIndex].isStarred 
                        ? 'bg-amber-500/20 border-amber-500/30 text-amber-400' 
                        : 'text-slate-500 hover:text-amber-400 hover:bg-slate-800'
                    }`}
                  >
                    <Star className="w-4.5 h-4.5" fill={cards[currentIndex].isStarred ? "currentColor" : "none"} />
                  </button>
                </div>

                <div className="text-center py-6">
                  <p className="text-lg md:text-xl font-medium text-slate-100 leading-relaxed px-4">
                    {cards[currentIndex].answer}
                  </p>
                </div>

                <div className="flex items-center justify-center gap-1.5 text-xs text-slate-500 font-semibold uppercase tracking-wider">
                  <RotateCw className="w-3.5 h-3.5" />
                  Click to show question
                </div>
              </div>

            </div>
          </div>

          {/* Rating Evaluation Options (Only visible when card is flipped to answer) */}
          <div className={`space-y-3 transition-opacity duration-300 ${
            flipped ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
          }`}>
            <p className="text-center text-xs font-semibold text-slate-500 uppercase tracking-wide">
              How well did you know this card?
            </p>
            <div className="grid grid-cols-3 gap-4">
              <button 
                onClick={() => handleRating('hard')}
                className="h-12 border border-red-200 bg-red-50 hover:bg-red-100/80 active:scale-[0.98] text-red-700 text-sm font-semibold rounded-xl transition-all shadow-xs"
              >
                Hard (Again)
              </button>
              <button 
                onClick={() => handleRating('medium')}
                className="h-12 border border-slate-200 bg-slate-50 hover:bg-slate-100 active:scale-[0.98] text-slate-700 text-sm font-semibold rounded-xl transition-all shadow-xs"
              >
                Medium
              </button>
              <button 
                onClick={() => handleRating('easy')}
                className="h-12 border border-emerald-200 bg-emerald-50 hover:bg-emerald-100/80 active:scale-[0.98] text-emerald-700 text-sm font-semibold rounded-xl transition-all shadow-xs"
              >
                Easy
              </button>
            </div>
          </div>

          {/* Carousel buttons */}
          <div className="flex justify-between items-center px-4">
            <button 
              onClick={handlePrev}
              disabled={currentIndex === 0}
              className="h-11 px-4 border border-slate-200 hover:border-slate-300 disabled:opacity-30 disabled:cursor-not-allowed bg-white text-slate-700 rounded-xl font-semibold text-xs flex items-center gap-1 transition-all"
            >
              <ChevronLeft className="w-4 h-4" />
              Prev
            </button>
            
            {/* Visual Progress bar indicator */}
            <div className="flex-1 mx-8 h-2 rounded-full bg-slate-200/70 overflow-hidden">
              <div 
                className="h-full bg-purple-600 transition-all duration-300"
                style={{ width: `${((currentIndex + (flipped ? 1 : 0)) / cards.length) * 100}%` }}
              />
            </div>

            <button 
              onClick={handleNext}
              className="h-11 px-4 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-semibold text-xs flex items-center gap-1 transition-all"
            >
              {currentIndex === cards.length - 1 ? 'Finish' : 'Next'}
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default FlashcardPage;