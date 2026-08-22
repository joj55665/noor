import React, { useState } from 'react';
import {
  CheckCheck,
  Sparkles,
  Copy,
  Check,
  RotateCcw,
  ArrowRightLeft,
  Award,
  AlertCircle,
  HelpCircle,
  TrendingUp,
  FileCheck2,
  Share2,
} from 'lucide-react';
import { ProofreadResult, ArchiveItem } from '../../types';
import { SAMPLE_PROOFREAD_TEXTS } from '../../data/sampleDocuments';
import { exportTextFile } from '../../utils/exportUtils';

interface ProofreaderProps {
  onTransferToLetterWriter?: (text: string) => void;
  onSaveToArchive: (item: Omit<ArchiveItem, 'id' | 'createdAt'>) => void;
}

export const Proofreader: React.FC<ProofreaderProps> = ({
  onTransferToLetterWriter,
  onSaveToArchive,
}) => {
  const [inputText, setInputText] = useState(SAMPLE_PROOFREAD_TEXTS[0].text);
  const [targetTone, setTargetTone] = useState('رسمي حكومي رصين');
  const [targetAudience, setTargetAudience] = useState('المدير العام / الإدارة العليا');
  const [result, setResult] = useState<ProofreadResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'improved' | 'alternatives' | 'diff'>('improved');
  const [copied, setCopied] = useState(false);

  const handleLoadSample = (sample: (typeof SAMPLE_PROOFREAD_TEXTS)[0]) => {
    setInputText(sample.text);
    setTargetTone(sample.targetTone);
    setTargetAudience(sample.targetAudience);
  };

  const handleProofread = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputText.trim()) return;

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/ai/proofread', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: inputText,
          targetTone,
          targetAudience,
        }),
      });

      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.error || 'فشلت معالجة تدقيق النص.');
      }

      setResult(data.data);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'حدث خطأ أثناء تدقيق النص.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSaveToArchive = () => {
    if (!result) return;
    onSaveToArchive({
      title: `تدقيق لغوي وإداري: ${inputText.slice(0, 30)}...`,
      type: 'summary',
      category: 'تدقيق وتصحيح صياغة',
      date: new Date().toISOString().split('T')[0],
      summary: `نص مدقق بنبرة (${targetTone}) بجودة صياغة ${result.qualityScore}%`,
      content: result.improvedText,
      tags: ['تدقيق لغوي', targetTone, 'صياغة إدارية'],
      structuredData: result,
      fileSize: '15 KB',
    });
  };

  return (
    <div className="space-y-6">
      {/* Top Banner & Sample Buttons */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 bg-emerald-100 text-emerald-700 rounded-lg">
              <CheckCheck className="w-5 h-5" />
            </span>
            <h2 className="text-lg font-bold text-slate-900 font-cairo">
              تصحيح الصياغة والتدقيق اللغوي والإداري
            </h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            تحويل المسودات والنصوص العامية أو الركيكة إلى صياغة رسمية وبلاغية رفيعة
          </p>
        </div>

        {/* Samples */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-slate-500">نماذج مسودات:</span>
          {SAMPLE_PROOFREAD_TEXTS.map((s, idx) => (
            <button
              key={idx}
              id={`load-proofread-sample-${idx}`}
              onClick={() => handleLoadSample(s)}
              className="text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1.5 rounded-lg border border-slate-200 transition-colors"
            >
              {s.title.split(' ')[0]} {s.title.split(' ')[1]}
            </button>
          ))}
        </div>
      </div>

      {/* Main Grid: Input Form on Right, Result Analyzer on Left */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Input Panel (5 cols) */}
        <div className="xl:col-span-5 bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-600" />
              النص المراد تدقيقه وضبط صياغته
            </h3>
            <span className="text-xs text-slate-400">
              {inputText.length} حرف | {inputText.trim().split(/\s+/).filter(Boolean).length} كلمة
            </span>
          </div>

          <form onSubmit={handleProofread} className="space-y-4">
            {/* Tone Selector */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  الأسلوب والنبرة المستهدفة
                </label>
                <select
                  id="proofread-tone-select"
                  value={targetTone}
                  onChange={(e) => setTargetTone(e.target.value)}
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800 focus:bg-white focus:border-emerald-500 outline-hidden font-medium"
                >
                  <option value="رسمي حكومي رصين">رسمي حكومي رصين</option>
                  <option value="تنفيذي مباشر ومختصر">تنفيذي مباشر ومختصر</option>
                  <option value="دبلوماسي عالي التقدير">دبلوماسي عالي التقدير</option>
                  <option value="قانوني ونظامي حازم">قانوني ونظامي حازم</option>
                  <option value="تجاري وشراكة أعمال">تجاري وشراكة أعمال</option>
                  <option value="ودي واحترافي">ودي واحترافي للموظفين</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  الجهة أو الفئة المخاطبة
                </label>
                <input
                  id="proofread-audience-input"
                  type="text"
                  value={targetAudience}
                  onChange={(e) => setTargetAudience(e.target.value)}
                  placeholder="مثال: الإدارة العليا، الشؤون القانونية"
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800 focus:bg-white focus:border-emerald-500 outline-hidden"
                />
              </div>
            </div>

            {/* Input Text Area */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                المسودة الأصلية
              </label>
              <textarea
                id="proofread-input-textarea"
                rows={8}
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="الصق هنا الخطاب أو المذكرة أو البريد الإلكتروني المراد تنقيحه وتصحيح صياغته..."
                className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-slate-800 focus:bg-white focus:border-emerald-500 outline-hidden leading-relaxed"
                required
              />
            </div>

            {/* Submit */}
            <button
              id="proofread-submit-btn"
              type="submit"
              disabled={isLoading || !inputText.trim()}
              className="w-full py-3 px-4 bg-linear-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white text-xs font-bold rounded-xl shadow-md shadow-emerald-500/20 flex items-center justify-center gap-2 transition-all disabled:opacity-50 cursor-pointer"
            >
              {isLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>جاري الفحص البلاغي والتدقيق النحوي...</span>
                </>
              ) : (
                <>
                  <CheckCheck className="w-4 h-4" />
                  <span>تدقيق وتصحيح الصياغة فوراً</span>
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

        {/* Results & Inspection Panel (7 cols) */}
        <div className="xl:col-span-7 space-y-4">
          {result ? (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
              {/* Result Header & Score Gauge */}
              <div className="p-5 bg-linear-to-r from-slate-900 to-indigo-950 text-white flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center text-emerald-300 font-bold text-lg font-cairo">
                    {result.qualityScore}%
                  </div>
                  <div>
                    <div className="text-xs text-slate-300">مؤشر جودة الصياغة الإدارية</div>
                    <div className="text-sm font-bold text-white flex items-center gap-1.5 font-cairo">
                      <Award className="w-4 h-4 text-amber-400" />
                      {result.qualityScore >= 80 ? 'صياغة ممتازة ومطابقة للمعايير' : 'تم إجراء تحسينات جوهرية'}
                    </div>
                  </div>
                </div>

                {/* Tab Navigation */}
                <div className="flex items-center bg-white/10 p-1 rounded-xl text-xs">
                  <button
                    id="proofread-tab-improved"
                    onClick={() => setActiveTab('improved')}
                    className={`px-3 py-1.5 rounded-lg transition-all font-semibold ${
                      activeTab === 'improved' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-200 hover:text-white'
                    }`}
                  >
                    الصياغة المعتمدة
                  </button>
                  <button
                    id="proofread-tab-alternatives"
                    onClick={() => setActiveTab('alternatives')}
                    className={`px-3 py-1.5 rounded-lg transition-all font-semibold ${
                      activeTab === 'alternatives' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-200 hover:text-white'
                    }`}
                  >
                    خيارات بديلة ({result.alternativeOptions?.length || 0})
                  </button>
                  <button
                    id="proofread-tab-diff"
                    onClick={() => setActiveTab('diff')}
                    className={`px-3 py-1.5 rounded-lg transition-all font-semibold ${
                      activeTab === 'diff' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-200 hover:text-white'
                    }`}
                  >
                    سجل التصحيحات ({result.corrections?.length || 0})
                  </button>
                </div>
              </div>

              {/* Tab 1: Improved Text */}
              {activeTab === 'improved' && (
                <div className="p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-700">النص المنقح والمعتمد:</span>
                    <div className="flex items-center gap-2">
                      <button
                        id="copy-improved-text-btn"
                        onClick={() => handleCopy(result.improvedText)}
                        className="flex items-center gap-1 px-3 py-1.5 text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition-colors"
                      >
                        {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copied ? 'تم النسخ' : 'نسخ النص'}</span>
                      </button>

                      {onTransferToLetterWriter && (
                        <button
                          id="transfer-to-letter-writer-btn"
                          onClick={() => onTransferToLetterWriter(result.improvedText)}
                          className="flex items-center gap-1 px-3 py-1.5 text-xs font-semibold bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-lg transition-colors border border-blue-200"
                          title="تحويل النص إلى صانع الخطابات الرسمية"
                        >
                          <Share2 className="w-3.5 h-3.5" />
                          <span>تضمين في خطاب رسمي</span>
                        </button>
                      )}

                      <button
                        id="save-proofread-archive-btn"
                        onClick={handleSaveToArchive}
                        className="px-3 py-1.5 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg transition-colors shadow-xs"
                      >
                        حفظ بالأرشيف
                      </button>
                    </div>
                  </div>

                  <div className="p-5 bg-emerald-50/50 border border-emerald-200/80 rounded-xl text-slate-900 text-sm leading-relaxed whitespace-pre-line font-medium text-justify">
                    {result.improvedText}
                  </div>

                  {result.editorialNotes && (
                    <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-600 flex items-start gap-2.5">
                      <AlertCircle className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-bold text-slate-800">توجيه صياغة إداري: </span>
                        <span>{result.editorialNotes}</span>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Tab 2: Alternative Options */}
              {activeTab === 'alternatives' && (
                <div className="p-6 space-y-4">
                  <p className="text-xs text-slate-500">
                    يقترح الذكاء الاصطناعي أساليب متعددة تناسب مختلف المواقف الإدارية:
                  </p>
                  <div className="space-y-3">
                    {result.alternativeOptions?.map((alt, idx) => (
                      <div
                        key={idx}
                        className="p-4 bg-slate-50 hover:bg-white border border-slate-200 rounded-xl transition-all space-y-2 group"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded-full border border-indigo-200">
                            {alt.style}
                          </span>
                          <button
                            onClick={() => handleCopy(alt.text)}
                            className="text-xs text-slate-500 hover:text-slate-800 flex items-center gap-1 font-medium"
                          >
                            <Copy className="w-3 h-3" />
                            <span>نسخ</span>
                          </button>
                        </div>
                        <p className="text-xs text-slate-800 leading-relaxed text-justify">
                          {alt.text}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Tab 3: Detailed Corrections & Grammar Diff */}
              {activeTab === 'diff' && (
                <div className="p-6 space-y-4">
                  <div className="text-xs font-bold text-slate-700">
                    جدول الأخطاء المرصودة والبدائل المصوبة:
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs text-right border-collapse">
                      <thead>
                        <tr className="bg-slate-100 text-slate-700 border-b border-slate-200">
                          <th className="p-2.5 font-bold">العبارة الأصلية</th>
                          <th className="p-2.5 font-bold">التصويب المقترح</th>
                          <th className="p-2.5 font-bold">النوع</th>
                          <th className="p-2.5 font-bold">السبب</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {result.corrections?.map((c, idx) => (
                          <tr key={idx} className="hover:bg-slate-50">
                            <td className="p-2.5 text-rose-600 line-through font-mono">
                              {c.original}
                            </td>
                            <td className="p-2.5 text-emerald-700 font-bold font-mono">
                              {c.corrected}
                            </td>
                            <td className="p-2.5">
                              <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded text-[10px] font-semibold">
                                {c.category}
                              </span>
                            </td>
                            <td className="p-2.5 text-slate-500 text-[11px]">
                              {c.reason}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-white p-12 rounded-2xl border border-slate-200 text-center text-slate-400 space-y-3">
              <FileCheck2 className="w-12 h-12 mx-auto text-slate-300" />
              <p className="text-sm">اكتب أو الصق نص المسودة واضغط "تدقيق وتصحيح الصياغة"</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
