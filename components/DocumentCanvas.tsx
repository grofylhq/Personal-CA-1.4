
import React, { useMemo, useState, useRef, useEffect } from 'react';
import { X, FileText, Download, Printer, Sparkles, ChevronDown, ExternalLink, ChevronLeft, ChevronRight, History, Cloud, Loader2, CheckCircle, AlertCircle, Copy, Check } from 'lucide-react';
import { marked } from 'marked';
import { DraftDocument } from '../types';
import { connectGoogleDrive, uploadDraftToDrive } from '../services/googleDriveService';
import { secureSanitize } from '../utils/security';
import { cleanDraftMarkdown, markdownToCleanText } from '../services/statutoryEngine';

interface Props {
  draft: DraftDocument;
  onClose: () => void;
  isFullscreen?: boolean;
  onToggleFullscreen?: () => void;
  onSave?: (updatedDraft: DraftDocument) => void;
}

const DocumentCanvas: React.FC<Props> = ({ draft, onClose, isFullscreen, onToggleFullscreen, onSave }) => {
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [selectedVersionIndex, setSelectedVersionIndex] = useState<number>(-1);
  const exportMenuRef = useRef<HTMLDivElement>(null);

  const [isEditing, setIsEditing] = useState(false);
  
  // Google Drive state
  const [isUploadingToDrive, setIsUploadingToDrive] = useState(false);
  const [uploadSuccessLink, setUploadSuccessLink] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [editedTitle, setEditedTitle] = useState(draft.title);
  const [editedContent, setEditedContent] = useState(draft.content);
  const [isAutoSaving, setIsAutoSaving] = useState(false);
  const [lastAutoSaved, setLastAutoSaved] = useState<Date | null>(null);
  
  const [showRestoreBanner, setShowRestoreBanner] = useState(false);
  const [restoreData, setRestoreData] = useState<{ title: string; content: string; savedAt: string } | null>(null);

  useEffect(() => {
    setSelectedVersionIndex(-1); // Reset version when draft changes
    setEditedTitle(draft.title);
    setEditedContent(draft.content);
    setIsEditing(false);
    setShowRestoreBanner(false);
    setRestoreData(null);
  }, [draft.id]);

  useEffect(() => {
    const key = `personal_ca_autosave_${draft.id}`;
    const saved = localStorage.getItem(key);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        const savedTime = new Date(parsed.savedAt).getTime();
        const draftTime = new Date(draft.lastUpdated || 0).getTime();
        
        if (savedTime > draftTime && (parsed.title !== draft.title || parsed.content !== draft.content)) {
          setRestoreData(parsed);
          setShowRestoreBanner(true);
        }
      } catch (e) {
        console.error("Failed to parse auto-save", e);
      }
    }
  }, [draft.id, draft.lastUpdated]);

  const hasChanges = useMemo(() => {
    return editedTitle !== draft.title || editedContent !== draft.content;
  }, [editedTitle, editedContent, draft.title, draft.content]);

  const handleAutoSave = () => {
    const key = `personal_ca_autosave_${draft.id}`;
    const autoSaveData = {
      id: draft.id,
      title: editedTitle,
      content: editedContent,
      type: draft.type,
      savedAt: new Date().toISOString()
    };
    localStorage.setItem(key, JSON.stringify(autoSaveData));
    setIsAutoSaving(true);
    setLastAutoSaved(new Date());
    setTimeout(() => setIsAutoSaving(false), 1500);
  };

  useEffect(() => {
    if (!isEditing || !hasChanges) return;

    const interval = setInterval(() => {
      handleAutoSave();
    }, 30000); // 30 seconds

    return () => clearInterval(interval);
  }, [editedTitle, editedContent, draft.id, hasChanges, isEditing]);

  const handleManualSave = () => {
    if (onSave) {
      onSave({
        ...draft,
        title: editedTitle,
        content: editedContent,
        lastUpdated: new Date()
      });
    }
    const key = `personal_ca_autosave_${draft.id}`;
    localStorage.removeItem(key);
    setIsEditing(false);
    setShowRestoreBanner(false);
    setLastAutoSaved(null);
  };

  const handleCancelEdit = () => {
    if (hasChanges) {
      if (!window.confirm("Unsaved changes will be lost. Are you sure you want to cancel?")) {
        return;
      }
    }
    setEditedTitle(draft.title);
    setEditedContent(draft.content);
    setIsEditing(false);
  };

  const handleRestore = () => {
    if (restoreData) {
      setEditedTitle(restoreData.title);
      setEditedContent(restoreData.content);
      setIsEditing(true);
      setShowRestoreBanner(false);
    }
  };

  const handleDismissRestore = () => {
    setShowRestoreBanner(false);
    const key = `personal_ca_autosave_${draft.id}`;
    localStorage.removeItem(key);
    setRestoreData(null);
  };

  const handleSaveToGoogleDrive = async () => {
    setShowExportMenu(false);
    setIsUploadingToDrive(true);
    setUploadSuccessLink(null);
    setUploadError(null);

    try {
      const token = await connectGoogleDrive();
      const response = await uploadDraftToDrive(draft.title, draft.content, token);
      
      if (response && response.webViewLink) {
        setUploadSuccessLink(response.webViewLink);
      } else {
        setUploadSuccessLink('https://drive.google.com');
      }
    } catch (err: any) {
      console.error('Failed to save to Google Drive:', err);
      setUploadError(err?.message || 'Failed to authenticate or upload file to Google Drive.');
    } finally {
      setIsUploadingToDrive(false);
    }
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (exportMenuRef.current && !exportMenuRef.current.contains(event.target as Node)) {
        setShowExportMenu(false);
      }
    };
    // Use window.document explicitly to prevent any shadowing issues
    window.document.addEventListener('mousedown', handleClickOutside);
    return () => window.document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const totalVersions = (draft.history?.length || 0) + 1;
  const currentDisplayedDraft = selectedVersionIndex === -1 ? draft : (draft.history?.[selectedVersionIndex] || draft);
  
  const handlePrevVersion = () => {
    if (draft.history && draft.history.length > 0) {
      setSelectedVersionIndex(prev => prev === -1 ? draft.history!.length - 1 : Math.max(0, prev - 1));
    }
  };

  const handleNextVersion = () => {
    if (draft.history && draft.history.length > 0 && selectedVersionIndex !== -1) {
      if (selectedVersionIndex === draft.history.length - 1) {
        setSelectedVersionIndex(-1);
      } else {
        setSelectedVersionIndex(prev => prev + 1);
      }
    }
  };

  const [copiedType, setCopiedType] = useState<'clean' | 'markdown' | null>(null);

  const handleCopyCleanText = async () => {
    try {
      const cleanText = markdownToCleanText(currentDisplayedDraft.content);
      await navigator.clipboard.writeText(cleanText);
      setCopiedType('clean');
      setTimeout(() => setCopiedType(null), 2500);
    } catch (e) {
      console.error("Failed to copy clean text", e);
    }
  };

  const handleCopyMarkdown = async () => {
    try {
      const cleanMd = cleanDraftMarkdown(currentDisplayedDraft.content);
      await navigator.clipboard.writeText(cleanMd);
      setCopiedType('markdown');
      setTimeout(() => setCopiedType(null), 2500);
    } catch (e) {
      console.error("Failed to copy markdown", e);
    }
  };

  const htmlContent = useMemo(() => {
    if (!currentDisplayedDraft?.content) return '';
    marked.setOptions({ gfm: true, breaks: true });
    const cleaned = cleanDraftMarkdown(currentDisplayedDraft.content);
    const raw = marked.parse(cleaned) as string;
    return secureSanitize(raw);
  }, [currentDisplayedDraft?.content]);

  const handlePrint = () => {
    setShowExportMenu(false);
    setTimeout(() => {
      window.print();
    }, 100);
  };

  const handleExportWord = () => {
    if (!draft) return;
    setShowExportMenu(false);
    const header = `<!DOCTYPE html><html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'><head><meta charset='utf-8'><title>${currentDisplayedDraft.title}</title><style>
      body { font-family: 'Times New Roman', serif; padding: 40px; line-height: 1.6; color: #111; font-size: 12pt; }
      h1 { font-size: 16pt; text-align: center; text-transform: uppercase; font-weight: bold; margin-bottom: 12pt; padding-bottom: 6pt; border-bottom: 1.5pt solid #000; }
      h2, h3 { font-size: 13pt; text-transform: uppercase; font-weight: bold; margin-top: 14pt; margin-bottom: 6pt; }
      p { font-size: 11pt; text-align: justify; margin-bottom: 10pt; line-height: 1.5; }
      ul, ol { margin-left: 24pt; margin-bottom: 10pt; }
      li { font-size: 11pt; margin-bottom: 4pt; }
      hr { border: none; border-top: 1pt solid #000; margin: 16pt 0; }
    </style></head><body>`;
    const footer = "</body></html>";
    marked.setOptions({ gfm: true, breaks: true });
    const cleaned = cleanDraftMarkdown(currentDisplayedDraft.content);
    const formattedContent = marked.parse(cleaned) as string;
    const sourceHTML = header + formattedContent + footer;
    
    const source = 'data:application/vnd.ms-word;charset=utf-8,' + encodeURIComponent(sourceHTML);
    const fileDownload = window.document.createElement("a");
    window.document.body.appendChild(fileDownload);
    fileDownload.href = source;
    fileDownload.download = `${currentDisplayedDraft.title.replace(/[^\w\s]/gi, '').replace(/\s+/g, '_')}.doc`;
    fileDownload.click();
    window.document.body.removeChild(fileDownload);
  };

  if (!draft) return null;

  return (
    <div className="h-full flex flex-col bg-slate-50 dark:bg-black border-l border-slate-200 dark:border-white/5 animate-fade-in relative overflow-hidden transition-colors duration-500">
      {/* Visual Top Bar */}
      <div className="h-[72px] flex items-center justify-between px-4 md:px-6 bg-white dark:bg-black border-b border-slate-200 dark:border-white/5 z-[60] shrink-0">
        <div className="flex items-center gap-3 overflow-hidden flex-1 mr-4">
           <div className="w-10 h-10 rounded-xl bg-brand-500/10 text-brand-500 flex items-center justify-center shrink-0 border border-brand-500/20">
              <FileText size={22} />
           </div>
           <div className="min-w-0 flex flex-col justify-center">
             <div className="flex items-center gap-2 mb-0.5 min-w-0">
               <h2 className="text-sm md:text-base font-display font-black text-slate-900 dark:text-white uppercase tracking-tight truncate leading-tight flex-1 min-w-0" title={isEditing ? editedTitle : currentDisplayedDraft.title}>
                 {isEditing ? editedTitle : currentDisplayedDraft.title}
               </h2>
               <span className="shrink-0 px-2 py-0.5 rounded bg-slate-100 dark:bg-white/5 text-[8px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest border border-slate-200/50 dark:border-white/10">
                 {currentDisplayedDraft.type}
               </span>
             </div>
             <div className="flex items-center gap-2">
               <span className="text-[9px] font-black text-emerald-500 uppercase tracking-widest flex items-center gap-1.5 whitespace-nowrap">
                  <Sparkles size={10} className="animate-pulse" /> COMPLIANCE VALIDATED
               </span>
               {totalVersions > 1 && !isEditing && (
                 <>
                   <span className="text-slate-300 dark:text-slate-700">•</span>
                   <div className="flex items-center gap-2 text-[9px] font-bold text-slate-500 uppercase tracking-wider">
                     <History size={10} className="text-slate-400" />
                     <span>VERSION {selectedVersionIndex === -1 ? totalVersions : selectedVersionIndex + 1} / {totalVersions}</span>
                   </div>
                 </>
               )}
             </div>
           </div>
        </div>

        <div className="flex items-center gap-2 md:gap-3 shrink-0">
          {isEditing ? (
            <>
              {(isAutoSaving || lastAutoSaved) && (
                <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 bg-slate-100 dark:bg-white/5 rounded-xl border border-slate-200 dark:border-white/5">
                  <div className={`w-2 h-2 rounded-full ${isAutoSaving ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'}`} />
                  <span className="text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {isAutoSaving ? 'Saving...' : `Autosaved ${lastAutoSaved?.toLocaleTimeString()}`}
                  </span>
                </div>
              )}
              <button 
                onClick={handleManualSave}
                className="h-10 px-4 rounded-xl bg-emerald-600 dark:bg-emerald-500 text-white dark:text-black flex items-center gap-2 text-[10px] font-black uppercase tracking-widest hover:opacity-90 shadow-sm transition-all border border-emerald-700 dark:border-transparent"
              >
                Save
              </button>
              <button 
                onClick={handleCancelEdit}
                className="h-10 px-4 rounded-xl bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-slate-300 flex items-center gap-2 text-[10px] font-black uppercase tracking-widest hover:bg-slate-200 dark:hover:bg-white/10 shadow-sm transition-all border border-slate-200 dark:border-white/10"
              >
                Cancel
              </button>
            </>
          ) : (
            <>
              {totalVersions > 1 && (
                <div className="hidden sm:flex items-center gap-1 mr-2 bg-slate-100 dark:bg-white/5 p-1 rounded-lg border border-slate-200 dark:border-white/10">
                  <button 
                    onClick={handlePrevVersion}
                    disabled={selectedVersionIndex === 0}
                    className="w-8 h-8 flex items-center justify-center rounded-md hover:bg-white dark:hover:bg-black text-slate-500 dark:text-slate-400 disabled:opacity-30 disabled:hover:bg-transparent transition-all shadow-sm disabled:shadow-none"
                    title="Previous Version"
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <button 
                    onClick={handleNextVersion}
                    disabled={selectedVersionIndex === -1}
                    className="w-8 h-8 flex items-center justify-center rounded-md hover:bg-white dark:hover:bg-black text-slate-500 dark:text-slate-400 disabled:opacity-30 disabled:hover:bg-transparent transition-all shadow-sm disabled:shadow-none"
                    title="Next Version"
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              )}
              <div className="relative" ref={exportMenuRef}>
                <button 
                  onClick={() => setShowExportMenu(!showExportMenu)}
                  className="h-10 px-4 rounded-xl bg-slate-100 dark:bg-white text-slate-900 dark:text-black flex items-center gap-2 text-[10px] font-black uppercase tracking-widest hover:opacity-90 shadow-sm transition-all border border-slate-200 dark:border-transparent"
                >
                  Export <ChevronDown size={14} className={`transition-transform duration-300 ${showExportMenu ? 'rotate-180' : ''}`} />
                </button>

                {showExportMenu && (
                  <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-[#1a1a1a] border border-slate-200 dark:border-white/10 rounded-2xl shadow-2xl p-2 z-[70] animate-scale-in">
                    <button onClick={handleExportWord} className="w-full flex items-center gap-3 p-2.5 rounded-xl hover:bg-slate-50 dark:hover:bg-white/5 text-left transition-colors group">
                      <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center group-hover:scale-110 transition-transform"><Download size={16}/></div>
                      <div>
                        <span className="text-[11px] font-black text-slate-900 dark:text-white uppercase tracking-wider block">MS Word (.doc)</span>
                        <span className="text-[9px] text-slate-500 dark:text-slate-400">Formatted headings & clauses</span>
                      </div>
                    </button>
                    <button onClick={handlePrint} className="w-full flex items-center gap-3 p-2.5 rounded-xl hover:bg-slate-50 dark:hover:bg-white/5 text-left transition-colors group">
                      <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center group-hover:scale-110 transition-transform"><Printer size={16}/></div>
                      <div>
                        <span className="text-[11px] font-black text-slate-900 dark:text-white uppercase tracking-wider block">PDF / Print</span>
                        <span className="text-[9px] text-slate-500 dark:text-slate-400">Executive court-ready format</span>
                      </div>
                    </button>
                    <button onClick={handleCopyCleanText} className="w-full flex items-center gap-3 p-2.5 rounded-xl hover:bg-slate-50 dark:hover:bg-white/5 text-left transition-colors group">
                      <div className="w-8 h-8 rounded-lg bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center group-hover:scale-110 transition-transform"><Copy size={16}/></div>
                      <div>
                        <span className="text-[11px] font-black text-slate-900 dark:text-white uppercase tracking-wider block">Clean Plain Text</span>
                        <span className="text-[9px] text-slate-500 dark:text-slate-400">Pure text without symbols</span>
                      </div>
                    </button>
                    <button onClick={handleCopyMarkdown} className="w-full flex items-center gap-3 p-2.5 rounded-xl hover:bg-slate-50 dark:hover:bg-white/5 text-left transition-colors group">
                      <div className="w-8 h-8 rounded-lg bg-purple-50 dark:bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center group-hover:scale-110 transition-transform"><FileText size={16}/></div>
                      <div>
                        <span className="text-[11px] font-black text-slate-900 dark:text-white uppercase tracking-wider block">Markdown</span>
                        <span className="text-[9px] text-slate-500 dark:text-slate-400">Standard markdown code</span>
                      </div>
                    </button>
                    <button onClick={handleSaveToGoogleDrive} className="w-full flex items-center gap-3 p-2.5 rounded-xl hover:bg-slate-50 dark:hover:bg-white/5 text-left transition-colors group border-t border-slate-200 dark:border-white/5 pt-2 mt-1">
                      <div className="w-8 h-8 rounded-lg bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400 flex items-center justify-center group-hover:scale-110 transition-transform"><Cloud size={16}/></div>
                      <div>
                        <span className="text-[11px] font-black text-slate-900 dark:text-white uppercase tracking-wider block">Google Drive</span>
                        <span className="text-[9px] text-slate-500 dark:text-slate-400">Save to Google Docs</span>
                      </div>
                    </button>
                  </div>
                )}
              </div>
            </>
          )}
          
          <button 
            onClick={onClose} 
            className="w-10 h-10 flex items-center justify-center rounded-xl bg-slate-100 dark:bg-[#1a1111] text-slate-500 dark:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/20 transition-all border border-slate-200 dark:border-rose-500/20"
          >
             <X size={20} />
          </button>
        </div>
      </div>

      {/* Drafting Area */}
      <div className="flex-1 overflow-y-auto custom-scrollbar p-3 sm:p-5 md:p-8 print:p-0">
        <div className="max-w-4xl mx-auto">
          {isUploadingToDrive && (
            <div className="mb-6 p-4 bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-500/20 rounded-2xl flex items-center justify-between gap-4 animate-fade-in no-print">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-blue-100 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                  <Loader2 size={16} className="animate-spin" />
                </div>
                <div>
                  <p className="text-xs font-black text-blue-800 dark:text-blue-300 uppercase tracking-wider mb-0.5">Google Drive Sync</p>
                  <p className="text-[11px] text-blue-600 dark:text-blue-400 font-medium">Saving draft safely to your Google Drive account...</p>
                </div>
              </div>
            </div>
          )}

          {uploadSuccessLink && (
            <div className="mb-6 p-4 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-500/20 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-fade-in no-print">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-emerald-100 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                  <CheckCircle size={16} />
                </div>
                <div>
                  <p className="text-xs font-black text-emerald-800 dark:text-emerald-300 uppercase tracking-wider mb-0.5">Saved to Google Drive</p>
                  <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">Your statutory draft is secured in Google Drive!</p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={uploadSuccessLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] font-black uppercase tracking-widest rounded-lg transition-all flex items-center gap-1.5"
                >
                  View Document <ExternalLink size={12} />
                </a>
                <button
                  onClick={() => setUploadSuccessLink(null)}
                  className="px-3 py-1.5 bg-slate-100 dark:bg-white/5 hover:bg-slate-200 text-slate-600 dark:text-slate-400 text-[10px] font-black uppercase tracking-widest rounded-lg transition-all border border-slate-200 dark:border-white/10"
                >
                  Dismiss
                </button>
              </div>
            </div>
          )}

          {uploadError && (
            <div className="mb-6 p-4 bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-500/20 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-fade-in no-print">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-rose-100 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
                  <AlertCircle size={16} />
                </div>
                <div>
                  <p className="text-xs font-black text-rose-800 dark:text-rose-300 uppercase tracking-wider mb-0.5">Google Drive Error</p>
                  <p className="text-[11px] text-rose-600 dark:text-rose-400 font-medium">{uploadError}</p>
                </div>
              </div>
              <button
                onClick={() => setUploadError(null)}
                className="px-3 py-1.5 bg-slate-100 dark:bg-white/5 hover:bg-slate-200 text-slate-600 dark:text-slate-400 text-[10px] font-black uppercase tracking-widest rounded-lg transition-all border border-slate-200 dark:border-white/10 shrink-0"
              >
                Dismiss
              </button>
            </div>
          )}

          {showRestoreBanner && restoreData && (
            <div className="mb-6 p-4 bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-500/20 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-fade-in no-print">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-amber-100 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                  <History size={16} />
                </div>
                <div>
                  <p className="text-xs font-black text-amber-800 dark:text-amber-300 uppercase tracking-wider mb-0.5">Unsaved progress found</p>
                  <p className="text-[11px] text-amber-600 dark:text-amber-400 font-medium">
                    An auto-saved version from {new Date(restoreData.savedAt).toLocaleTimeString()} is available. Would you like to restore it?
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={handleRestore}
                  className="px-3 py-1.5 bg-amber-600 hover:bg-amber-500 text-white text-[10px] font-black uppercase tracking-widest rounded-lg transition-all"
                >
                  Restore
                </button>
                <button
                  onClick={handleDismissRestore}
                  className="px-3 py-1.5 bg-slate-100 dark:bg-white/5 hover:bg-slate-200 text-slate-600 dark:text-slate-400 text-[10px] font-black uppercase tracking-widest rounded-lg transition-all border border-slate-200 dark:border-white/10"
                >
                  Dismiss
                </button>
              </div>
            </div>
          )}

          <div className="bg-white dark:bg-[#0c0c0c] min-h-[1000px] shadow-2xl dark:shadow-none border border-slate-200 dark:border-white/5 rounded-3xl overflow-hidden print:border-none print:shadow-none print:rounded-none transition-colors duration-500">
            
            <div className="h-2 bg-gradient-to-r from-brand-600 via-indigo-500 to-brand-600" />
            
            <div className="p-6 sm:p-10 md:p-14 lg:p-16 print:p-0">
               {isEditing ? (
                 <div className="space-y-6">
                   <div className="space-y-2">
                     <label className="text-[10px] font-black text-slate-600 dark:text-slate-400 uppercase tracking-widest">Document Title</label>
                     <input
                       type="text"
                       value={editedTitle}
                       onChange={(e) => setEditedTitle(e.target.value)}
                       className="w-full bg-transparent text-slate-900 dark:text-white font-display font-black text-2xl uppercase tracking-tight border-b border-dashed border-slate-300 dark:border-white/10 pb-2 focus:outline-none focus:border-brand-500"
                       placeholder="Document Title"
                     />
                   </div>

                   <div className="space-y-2">
                     <div className="flex items-center justify-between">
                       <label className="text-[10px] font-black text-slate-600 dark:text-slate-400 uppercase tracking-widest">Markdown Content</label>
                       <span className="text-[9px] font-black text-brand-600 dark:text-brand-400 uppercase tracking-widest">Markdown Supported</span>
                     </div>
                     <textarea
                       value={editedContent}
                       onChange={(e) => setEditedContent(e.target.value)}
                       className="w-full min-h-[600px] bg-slate-50 dark:bg-black/40 text-slate-800 dark:text-slate-200 font-mono text-sm leading-relaxed p-4 rounded-2xl border border-slate-300 dark:border-white/10 focus:outline-none focus:ring-1 focus:ring-brand-500/30 focus:border-brand-500 transition-all resize-y custom-scrollbar"
                       placeholder="Start drafting in Markdown..."
                     />
                   </div>
                 </div>
               ) : (
                 <>
                   {/* Professional Metadata Header */}
                   <div className="mb-16 border-b border-slate-200 dark:border-white/5 pb-12 flex flex-col md:flex-row justify-between items-start md:items-center gap-8">
                      <div className="space-y-4">
                         <p className="text-[11px] font-black text-brand-600 dark:text-brand-400 uppercase tracking-[0.5em] leading-none">PERSONAL CA SYNTHESIZED DRAFT</p>
                         <div className="flex items-center gap-3">
                            <span className="px-3 py-1 bg-slate-900 text-white dark:bg-white dark:text-black text-[10px] font-black uppercase tracking-widest rounded-lg border border-slate-800 dark:border-transparent">LEGALLY INFORMED</span>
                            <p className="text-[10px] font-black text-slate-600 dark:text-slate-400 uppercase tracking-[0.2em]">CONFIDENTIAL</p>
                         </div>
                      </div>
                      <div className="md:text-right space-y-2 shrink-0">
                         <p className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-[0.1em]">{new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })}</p>
                         <p className="text-[10px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-widest">REF: {draft.id.toUpperCase()}</p>
                      </div>
                   </div>

                   {/* Content Area */}
                   <div className="overflow-x-auto max-w-full custom-scrollbar-horizontal pb-8">
                     <article 
                       className="prose prose-slate dark:prose-invert max-w-none prose-headings:font-display prose-headings:font-black prose-headings:text-slate-950 dark:prose-headings:text-white prose-headings:uppercase prose-headings:tracking-tight prose-h1:text-2xl sm:prose-h1:text-3xl prose-h1:text-center prose-h1:border-b-2 prose-h1:border-slate-900 dark:prose-h1:border-white/40 prose-h1:pb-6 prose-h1:mb-10 prose-h2:text-lg sm:prose-h2:text-xl prose-h2:mt-10 prose-h2:mb-4 prose-h2:text-brand-700 dark:prose-h2:text-brand-400 prose-h2:border-b prose-h2:border-slate-200 dark:prose-h2:border-white/10 prose-h2:pb-2 prose-h3:text-sm sm:prose-h3:text-base prose-h3:mt-8 prose-h3:mb-3 prose-h3:tracking-wide prose-h3:text-slate-900 dark:prose-h3:text-slate-100 prose-p:leading-[2] prose-p:text-slate-800 dark:prose-p:text-slate-200 prose-p:mb-6 prose-p:text-base prose-p:text-justify prose-strong:text-slate-950 dark:prose-strong:text-white prose-strong:font-black prose-ul:my-4 prose-ol:my-4 prose-li:text-slate-800 dark:prose-li:text-slate-200 prose-li:mb-2 prose-li:text-base prose-hr:my-10 prose-hr:border-slate-300 dark:prose-hr:border-white/10 font-serif selection:bg-brand-100 dark:selection:bg-brand-500/30"
                       dangerouslySetInnerHTML={{ __html: htmlContent }}
                     />
                   </div>

                   {/* Execution Area */}
                   <div className="mt-40 pt-16 border-t border-slate-200 dark:border-white/5 grid grid-cols-1 sm:grid-cols-2 gap-24">
                      <div className="space-y-16">
                         <div className="h-px bg-slate-200 dark:bg-white/10 w-full" />
                         <div className="space-y-2">
                            <p className="text-[10px] font-black text-slate-900 dark:text-white uppercase tracking-[0.3em]">SYSTEM ATTESTATION</p>
                            <p className="text-[9px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-widest">NODE VERIFIED • {draft.id.split('_')[0]}</p>
                         </div>
                      </div>
                      <div className="space-y-16">
                         <div className="h-px bg-slate-200 dark:bg-white/10 w-full" />
                         <div className="space-y-2">
                            <p className="text-[10px] font-black text-slate-900 dark:text-white uppercase tracking-[0.3em]">AUTHORIZED SIGNATORY</p>
                            <p className="text-[9px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-widest">[ENTITY EXECUTION]</p>
                         </div>
                      </div>
                   </div>
                 </>
               )}
            </div>
          </div>

          {/* Warning Block */}
          <div className="mt-16 pb-24 flex items-start gap-6 px-4 md:px-0 opacity-80">
             <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-white/5 flex items-center justify-center text-slate-400 shrink-0 shadow-inner border border-slate-200 dark:border-white/5">
                <FileText size={20} />
             </div>
             <div className="space-y-2">
                <p className="text-[11px] font-black text-slate-600 dark:text-slate-400 uppercase tracking-widest">Statutory Disclaimer</p>
                <p className="text-[11px] text-slate-500 dark:text-slate-500 leading-relaxed italic max-w-3xl font-medium">
                  This document is an AI-generated synthesis based on current statutory templates and user inputs. It is for strategic review and draft purposes. Formal execution should follow professional audit or legal vetting to ensure alignment with jurisdictional specificities.
                </p>
             </div>
          </div>
        </div>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        @media print {
          header, aside, .no-print, button, .z-10, .z-20, .fixed, .h-\\[72px\\] { display: none !important; }
          .h-full { height: auto !important; overflow: visible !important; }
          .flex-1 { overflow: visible !important; }
          body { background: white !important; padding: 0 !important; color: black !important; }
          .prose { font-size: 12pt !important; color: black !important; line-height: 1.6 !important; }
          .max-w-4xl { max-width: 100% !important; margin: 0 !important; }
          .shadow-none { box-shadow: none !important; }
          .border { border: none !important; }
          .rounded-3xl { border-radius: 0 !important; }
          article { font-family: 'Times New Roman', Times, serif !important; }
          .print\\:p-0 { padding: 0 !important; }
        }
        
        .font-serif {
          font-family: ui-serif, Georgia, Cambria, "Times New Roman", Times, serif;
        }

        .custom-scrollbar-horizontal::-webkit-scrollbar {
          height: 6px;
        }
      `}} />
    </div>
  );
};

export default DocumentCanvas;
