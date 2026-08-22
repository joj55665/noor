import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { LetterWriter } from './components/LetterWriter/LetterWriter';
import { Proofreader } from './components/Proofreader/Proofreader';
import { ReportGenerator } from './components/ReportGenerator/ReportGenerator';
import { Summarizer } from './components/Summarizer/Summarizer';
import { OcrScanner } from './components/OcrScanner/OcrScanner';
import { SpreadsheetStudio } from './components/SpreadsheetStudio/SpreadsheetStudio';
import { ArchiveView } from './components/Archive/ArchiveView';
import { ModuleType, ArchiveItem } from './types';
import { INITIAL_ARCHIVE_ITEMS } from './data/sampleDocuments';
import { CheckCircle2, Info } from 'lucide-react';

export default function App() {
  const [currentModule, setCurrentModule] = useState<ModuleType>('letter-writer');
  const [archiveItems, setArchiveItems] = useState<ArchiveItem[]>(() => {
    try {
      const saved = localStorage.getItem('ai_office_archive');
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error(e);
    }
    return INITIAL_ARCHIVE_ITEMS;
  });

  const [toastMessage, setToastMessage] = useState<{ text: string; type?: 'success' | 'info' } | null>(null);

  // Cross-module transfer state
  const [transferredLetterBody, setTransferredLetterBody] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem('ai_office_archive', JSON.stringify(archiveItems));
    } catch (e) {
      console.error(e);
    }
  }, [archiveItems]);

  const showToast = (text: string, type: 'success' | 'info' = 'success') => {
    setToastMessage({ text, type });
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  const handleSaveToArchive = (newItemData: Omit<ArchiveItem, 'id' | 'createdAt'>) => {
    const newItem: ArchiveItem = {
      ...newItemData,
      id: `doc-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
      createdAt: new Date().toISOString(),
    };

    setArchiveItems((prev) => [newItem, ...prev]);
    showToast(`تم حفظ "${newItem.title}" في الأرشيف الذكي بنجاح`, 'success');
  };

  const handleDeleteArchiveItem = (id: string) => {
    setArchiveItems((prev) => prev.filter((item) => item.id !== id));
    showToast('تم حذف الوثيقة من الأرشيف', 'info');
  };

  const handleTransferToLetterWriter = (text: string) => {
    setTransferredLetterBody(text);
    setCurrentModule('letter-writer');
    showToast('تم نقل النص إلى صانع الخطابات الرسمية', 'info');
  };

  const handleTransferToProofreader = (text: string) => {
    setCurrentModule('proofreader');
    showToast('تم نقل النص إلى أداة تصحيح الصياغة', 'info');
  };

  const handleExportArchiveBackup = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(archiveItems, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `AI_Office_Archive_Backup_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    showToast('تم تصدير نسخة احتياطية من الأرشيف كاملاً', 'success');
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col text-slate-800 font-tajawal antialiased selection:bg-blue-600 selection:text-white" dir="rtl">
      {/* Top Application Header */}
      <Header
        currentModule={currentModule}
        onSelectModule={setCurrentModule}
        archiveCount={archiveItems.length}
        onOpenQuickSearch={() => setCurrentModule('archive')}
        onExportArchiveBackup={handleExportArchiveBackup}
      />

      {/* Main Layout Body */}
      <div className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 flex flex-col lg:flex-row gap-6">
        {/* Navigation Sidebar */}
        <Sidebar
          currentModule={currentModule}
          onSelectModule={setCurrentModule}
          archiveCount={archiveItems.length}
        />

        {/* Dynamic Workspace Panel */}
        <main className="flex-1 min-w-0">
          {/* Active Tab View Rendering */}
          {currentModule === 'letter-writer' && (
            <LetterWriter
              initialBodyContent={transferredLetterBody || undefined}
              onSaveToArchive={handleSaveToArchive}
            />
          )}

          {currentModule === 'proofreader' && (
            <Proofreader
              onTransferToLetterWriter={handleTransferToLetterWriter}
              onSaveToArchive={handleSaveToArchive}
            />
          )}

          {currentModule === 'report-generator' && (
            <ReportGenerator
              onSaveToArchive={handleSaveToArchive}
            />
          )}

          {currentModule === 'summarizer' && (
            <Summarizer
              onSaveToArchive={handleSaveToArchive}
            />
          )}

          {currentModule === 'ocr-scanner' && (
            <OcrScanner
              onTransferToLetterWriter={handleTransferToLetterWriter}
              onTransferToProofreader={handleTransferToProofreader}
              onSaveToArchive={handleSaveToArchive}
            />
          )}

          {currentModule === 'spreadsheet-studio' && (
            <SpreadsheetStudio
              onSaveToArchive={handleSaveToArchive}
            />
          )}

          {currentModule === 'archive' && (
            <ArchiveView
              items={archiveItems}
              onDeleteItem={handleDeleteArchiveItem}
              onNavigateToTab={(tab: ModuleType) => setCurrentModule(tab)}
            />
          )}
        </main>
      </div>

      {/* Toast Notification Popup */}
      {toastMessage && (
        <div className="fixed bottom-6 left-6 z-50 animate-in fade-in slide-in-from-bottom-5 duration-200">
          <div
            className={`flex items-center gap-3 px-4 py-3 rounded-2xl shadow-xl border text-xs font-bold text-white ${
              toastMessage.type === 'info'
                ? 'bg-slate-900 border-slate-700'
                : 'bg-emerald-700 border-emerald-600'
            }`}
          >
            {toastMessage.type === 'info' ? (
              <Info className="w-4 h-4 text-blue-300 shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />
            )}
            <span>{toastMessage.text}</span>
          </div>
        </div>
      )}
    </div>
  );
}
