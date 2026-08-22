import React, { useState } from 'react';
import {
  FolderArchive,
  Search,
  Filter,
  FileText,
  BarChart3,
  FileSearch,
  ScanLine,
  TableProperties,
  MessageSquare,
  Printer,
  Download,
  Trash2,
  Eye,
  Calendar,
  Tag,
  Stamp,
  PenTool,
  Paperclip,
  X,
  Plus,
} from 'lucide-react';
import { ArchiveItem } from '../../types';
import { printFormattedDocument, exportLetterToDocx, exportReportToDocx, exportSpreadsheetStudio } from '../../utils/exportUtils';
import { DocumentChatModal } from '../DocumentChat/DocumentChatModal';

interface ArchiveViewProps {
  items: ArchiveItem[];
  onDeleteItem: (id: string) => void;
  onNavigateToTab?: (tab: any) => void;
}

export const ArchiveView: React.FC<ArchiveViewProps> = ({
  items,
  onDeleteItem,
  onNavigateToTab,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [chatDoc, setChatDoc] = useState<ArchiveItem | null>(null);
  const [previewDoc, setPreviewDoc] = useState<ArchiveItem | null>(null);

  // Extract all unique tags
  const allTags = Array.from(new Set(items.flatMap((item) => item.tags || [])));

  // Filter items
  const filteredItems = items.filter((item) => {
    const matchesSearch =
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.referenceNumber && item.referenceNumber.includes(searchQuery));

    const matchesType = selectedType === 'all' || item.type === selectedType;
    const matchesTag = !selectedTag || item.tags?.includes(selectedTag);

    return matchesSearch && matchesType && matchesTag;
  });

  const getTypeIcon = (type: ArchiveItem['type']) => {
    switch (type) {
      case 'letter':
        return <FileText className="w-4 h-4 text-blue-600" />;
      case 'report':
        return <BarChart3 className="w-4 h-4 text-purple-600" />;
      case 'summary':
        return <FileSearch className="w-4 h-4 text-amber-600" />;
      case 'ocr':
        return <ScanLine className="w-4 h-4 text-rose-600" />;
      case 'spreadsheet':
        return <TableProperties className="w-4 h-4 text-teal-600" />;
      default:
        return <FileText className="w-4 h-4 text-slate-600" />;
    }
  };

  const getTypeName = (type: ArchiveItem['type']) => {
    switch (type) {
      case 'letter':
        return 'خطاب رسمي';
      case 'report':
        return 'تقرير إداري';
      case 'summary':
        return 'ملخص مستند';
      case 'ocr':
        return 'مسح ضوئي OCR';
      case 'spreadsheet':
        return 'جدول Excel';
      default:
        return 'وثيقة';
    }
  };

  const handleExportDoc = (item: ArchiveItem) => {
    if (item.type === 'letter' && item.structuredData) {
      exportLetterToDocx(item.structuredData);
    } else if (item.type === 'report' && item.structuredData) {
      exportReportToDocx(item.structuredData);
    } else if (item.type === 'spreadsheet' && item.structuredData) {
      exportSpreadsheetStudio(item.structuredData);
    } else {
      // General print/pdf
      printFormattedDocument('archive-preview-content', item.title);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header & Search Bar */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-1.5 bg-indigo-100 text-indigo-700 rounded-lg">
                <FolderArchive className="w-5 h-5" />
              </span>
              <h2 className="text-lg font-bold text-slate-900 font-cairo">
                أرشيف الوثائق والمستندات الذكي والبحث المتقدم
              </h2>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              أرشفة إلكترونية وفهرسة بالذكاء الاصطناعي مع إمكانية استجواب المستندات والبحث النصي
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs text-slate-500 font-medium">
              إجمالي الوثائق: <strong className="text-slate-900">{items.length}</strong>
            </span>
          </div>
        </div>

        {/* Search input */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-3.5" />
          <input
            id="archive-search-input"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="ابحث بالرقم المرجعي، عنوان المعاملة، المحتوى، أو الجهة المصدرة..."
            className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl py-3 pr-10 pl-4 text-slate-900 focus:bg-white focus:border-indigo-500 outline-hidden font-medium"
          />
        </div>

        {/* Category tabs */}
        <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-slate-100">
          <button
            onClick={() => {
              setSelectedType('all');
              setSelectedTag(null);
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              selectedType === 'all' && !selectedTag
                ? 'bg-slate-900 text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            جميع الوثائق ({items.length})
          </button>
          <button
            onClick={() => setSelectedType('letter')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 ${
              selectedType === 'letter'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>خطابات ({items.filter((i) => i.type === 'letter').length})</span>
          </button>
          <button
            onClick={() => setSelectedType('report')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 ${
              selectedType === 'report'
                ? 'bg-purple-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            <span>تقارير ({items.filter((i) => i.type === 'report').length})</span>
          </button>
          <button
            onClick={() => setSelectedType('ocr')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 ${
              selectedType === 'ocr'
                ? 'bg-rose-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            <ScanLine className="w-3.5 h-3.5" />
            <span>مسح ضوئي OCR ({items.filter((i) => i.type === 'ocr').length})</span>
          </button>
          <button
            onClick={() => setSelectedType('spreadsheet')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 ${
              selectedType === 'spreadsheet'
                ? 'bg-teal-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            <TableProperties className="w-3.5 h-3.5" />
            <span>جداول Excel ({items.filter((i) => i.type === 'spreadsheet').length})</span>
          </button>
          <button
            onClick={() => setSelectedType('summary')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 ${
              selectedType === 'summary'
                ? 'bg-amber-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            <FileSearch className="w-3.5 h-3.5" />
            <span>ملخصات ({items.filter((i) => i.type === 'summary').length})</span>
          </button>
        </div>

        {/* Tags Cloud */}
        {allTags.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            <span className="text-[11px] text-slate-400 font-semibold flex items-center gap-1">
              <Tag className="w-3 h-3" /> الوسوم:
            </span>
            {allTags.map((tag, idx) => (
              <button
                key={idx}
                onClick={() => setSelectedTag(selectedTag === tag ? null : tag)}
                className={`text-[11px] px-2.5 py-0.5 rounded-full transition-all ${
                  selectedTag === tag
                    ? 'bg-indigo-600 text-white font-bold'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                }`}
              >
                #{tag}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Documents Grid */}
      {filteredItems.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition-all p-5 flex flex-col justify-between space-y-4 group"
            >
              {/* Top metadata */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-xs font-bold text-slate-700 bg-slate-100 px-2.5 py-1 rounded-lg">
                    {getTypeIcon(item.type)}
                    <span>{getTypeName(item.type)}</span>
                  </span>
                  <span className="text-[11px] text-slate-400 flex items-center gap-1 font-mono">
                    <Calendar className="w-3 h-3" /> {item.date}
                  </span>
                </div>

                <h3 className="font-bold text-sm text-slate-900 font-cairo line-clamp-1 group-hover:text-blue-600 transition-colors">
                  {item.title}
                </h3>

                {item.referenceNumber && (
                  <div className="text-[11px] text-indigo-700 font-mono font-bold bg-indigo-50 px-2 py-0.5 rounded inline-block">
                    الرقم: {item.referenceNumber}
                  </div>
                )}

                <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                  {item.summary}
                </p>

                {/* Badges & Tags */}
                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  {item.hasStampOrSignature && (
                    <span className="text-[10px] bg-emerald-50 text-emerald-800 font-bold px-2 py-0.5 rounded flex items-center gap-1 border border-emerald-200">
                      <Stamp className="w-3 h-3" /> معتمد ومختوم
                    </span>
                  )}
                  {item.tags?.slice(0, 2).map((t, idx) => (
                    <span
                      key={idx}
                      className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-medium"
                    >
                      #{t}
                    </span>
                  ))}
                </div>
              </div>

              {/* Bottom Actions */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => setPreviewDoc(item)}
                    className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                    title="معاينة المستند بالكامل"
                  >
                    <Eye className="w-4 h-4" />
                  </button>

                  <button
                    onClick={() => setChatDoc(item)}
                    className="flex items-center gap-1 px-2.5 py-1 text-xs font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition-colors border border-indigo-200"
                    title="محادثة ذكية واستجواب المستند"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>اسأل الذكاء</span>
                  </button>

                  <button
                    onClick={() => handleExportDoc(item)}
                    className="p-1.5 text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                    title="تصدير المستند (Word / Excel)"
                  >
                    <Download className="w-4 h-4" />
                  </button>
                </div>

                <button
                  onClick={() => onDeleteItem(item.id)}
                  className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                  title="حذف من الأرشيف"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white p-12 rounded-2xl border border-slate-200 text-center text-slate-400 space-y-3">
          <FolderArchive className="w-12 h-12 mx-auto text-slate-300" />
          <h4 className="text-sm font-bold text-slate-700 font-cairo">لا توجد وثائق مطابقة للبحث</h4>
          <p className="text-xs text-slate-500">
            جرب كتابة كلمات بحث مختلفة أو قم بإنشاء وحفظ خطابات وتقارير جديدة بالأرشيف
          </p>
        </div>
      )}

      {/* Document Full Preview Modal */}
      {previewDoc && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6">
          <div className="bg-white w-full max-w-3xl rounded-2xl shadow-2xl border border-slate-200 flex flex-col max-h-[85vh] overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="p-4 bg-slate-900 text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="p-1.5 bg-white/10 rounded-lg">
                  {getTypeIcon(previewDoc.type)}
                </span>
                <div>
                  <h3 className="font-bold text-sm font-cairo">{previewDoc.title}</h3>
                  <span className="text-xs text-slate-300">
                    {getTypeName(previewDoc.type)} • {previewDoc.date}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleExportDoc(previewDoc)}
                  className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-lg flex items-center gap-1.5 transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>تصدير</span>
                </button>

                <button
                  onClick={() => {
                    const doc = previewDoc;
                    setPreviewDoc(null);
                    setChatDoc(doc);
                  }}
                  className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg flex items-center gap-1.5 transition-colors"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>محادثة ذكية</span>
                </button>

                <button
                  onClick={() => setPreviewDoc(null)}
                  className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-white/10 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Modal Content */}
            <div id="archive-preview-content" className="p-6 overflow-y-auto space-y-4 text-xs leading-relaxed text-slate-800">
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2">
                <div className="font-bold text-slate-900 text-sm">{previewDoc.title}</div>
                <div className="text-slate-600">{previewDoc.summary}</div>
                {previewDoc.referenceNumber && (
                  <div className="text-indigo-700 font-mono font-bold">
                    الرقم المرجعي: {previewDoc.referenceNumber}
                  </div>
                )}
              </div>

              <div className="p-5 bg-white border border-slate-200 rounded-xl whitespace-pre-line text-justify leading-relaxed font-mono text-xs">
                {previewDoc.content}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* AI Document Chat Modal */}
      <DocumentChatModal
        document={chatDoc}
        isOpen={Boolean(chatDoc)}
        onClose={() => setChatDoc(null)}
      />
    </div>
  );
};
