import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import documentService from '../services/documentService';
import { 
  FileText, 
  Upload, 
  Trash2, 
  BookOpen, 
  ArrowRight, 
  Clock, 
  XCircle, 
  PlusCircle, 
  FileWarning 
} from 'lucide-react';
import toast from 'react-hot-toast';

const DocumentListPage = () => {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const navigate = useNavigate();

  const fetchDocuments = async () => {
    try {
      const res = await documentService.getDocuments();
      if (res.success) {
        setDocuments(res.documents);
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to load documents.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocuments();
    
    // Poll documents status every 5 seconds if there is a processing file
    const interval = setInterval(() => {
      const hasProcessing = documents.some(doc => doc.status === 'processing');
      if (hasProcessing) {
        fetchDocuments();
      }
    }, 5000);

    return () => clearInterval(interval);
  }, [documents]);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      await uploadFile(file);
    }
  };

  const handleFileInput = async (e) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      await uploadFile(file);
    }
  };

  const uploadFile = async (file) => {
    if (file.type !== 'application/pdf') {
      toast.error('Only PDF documents are supported!');
      return;
    }

    const formData = new FormData();
    formData.append('file', file);
    formData.append('title', file.name.replace(/\.pdf$/i, ''));

    setUploading(true);
    const toastId = toast.loading('Uploading and parsing document contents...');
    try {
      const res = await documentService.uploadDocument(formData);
      if (res.success) {
        toast.success('Document uploaded successfully! AI is parsing text...', { id: toastId });
        await fetchDocuments();
      }
    } catch (err) {
      console.error(err);
      toast.error(err.message || 'File upload failed.', { id: toastId });
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id, e) => {
    e.preventDefault();
    e.stopPropagation();
    if (window.confirm('Are you sure you want to delete this document? All associated quizzes, chat history, and flashcards will be deleted.')) {
      const toastId = toast.loading('Deleting document...');
      try {
        const res = await documentService.deleteDocument(id);
        if (res.success) {
          toast.success('Document deleted successfully.', { id: toastId });
          setDocuments(documents.filter(d => d._id !== id));
        }
      } catch (err) {
        console.error(err);
        toast.error('Failed to delete document.', { id: toastId });
      }
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-300">
      {/* Upload area */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold text-slate-900">Upload New Study Guide</h2>
        <form 
          onDragEnter={handleDrag} 
          onDragOver={handleDrag} 
          onDragLeave={handleDrag} 
          onDrop={handleDrop}
          onClick={() => document.getElementById('file-upload-input').click()}
          className={`relative border-2 border-dashed rounded-3xl p-10 text-center cursor-pointer transition-all duration-300 ${
            dragActive 
              ? 'border-emerald-500 bg-emerald-50/30' 
              : 'border-slate-300 hover:border-slate-400 bg-white'
          }`}
        >
          <input 
            id="file-upload-input" 
            type="file" 
            accept=".pdf" 
            className="hidden" 
            onChange={handleFileInput} 
          />
          <div className="space-y-4 max-w-sm mx-auto">
            <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto shadow-md shadow-emerald-500/5">
              <Upload className="w-6 h-6" />
            </div>
            <div>
              <p className="font-semibold text-slate-800 text-sm">
                Drag and drop your PDF here, or <span className="text-emerald-600 hover:underline">browse</span>
              </p>
              <p className="text-xs text-slate-400 mt-1 font-medium">
                Supports PDF textbook, slide deck, or lecture note (Max 15MB)
              </p>
            </div>
          </div>
        </form>
      </div>

      {/* Document grid */}
      <div className="space-y-5">
        <h3 className="font-bold text-base text-slate-900">Your Documents</h3>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 border-3 border-emerald-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : documents.length === 0 ? (
          <div className="bg-white border border-slate-200/80 rounded-2xl p-12 text-center space-y-4 max-w-md mx-auto">
            <FileWarning className="w-12 h-12 text-slate-300 mx-auto" />
            <div>
              <h4 className="font-semibold text-slate-900 text-sm">No Documents Yet</h4>
              <p className="text-xs text-slate-400 mt-1 leading-normal max-w-xs mx-auto">
                Once you upload a PDF, Gemini AI will automatically extract text, create study sets, and prepare custom quizzes.
              </p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {documents.map((doc) => (
              <div 
                key={doc._id}
                className="bg-white rounded-2xl border border-slate-200/80 hover:border-slate-300 shadow-xs hover:shadow-md transition-all flex flex-col justify-between overflow-hidden group"
              >
                {/* Header info */}
                <div className="p-6 space-y-4">
                  <div className="flex justify-between items-start gap-4">
                    <div className="p-3 rounded-xl bg-emerald-50 text-emerald-600">
                      <FileText className="w-6 h-6" />
                    </div>
                    {/* Delete action */}
                    <button 
                      onClick={(e) => handleDelete(doc._id, e)}
                      className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      title="Delete document"
                    >
                      <Trash2 className="w-4.5 h-4.5" />
                    </button>
                  </div>

                  <div className="space-y-1">
                    <h4 className="font-semibold text-slate-900 leading-snug group-hover:text-emerald-700 transition-colors text-base truncate" title={doc.title}>
                      {doc.title}
                    </h4>
                    <p className="text-xs text-slate-400 font-medium">
                      {(doc.fileSize / (1024 * 1024)).toFixed(2)} MB • {new Date(doc.uploadDate).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                {/* Footer action bar */}
                <div className="px-6 py-4 bg-slate-50/50 border-t border-slate-100 flex items-center justify-between">
                  {/* Status labels */}
                  {doc.status === 'processing' && (
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-600">
                      <Clock className="w-3.5 h-3.5 animate-spin" />
                      Parsing text...
                    </div>
                  )}
                  {doc.status === 'error' && (
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-red-600">
                      <XCircle className="w-3.5 h-3.5" />
                      Parsing failed
                    </div>
                  )}
                  {doc.status === 'ready' && (
                    <>
                      <div className="flex items-center gap-1 text-[11px] font-semibold text-slate-500 bg-slate-100 border border-slate-200/50 px-2 py-0.5 rounded-full">
                        Ready to Study
                      </div>
                      <Link 
                        to={`/documents/${doc._id}`}
                        className="flex items-center gap-1 text-xs font-bold text-emerald-600 hover:text-emerald-700 hover:translate-x-0.5 transition-transform"
                      >
                        Enter Study Room
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default DocumentListPage;