import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import documentService from '../services/documentService';
import flashcardService from '../services/flashcardService';
import { FolderHeart, ArrowRight, Layers, FileWarning } from 'lucide-react';
import toast from 'react-hot-toast';

const FlashcardListPage = () => {
  const [decks, setDecks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFlashcardDecks = async () => {
      try {
        const docRes = await documentService.getDocuments();
        if (docRes.success) {
          // For each ready document, let's check if they have flashcards
          const readyDocs = docRes.documents.filter(d => d.status === 'ready');
          
          const deckPromises = readyDocs.map(async (doc) => {
            try {
              const res = await flashcardService.getFlashcardsByDocument(doc._id);
              return {
                document: doc,
                hasDeck: !!res.flashcards,
                cardCount: res.flashcards ? res.flashcards.cards.length : 0
              };
            } catch (err) {
              return { document: doc, hasDeck: false, cardCount: 0 };
            }
          });

          const resolvedDecks = await Promise.all(deckPromises);
          setDecks(resolvedDecks);
        }
      } catch (err) {
        console.error(err);
        toast.error('Failed to load flashcard decks.');
      } finally {
        setLoading(false);
      }
    };

    fetchFlashcardDecks();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
      <div className="space-y-1">
        <h2 className="text-xl font-semibold text-slate-900">Your Flashcard Decks</h2>
        <p className="text-xs text-slate-400 font-medium">
          Select a deck below to review key terms and concepts using spaced repetition.
        </p>
      </div>

      {decks.length === 0 ? (
        <div className="bg-white border border-slate-200/85 rounded-2xl p-12 text-center max-w-md mx-auto space-y-4">
          <FileWarning className="w-12 h-12 text-slate-300 mx-auto" />
          <div>
            <h4 className="font-semibold text-slate-900 text-sm">No Decks Available</h4>
            <p className="text-xs text-slate-400 mt-1 max-w-xs mx-auto leading-normal">
              Upload a document first, then go to the "Study Tools" tab inside the document view to generate a flashcard deck.
            </p>
          </div>
          <Link 
            to="/documents" 
            className="inline-flex h-10 px-5 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-semibold text-xs rounded-xl items-center shadow-md shadow-emerald-500/10 transition-all"
          >
            Upload a PDF
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {decks.map(({ document: doc, hasDeck, cardCount }) => (
            <div 
              key={doc._id}
              className="bg-white rounded-2xl border border-slate-200/80 p-6 flex flex-col justify-between h-52 hover:shadow-md transition-shadow group"
            >
              <div className="space-y-4">
                <div className="flex justify-between items-start">
                  <div className="p-3 rounded-xl bg-purple-50 text-purple-600">
                    <FolderHeart className="w-6 h-6" />
                  </div>
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-500 flex items-center gap-1">
                    <Layers className="w-3.5 h-3.5" />
                    {cardCount} Cards
                  </span>
                </div>

                <div>
                  <h4 className="font-bold text-slate-900 leading-snug text-base truncate" title={doc.title}>
                    {doc.title}
                  </h4>
                  <p className="text-[11px] text-slate-400 font-medium mt-1">
                    Parsed: {new Date(doc.uploadDate).toLocaleDateString()}
                  </p>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100">
                {hasDeck ? (
                  <Link 
                    to={`/documents/${doc._id}/flashcards`}
                    className="w-full h-10 bg-purple-600 hover:bg-purple-700 text-white font-semibold text-xs rounded-xl flex items-center justify-center gap-1 transition-all shadow-md shadow-purple-500/10"
                  >
                    Start Studying
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                ) : (
                  <Link 
                    to={`/documents/${doc._id}`}
                    className="w-full h-10 border border-slate-200 hover:border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-700 font-semibold text-xs rounded-xl flex items-center justify-center gap-1 transition-all"
                  >
                    Generate Study Deck
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default FlashcardListPage;