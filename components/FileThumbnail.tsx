import React, { useEffect, useState, useRef } from 'react';
import { File, FileText, FileImage, FileArchive, X, MoreVertical, Eye, Trash2 } from 'lucide-react';

export const FileThumbnail: React.FC<{ file: File, onRemove: () => void }> = ({ file, onRemove }) => {
  const [objectUrl, setObjectUrl] = useState<string | null>(null);
  const [showMenu, setShowMenu] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const url = URL.createObjectURL(file);
    setObjectUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);
  
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getFileIcon = () => {
    if (file.type === 'application/pdf') return <FileText size={32} className="text-red-500" />;
    if (file.type === 'text/csv' || file.type.includes('spreadsheet')) return <FileText size={32} className="text-green-500" />;
    if (file.type.includes('zip') || file.type.includes('archive')) return <FileArchive size={32} className="text-amber-500" />;
    if (file.type.startsWith('text/')) return <FileText size={32} className="text-blue-500" />;
    return <File size={32} className="text-brand-500" />;
  };

  const getSmallIcon = () => {
    if (file.type === 'application/pdf') return <FileText size={16} className="text-red-500" />;
    if (file.type === 'text/csv' || file.type.includes('spreadsheet')) return <FileText size={16} className="text-green-500" />;
    if (file.type.includes('zip') || file.type.includes('archive')) return <FileArchive size={16} className="text-amber-500" />;
    if (file.type.startsWith('text/')) return <FileText size={16} className="text-blue-500" />;
    return <File size={16} className="text-brand-500" />;
  };

  return (
    <>
      <div className="relative group flex items-center gap-2 px-2 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 rounded-xl shadow-sm hover:shadow-md transition-all">
        <div className="w-8 h-8 flex items-center justify-center rounded overflow-hidden shrink-0 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-white/5 cursor-pointer" onClick={() => setShowModal(true)}>
          {file.type.startsWith('image/') && objectUrl ? (
            <img src={objectUrl} alt={file.name} className="w-full h-full object-cover" />
          ) : (
            getSmallIcon()
          )}
        </div>
        <div className="flex flex-col max-w-[120px] justify-center cursor-pointer" onClick={() => setShowModal(true)}>
          <span className="text-[11px] font-bold truncate text-slate-900 dark:text-slate-200 leading-tight hover:text-brand-500 transition-colors">{file.name}</span>
          <span className="text-[9px] font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider mt-0.5">
            {file.type.split('/')[1] || file.name.split('.').pop() || 'FILE'} • {(file.size / 1024).toFixed(0)}KB
          </span>
        </div>
        
        <div className="relative ml-1" ref={menuRef}>
          <button 
            onClick={(e) => { e.stopPropagation(); setShowMenu(!showMenu); }} 
            className="w-6 h-6 flex items-center justify-center rounded-full text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <MoreVertical size={14} />
          </button>
          
          {showMenu && (
            <div className="absolute bottom-full right-0 mb-1 w-32 bg-white dark:bg-slate-800 border border-slate-200 dark:border-white/10 rounded-lg shadow-lg py-1 z-50 animate-in fade-in zoom-in-95">
              <button 
                onClick={(e) => { e.stopPropagation(); setShowMenu(false); setShowModal(true); }}
                className="w-full flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors"
              >
                <Eye size={12} /> View
              </button>
              <button 
                onClick={(e) => { e.stopPropagation(); setShowMenu(false); onRemove(); }}
                className="w-full flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors"
              >
                <Trash2 size={12} /> Remove
              </button>
            </div>
          )}
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in" onClick={() => setShowModal(false)}>
          <div className="relative bg-white dark:bg-slate-900 rounded-2xl max-w-4xl w-full max-h-[90vh] flex flex-col shadow-2xl border border-slate-200 dark:border-white/10 overflow-hidden" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-slate-900/50">
              <div className="flex items-center gap-3 overflow-hidden">
                <div className="w-8 h-8 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-white/5 flex items-center justify-center shrink-0">
                  {getSmallIcon()}
                </div>
                <div className="flex flex-col truncate">
                  <span className="text-sm font-bold truncate dark:text-white">{file.name}</span>
                  <span className="text-xs text-slate-500 uppercase">{file.type || 'Unknown'} • {(file.size / 1024).toFixed(1)} KB</span>
                </div>
              </div>
              <button onClick={() => setShowModal(false)} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-slate-200 dark:hover:bg-white/10 transition-colors">
                <X size={18} />
              </button>
            </div>
            
            <div className="flex-1 overflow-auto p-4 flex items-center justify-center min-h-[300px] bg-slate-100 dark:bg-black/20">
              {file.type.startsWith('image/') && objectUrl ? (
                <img src={objectUrl} alt={file.name} className="max-w-full max-h-full object-contain rounded-lg shadow-sm" />
              ) : file.type === 'application/pdf' && objectUrl ? (
                <iframe src={objectUrl} className="w-full h-[70vh] rounded-lg border-0 bg-white" title={file.name} />
              ) : (
                <div className="flex flex-col items-center gap-4 text-slate-500">
                  <div className="w-24 h-24 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-white/5 flex items-center justify-center shadow-sm">
                     {getFileIcon()}
                  </div>
                  <div className="text-center">
                    <p className="font-medium dark:text-slate-300">Preview not available for this file type</p>
                    <p className="text-sm opacity-70">This file will be analyzed when you send your message.</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
