import React, { useState } from 'react';
import {
  FileSearch,
  Sparkles,
  UploadCloud,
  Copy,
  Check,
  Save,
  CheckCircle2,
  Calendar,
  DollarSign,
  Building2,
  ListTodo,
  FileText,
  HelpCircle,
} from 'lucide-react';
import { SummarizeResult, ArchiveItem } from '../../types';
import { exportTextFile } from '../../utils/exportUtils';

interface SummarizerProps {
  onSaveToArchive: (item: Omit<ArchiveItem, 'id' | 'createdAt'>) => void;
}

export const Summarizer: React.FC<SummarizerProps> = ({ onSaveToArchive }) => {
  const [inputText, setInputText] = useState(`عقدت اللجنة التوجيهية للتحول الرقمي اجتماعها الدوري رقم (08) لعام 2026 برئاسة معالي نائب الوزير وبحضور كافة أعضاء اللجنة.
تمت مناقشة الموقف التنفيذي لمشروع الأرشفة الإلكترونية ومنظومة الذكاء الاصطناعي المؤسسية.
أوضح مدير إدارة المشاريع أنه تم إنجاز ما نسبته 78% من الخطة الزمنية بتكلفة بلغت حتى تاريخه 1,850,000 ريال من أصل الميزانية المعتمدة والبالغة 2,500,000 ريال.
وقد أوصت اللجنة بالآتي:
1- إلزام جميع الإدارات التابعة بالبدء في أرشفة كافة المعاملات القديمة بحلول 15 أكتوبر 2026، وتكليف مدير عام الموارد البشرية ومدير الاتصالات الإدارية بمتابعة ذلك.
2- الموافقة على توقيع ملحق العقد الخاص بالخوادم السحابية بقيمة 320,000 ريال وتفويض الشؤون القانونية بإنهاء الإجراءات قبل نهاية الأسبوع القادم.
3- عقد ورشة تدريبية شاملة لكافة الموظفين خلال شهر سبتمبر القادم بإشراف مركز التدريب المشترك.`);
  const [summaryMode, setSummaryMode] = useState('شامل مع القرارات والتكليفات');
  const [summaryLength, setSummaryLength] = useState('متوسط ومركز');
  const [result, setResult] = useState<SummarizeResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (content) setInputText(content);
    };
    reader.readAsText(file);
  };

  const handleSummarize = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputText.trim()) return;

    setIsLoading(true);
    setError(null);
    setSavedSuccess(false);

    try {
      const response = await fetch('/api/ai/summarize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: inputText,
          mode: summaryMode,
          targetLength: summaryLength,
        }),
      });

      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.error || 'فشلت عملية تلخيص المستند.');
      }

      setResult(data.data);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'حدث خطأ أثناء تلخيص المستند.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = () => {
    if (!result) return;
    const text = `
الخلاصة: ${result.oneLineSummary}

الملخص التنفيذي:
${result.executiveBrief}

أبرز النقاط:
${result.bulletSummary?.map((b) => `• ${b}`).join('\n')}

القرارات المتخذة:
${result.keyDecisions?.map((d) => `• ${d}`).join('\n')}
    `.trim();

    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSaveToArchive = () => {
    if (!result) return;
    onSaveToArchive({
      title: `تلخيص: ${result.oneLineSummary.slice(0, 45)}...`,
      type: 'summary',
      category: 'ملخصات مستندات',
      date: new Date().toISOString().split('T')[0],
      summary: result.oneLineSummary,
      content: result.executiveBrief + '\n\n' + result.bulletSummary?.join('\n'),
      tags: ['تلخيص ذكي', 'قرارات إدارية', 'مهام وتكليفات'],
      structuredData: result,
      fileSize: '45 KB',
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
            <span className="p-1.5 bg-amber-100 text-amber-700 rounded-lg">
              <FileSearch className="w-5 h-5" />
            </span>
            <h2 className="text-lg font-bold text-slate-900 font-cairo">
              تلخيص وتحليل الملفات والمستندات المطولة
            </h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            استخراج الخلاصة التنفيذية، القرارات الإدارية، مصفوفة التكليفات والكيانات المالية
          </p>
        </div>

        {/* Upload file button */}
        <label className="flex items-center gap-2 px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl border border-slate-200 cursor-pointer text-xs font-semibold transition-colors self-start md:self-auto">
          <UploadCloud className="w-4 h-4 text-slate-600" />
          <span>استيراد ملف نصي (.txt / .md)</span>
          <input
            id="summarizer-file-upload-input"
            type="file"
            accept=".txt,.md,.json,.csv"
            onChange={handleFileUpload}
            className="hidden"
          />
        </label>
      </div>

      {/* Main Grid: Input on Right, Summary Matrix on Left */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Input Panel (5 cols) */}
        <div className="xl:col-span-5 bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-600" />
              محتوى المستند أو التقرير
            </h3>
            <span className="text-xs text-slate-400">
              {inputText.length} حرف | {inputText.trim().split(/\s+/).filter(Boolean).length} كلمة
            </span>
          </div>

          <form onSubmit={handleSummarize} className="space-y-3.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  نمط التلخيص
                </label>
                <select
                  id="summarizer-mode-select"
                  value={summaryMode}
                  onChange={(e) => setSummaryMode(e.target.value)}
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800 focus:bg-white focus:border-amber-500 outline-hidden font-medium"
                >
                  <option value="شامل مع القرارات والتكليفات">شامل مع القرارات والتكليفات</option>
                  <option value="تنفيذي موجز لصناع القرار">تنفيذي موجز لصناع القرار</option>
                  <option value="قانوني ونظامي">قانوني ونظامي مركز على البنود</option>
                  <option value="مالي وإحصائي">مالي وإحصائي مركز على الأرقام</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  حجم الملخص المطلوب
                </label>
                <select
                  id="summarizer-length-select"
                  value={summaryLength}
                  onChange={(e) => setSummaryLength(e.target.value)}
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800 focus:bg-white focus:border-amber-500 outline-hidden font-medium"
                >
                  <option value="قصير ومكثف (سطور معدودة)">قصير ومكثف (سطور معدودة)</option>
                  <option value="متوسط ومركز">متوسط ومركز</option>
                  <option value="مفصل مع استيفاء كافة البنود">مفصل مع استيفاء كافة البنود</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                نص المستند أو محضر الاجتماع
              </label>
              <textarea
                id="summarizer-textarea-input"
                rows={9}
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="الصق نص التقرير أو محضر الاجتماع أو القرار المطلوب تلخيصه..."
                className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-slate-800 focus:bg-white focus:border-amber-500 outline-hidden leading-relaxed"
                required
              />
            </div>

            <button
              id="summarize-submit-btn"
              type="submit"
              disabled={isLoading || !inputText.trim()}
              className="w-full py-3 px-4 bg-linear-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white text-xs font-bold rounded-xl shadow-md shadow-amber-500/20 flex items-center justify-center gap-2 transition-all disabled:opacity-50 cursor-pointer"
            >
              {isLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>جاري التحليل المعمق واستخلاص الكيانات...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-amber-200" />
                  <span>تلخيص المستند واستخراج البيانات الذكية</span>
                </>
              )}
            </button>

            {error && (
              <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl">
                ⚠️ {error}
              </div>
            )}
          </form>
        </div>

        {/* Results Matrix Panel (7 cols) */}
        <div className="xl:col-span-7 space-y-4">
          {result ? (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-5">
              {/* Header with Actions */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <span className="text-xs text-amber-700 font-bold bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-200">
                    {result.sentimentAndTone || 'تحليل تنفيذي'}
                  </span>
                  <h3 className="text-sm font-bold text-slate-900 mt-1 font-cairo">
                    مصفوفة نتائج التلخيص والتحليل
                  </h3>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    id="copy-summary-btn"
                    onClick={handleCopy}
                    className="flex items-center gap-1 px-3 py-1.5 text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition-colors"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copied ? 'تم النسخ' : 'نسخ'}</span>
                  </button>

                  <button
                    id="save-summary-archive-btn"
                    onClick={handleSaveToArchive}
                    className="px-3.5 py-1.5 text-xs font-bold bg-amber-600 hover:bg-amber-700 text-white rounded-lg transition-colors shadow-xs"
                  >
                    {savedSuccess ? 'تم الحفظ ✓' : 'حفظ في الأرشيف'}
                  </button>
                </div>
              </div>

              {/* 1. One-Line Hook */}
              <div className="p-3.5 bg-linear-to-r from-amber-50 to-orange-50 border-r-4 border-amber-600 rounded-r-xl">
                <div className="text-[11px] font-bold text-amber-900 mb-0.5">
                  خلاصة المستند في جملة واحدة:
                </div>
                <div className="text-xs font-bold text-slate-900 leading-relaxed">
                  "{result.oneLineSummary}"
                </div>
              </div>

              {/* 2. Executive Brief */}
              <div className="space-y-1.5">
                <h4 className="text-xs font-bold text-slate-800 font-cairo">
                  الملخص التنفيذي (Executive Brief)
                </h4>
                <p className="text-xs text-slate-700 leading-relaxed bg-slate-50 p-3.5 rounded-xl text-justify border border-slate-100">
                  {result.executiveBrief}
                </p>
              </div>

              {/* 3. Key Bullet Points */}
              {result.bulletSummary && result.bulletSummary.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-xs font-bold text-slate-800 font-cairo">
                    أبرز النقاط المحورية
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {result.bulletSummary.map((item, idx) => (
                      <div
                        key={idx}
                        className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 flex items-start gap-2"
                      >
                        <CheckCircle2 className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 4. Decisions Matrix */}
              {result.keyDecisions && result.keyDecisions.length > 0 && (
                <div className="space-y-2 pt-2 border-t border-slate-100">
                  <h4 className="text-xs font-bold text-slate-800 font-cairo">
                    القرارات والاعتمادات المتخذة
                  </h4>
                  <ul className="space-y-1.5">
                    {result.keyDecisions.map((dec, idx) => (
                      <li
                        key={idx}
                        className="p-2.5 bg-emerald-50/70 border border-emerald-200 rounded-lg text-xs text-emerald-950 font-medium flex items-center gap-2"
                      >
                        <span className="w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center text-[10px] font-bold shrink-0">
                          {idx + 1}
                        </span>
                        <span>{dec}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* 5. Action Items & Assignees Table */}
              {result.actionItems && result.actionItems.length > 0 && (
                <div className="space-y-2 pt-2 border-t border-slate-100">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold text-slate-800 font-cairo flex items-center gap-1.5">
                      <ListTodo className="w-4 h-4 text-blue-600" />
                      مصفوفة التكليفات والمهام المطلوبة (Action Items)
                    </h4>
                  </div>
                  <div className="overflow-x-auto border border-slate-200 rounded-xl">
                    <table className="w-full text-xs text-right border-collapse">
                      <thead className="bg-slate-100 text-slate-800 font-bold border-b border-slate-200">
                        <tr>
                          <th className="p-2.5">المهمة المطلوبة</th>
                          <th className="p-2.5">المسؤول / الجهة المعنية</th>
                          <th className="p-2.5">الموعد النهائي</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {result.actionItems.map((act, idx) => (
                          <tr key={idx} className="hover:bg-slate-50">
                            <td className="p-2.5 font-medium text-slate-900">{act.task}</td>
                            <td className="p-2.5 text-blue-700 font-semibold">{act.assignee}</td>
                            <td className="p-2.5 text-slate-600 font-mono">{act.deadline}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* 6. Extracted Entities (Dates, Finances, Organizations) */}
              {result.extractedEntities && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2 border-t border-slate-100">
                  {/* Dates */}
                  <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                    <div className="text-[11px] font-bold text-slate-700 flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-blue-600" />
                      التواريخ المرصودة
                    </div>
                    <div className="text-xs text-slate-600 space-y-0.5 font-mono">
                      {result.extractedEntities.dates?.map((d, idx) => (
                        <div key={idx}>• {d}</div>
                      ))}
                    </div>
                  </div>

                  {/* Numbers & Finances */}
                  <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                    <div className="text-[11px] font-bold text-slate-700 flex items-center gap-1">
                      <DollarSign className="w-3.5 h-3.5 text-emerald-600" />
                      الأرقام والمبالغ المالية
                    </div>
                    <div className="text-xs text-slate-600 space-y-0.5">
                      {result.extractedEntities.numbersAndFinances?.map((n, idx) => (
                        <div key={idx} className="font-semibold text-emerald-900">• {n}</div>
                      ))}
                    </div>
                  </div>

                  {/* Organizations */}
                  <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                    <div className="text-[11px] font-bold text-slate-700 flex items-center gap-1">
                      <Building2 className="w-3.5 h-3.5 text-purple-600" />
                      الجهات والأسماء
                    </div>
                    <div className="text-xs text-slate-600 space-y-0.5">
                      {result.extractedEntities.organizations?.map((o, idx) => (
                        <div key={idx}>• {o}</div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-white p-12 rounded-2xl border border-slate-200 text-center text-slate-400 space-y-3">
              <FileText className="w-12 h-12 mx-auto text-slate-300" />
              <p className="text-sm">الصق النص أو استورد ملفاً واضغط "تلخيص المستند"</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
