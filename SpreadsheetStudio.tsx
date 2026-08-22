import React, { useState } from 'react';
import {
  TableProperties,
  Sparkles,
  Download,
  Plus,
  Trash2,
  Save,
  Check,
  Copy,
  FileSpreadsheet,
  Edit3,
  Layers,
  HelpCircle,
} from 'lucide-react';
import { SpreadsheetData, ArchiveItem } from '../../types';
import { SAMPLE_SPREADSHEET } from '../../data/sampleDocuments';
import { exportSpreadsheetStudio } from '../../utils/exportUtils';

interface SpreadsheetStudioProps {
  onSaveToArchive: (item: Omit<ArchiveItem, 'id' | 'createdAt'>) => void;
}

export const SpreadsheetStudio: React.FC<SpreadsheetStudioProps> = ({ onSaveToArchive }) => {
  const [promptText, setPromptText] = useState('جدول متابعة ميزانيات المشاريع ونسب الإنجاز للربع الحالي');
  const [numRows, setNumRows] = useState(5);
  const [sheet, setSheet] = useState<SpreadsheetData>(SAMPLE_SPREADSHEET);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleGenerate = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setIsLoading(true);
    setError(null);
    setSavedSuccess(false);

    try {
      const response = await fetch('/api/ai/generate-table-data', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          promptText,
          numRows,
        }),
      });

      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.error || 'فشلت عملية إنشاء جدول البيانات.');
      }

      setSheet(data.data);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'حدث خطأ أثناء إنشاء جدول البيانات.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCellChange = (rowIndex: number, colIndex: number, value: string) => {
    const updatedRows = [...sheet.rows];
    updatedRows[rowIndex][colIndex] = value;
    setSheet({ ...sheet, rows: updatedRows });
  };

  const handleHeaderChange = (colIndex: number, value: string) => {
    const updatedHeaders = [...sheet.headers];
    updatedHeaders[colIndex] = value;
    setSheet({ ...sheet, headers: updatedHeaders });
  };

  const handleAddRow = () => {
    const newRow = sheet.headers.map(() => '');
    setSheet({ ...sheet, rows: [...sheet.rows, newRow] });
  };

  const handleDeleteRow = (index: number) => {
    const updatedRows = sheet.rows.filter((_, idx) => idx !== index);
    setSheet({ ...sheet, rows: updatedRows });
  };

  const handleAddColumn = () => {
    const newHeaders = [...sheet.headers, `عمود جديد ${sheet.headers.length + 1}`];
    const newRows = sheet.rows.map((r) => [...r, '']);
    setSheet({ ...sheet, headers: newHeaders, rows: newRows });
  };

  const handleSaveToArchive = () => {
    onSaveToArchive({
      title: sheet.title || 'جدول بيانات إكسل',
      type: 'spreadsheet',
      category: 'جداول مالية وإحصائية',
      date: new Date().toISOString().split('T')[0],
      summary: sheet.summaryNotes || `جدول بيانات مكون من ${sheet.rows.length} صفوف و ${sheet.headers.length} أعمدة`,
      content: sheet.headers.join(' | ') + '\n' + sheet.rows.map((r) => r.join(' | ')).join('\n'),
      tags: ['Excel', 'جدول بيانات', 'إحصاء'],
      structuredData: sheet,
      fileSize: '65 KB',
    });
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 bg-teal-100 text-teal-700 rounded-lg">
              <TableProperties className="w-5 h-5" />
            </span>
            <h2 className="text-lg font-bold text-slate-900 font-cairo">
              استوديو جداول وبيانات Excel الذكية
            </h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            توليد وهيكلة وتعديل جداول العمل وتصديرها بصيغة Microsoft Excel (.xlsx) المتوافقة مع العربية
          </p>
        </div>

        {/* Quick presets */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-500">جداول نموذجية:</span>
          {[
            'جدول ميزانية ومصروفات المشاريع',
            'سجل تقييم أداء الموظفين السنوي',
            'جدول متابعة أوامر الشراء والتوريد',
          ].map((preset, idx) => (
            <button
              key={idx}
              onClick={() => {
                setPromptText(preset);
                handleGenerate();
              }}
              className="text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1.5 rounded-lg border border-slate-200 transition-colors"
            >
              {preset.split(' ')[1]} {preset.split(' ')[2]}
            </button>
          ))}
        </div>
      </div>

      {/* AI Prompt Input Bar */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-3">
        <form onSubmit={handleGenerate} className="flex flex-col sm:flex-row items-center gap-3">
          <div className="relative flex-1 w-full">
            <input
              id="spreadsheet-prompt-input"
              type="text"
              value={promptText}
              onChange={(e) => setPromptText(e.target.value)}
              placeholder="اكتب وصف الجدول المطلوب (مثال: جدول حساب المكافآت السنوية حسب تقييم الأداء)..."
              className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-slate-900 focus:bg-white focus:border-teal-500 outline-hidden font-medium"
              required
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <select
              value={numRows}
              onChange={(e) => setNumRows(Number(e.target.value))}
              className="text-xs bg-slate-50 border border-slate-200 rounded-xl py-3 px-3 text-slate-700 focus:bg-white focus:border-teal-500 outline-hidden font-medium"
            >
              <option value={5}>5 صفوف</option>
              <option value={8}>8 صفوف</option>
              <option value={12}>12 صف</option>
            </select>

            <button
              id="generate-spreadsheet-btn"
              type="submit"
              disabled={isLoading}
              className="py-3 px-5 bg-linear-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 text-white text-xs font-bold rounded-xl shadow-md shadow-teal-500/20 flex items-center justify-center gap-2 transition-all shrink-0 cursor-pointer disabled:opacity-50"
            >
              {isLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>جاري بناء الجدول...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-amber-300" />
                  <span>توليد جدول Excel</span>
                </>
              )}
            </button>
          </div>
        </form>

        {error && (
          <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl">
            ⚠️ {error}
          </div>
        )}
      </div>

      {/* Spreadsheet Live Grid & Editor */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
        {/* Table Title and Export Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <input
              type="text"
              value={sheet.title}
              onChange={(e) => setSheet({ ...sheet, title: e.target.value })}
              className="font-bold text-base text-slate-900 font-cairo bg-transparent hover:bg-slate-50 focus:bg-slate-50 px-2 py-1 rounded-lg border border-transparent hover:border-slate-200 focus:border-teal-500 outline-hidden"
            />
            <div className="text-xs text-slate-500 px-2">
              ورقة العمل: {sheet.sheetName || 'ورقة 1'} | {sheet.rows.length} صفوف | {sheet.headers.length} أعمدة
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleAddRow}
              className="flex items-center gap-1 px-3 py-1.5 text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>إضافة صف</span>
            </button>

            <button
              onClick={handleAddColumn}
              className="flex items-center gap-1 px-3 py-1.5 text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>إضافة عمود</span>
            </button>

            <button
              id="export-xlsx-download-btn"
              onClick={() => exportSpreadsheetStudio(sheet)}
              className="flex items-center gap-1 px-3.5 py-1.5 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg shadow-xs transition-colors"
              title="تنزيل كملف إكسل كامل بصيغة .xlsx"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>تصدير Excel (.xlsx)</span>
            </button>

            <button
              id="save-sheet-archive-btn"
              onClick={handleSaveToArchive}
              className="px-3.5 py-1.5 text-xs font-bold bg-teal-700 hover:bg-teal-800 text-white rounded-lg transition-colors shadow-xs"
            >
              {savedSuccess ? 'تم الحفظ ✓' : 'حفظ بالأرشيف'}
            </button>
          </div>
        </div>

        {/* Interactive Spreadsheet Grid */}
        <div className="overflow-x-auto border border-slate-200 rounded-xl">
          <table className="w-full text-xs text-right border-collapse">
            <thead className="bg-slate-100 text-slate-900 border-b border-slate-200">
              <tr>
                <th className="p-2.5 w-10 text-center text-slate-400 font-mono">#</th>
                {sheet.headers.map((header, hIdx) => (
                  <th key={hIdx} className="p-2 min-w-[140px]">
                    <input
                      type="text"
                      value={header}
                      onChange={(e) => handleHeaderChange(hIdx, e.target.value)}
                      className="w-full font-bold bg-transparent px-2 py-1 rounded hover:bg-white focus:bg-white border border-transparent hover:border-slate-300 focus:border-teal-500 outline-hidden"
                    />
                  </th>
                ))}
                <th className="p-2.5 w-12 text-center text-slate-400">حذف</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {sheet.rows.map((row, rIdx) => (
                <tr key={rIdx} className="hover:bg-slate-50 group">
                  <td className="p-2.5 text-center text-slate-400 font-mono text-[11px]">
                    {rIdx + 1}
                  </td>
                  {row.map((cell, cIdx) => (
                    <td key={cIdx} className="p-1">
                      <input
                        type="text"
                        value={cell}
                        onChange={(e) => handleCellChange(rIdx, cIdx, e.target.value)}
                        className="w-full text-xs text-slate-800 px-2.5 py-1.5 rounded hover:bg-white focus:bg-white border border-transparent hover:border-slate-300 focus:border-teal-500 outline-hidden font-medium"
                      />
                    </td>
                  ))}
                  <td className="p-2.5 text-center">
                    <button
                      onClick={() => handleDeleteRow(rIdx)}
                      className="text-slate-300 hover:text-rose-600 p-1 transition-colors"
                      title="حذف هذا الصف"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Summary Note */}
        {sheet.summaryNotes && (
          <div className="p-3 bg-teal-50/70 border border-teal-200 rounded-xl text-xs text-teal-900 leading-relaxed">
            <span className="font-bold">تحليل وملاحظات إحصائية: </span>
            <span>{sheet.summaryNotes}</span>
          </div>
        )}
      </div>
    </div>
  );
};
