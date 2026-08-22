import React, { useState } from 'react';
import {
  BarChart3,
  Sparkles,
  Download,
  Printer,
  Copy,
  Check,
  Save,
  Plus,
  Trash2,
  FileSpreadsheet,
  AlertTriangle,
  Lightbulb,
  CheckCircle2,
  Clock,
  FileText,
} from 'lucide-react';
import { ReportData, ArchiveItem } from '../../types';
import { SAMPLE_REPORTS } from '../../data/sampleDocuments';
import { exportReportToDocx, exportToExcel, printFormattedDocument } from '../../utils/exportUtils';

interface ReportGeneratorProps {
  onSaveToArchive: (item: Omit<ArchiveItem, 'id' | 'createdAt'>) => void;
}

export const ReportGenerator: React.FC<ReportGeneratorProps> = ({ onSaveToArchive }) => {
  // Form State
  const [reportType, setReportType] = useState('تقرير أداء دوري (ربعي / سنوي)');
  const [title, setTitle] = useState('تقرير الأداء والتحول الرقمي - الربع الثالث 2026');
  const [department, setDepartment] = useState('إدارة التخطيط الاستراتيجي والمشاريع');
  const [period, setPeriod] = useState('الربع الثالث (يوليو - سبتمبر 2026)');
  const [rawDetails, setRawDetails] = useState(
    'تم استكمال 8 مبادرات رقمية من أصل 10، وارتفع معدل رضا المستفيدين إلى 95%. حققنا وفراً في ميزانية التشغيل قدره 450 ألف ريال، وواجهنا تأخيراً طفيفاً في توريد خوادم الأرشفة بسبب سلاسل الإمداد.'
  );
  const [kpis, setKpis] = useState('نسبة إنجاز المبادرات 90%، رضا العملاء 95%، تدريب 350 موظف، أتمتة المعاملات 85%');
  const [challenges, setChallenges] = useState('تأخر توريد أجهزة المسح الضوئي، حاجة بعض الفروع لتدريب متقدم على الذكاء الاصطناعي');
  const [recommendations, setRecommendations] = useState('اعتماد منصة المكتب الذكي لجميع الفروع، إطلاق برنامج تدريب للموظفين، زيادة ميزانية الحوسبة السحابية');

  // Output
  const [report, setReport] = useState<ReportData | null>(SAMPLE_REPORTS[0]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleGenerate = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setIsLoading(true);
    setError(null);
    setSavedSuccess(false);

    try {
      const response = await fetch('/api/ai/generate-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reportType,
          title,
          department,
          period,
          rawDetails,
          kpis,
          challenges,
          recommendations,
        }),
      });

      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.error || 'فشلت معالجة توليد التقرير.');
      }

      const reportResult: ReportData = {
        ...data.data,
        reportTitle: data.data.reportTitle || title,
        createdAt: new Date().toISOString(),
      };

      setReport(reportResult);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'حدث خطأ أثناء توليد التقرير.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleExportMetricsExcel = () => {
    if (!report?.metricsTable?.length) return;
    const headers = ['المؤشر', 'المستهدف', 'المحقق', 'نسبة الإنجاز / الفرق', 'الحالة'];
    const rows = report.metricsTable.map((m) => [m.metric, m.target, m.achieved, m.variance, m.status]);
    exportToExcel(headers, rows, 'مؤشرات_الأداء', `${report.reportTitle}_مؤشرات.xlsx`);
  };

  const handleSaveToArchive = () => {
    if (!report) return;
    onSaveToArchive({
      title: report.reportTitle,
      type: 'report',
      category: 'تقارير إدارية ومؤشرات',
      date: new Date().toISOString().split('T')[0],
      summary: report.executiveSummary || 'تقرير مؤسسي شامل مدعوم بالذكاء الاصطناعي',
      content: report.executiveSummary + '\n\n' + report.detailedSections?.map((s) => s.title + '\n' + s.content).join('\n\n'),
      tags: ['تقرير', reportType, report.metadata?.preparedBy || 'إداري'],
      structuredData: report,
      hasAttachments: true,
      hasStampOrSignature: true,
      fileSize: '850 KB',
    });
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 bg-purple-100 text-purple-700 rounded-lg">
              <BarChart3 className="w-5 h-5" />
            </span>
            <h2 className="text-lg font-bold text-slate-900 font-cairo">
              إنشاء التقارير الإدارية والتنفيذية ومؤشرات الأداء
            </h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            صياغة تقارير استراتيجية وتشغيلية متكاملة بهياكل احترافية ومصفوفات قابلة للتصدير
          </p>
        </div>

        <button
          onClick={() => setReport(SAMPLE_REPORTS[0])}
          className="text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1.5 rounded-lg border border-slate-200 transition-colors font-medium self-start md:self-auto"
        >
          تحميل نموذج تقرير جاهز
        </button>
      </div>

      {/* Grid: Form on Right, Report Layout on Left */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Form Panel (5 cols) */}
        <div className="xl:col-span-5 bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-purple-600" />
              محددات التقرير والمخرجات
            </h3>
            <span className="text-[11px] text-slate-400">توليد تفصيلي وجداول ذكية</span>
          </div>

          <form onSubmit={handleGenerate} className="space-y-3.5">
            {/* Report Type */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                نوع التقرير
              </label>
              <select
                id="report-type-select"
                value={reportType}
                onChange={(e) => setReportType(e.target.value)}
                className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800 focus:bg-white focus:border-purple-500 outline-hidden font-medium"
              >
                <option value="تقرير أداء دوري (ربعي / سنوي)">تقرير أداء دوري (شهري / ربعي / سنوي)</option>
                <option value="تقرير مالي وميزانيات">تقرير مالي وميزانيات ومصروفات</option>
                <option value="تقرير سير مشروع استراتيجي">تقرير سير مشروع استراتيجي ومبادرة</option>
                <option value="تقرير تدقيق وفحص داخلي">تقرير تدقيق ومراجعة داخلية وحوكمة</option>
                <option value="تقرير تقييم المخاطر واستمرارية الأعمال">تقرير تقييم مخاطر واستمرارية أعمال</option>
                <option value="تقرير إنجازات وتكريم فرق العمل">تقرير إنجازات وتكريم فرق عمل</option>
              </select>
            </div>

            {/* Title */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                عنوان التقرير
              </label>
              <input
                id="report-title-input"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800 focus:bg-white focus:border-purple-500 outline-hidden font-semibold"
                required
              />
            </div>

            {/* Department & Period */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  الإدارة المُعِدّة للتقرير
                </label>
                <input
                  id="report-dept-input"
                  type="text"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800 focus:bg-white focus:border-purple-500 outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  الفترة الزمنية
                </label>
                <input
                  id="report-period-input"
                  type="text"
                  value={period}
                  onChange={(e) => setPeriod(e.target.value)}
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800 focus:bg-white focus:border-purple-500 outline-hidden"
                />
              </div>
            </div>

            {/* Raw Details */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                البيانات والوقائع والأنشطة المنفذة
              </label>
              <textarea
                id="report-rawdetails-input"
                rows={3}
                value={rawDetails}
                onChange={(e) => setRawDetails(e.target.value)}
                placeholder="اكتب الأنشطة والبيانات الخام والملاحظات..."
                className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg p-3 text-slate-800 focus:bg-white focus:border-purple-500 outline-hidden leading-relaxed"
                required
              />
            </div>

            {/* KPIs & Metrics */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                مؤشرات الأداء والأرقام المحققة (KPIs)
              </label>
              <input
                id="report-kpis-input"
                type="text"
                value={kpis}
                onChange={(e) => setKpis(e.target.value)}
                placeholder="مثال: نسبة الإنجاز 92%، وفر 300 ألف ريال"
                className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800 focus:bg-white focus:border-purple-500 outline-hidden"
              />
            </div>

            {/* Challenges & Recommendations */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  المعوقات والتحديات
                </label>
                <textarea
                  id="report-challenges-input"
                  rows={2}
                  value={challenges}
                  onChange={(e) => setChallenges(e.target.value)}
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-slate-800 focus:bg-white focus:border-purple-500 outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  التوصيات والخطوات القادمة
                </label>
                <textarea
                  id="report-recommendations-input"
                  rows={2}
                  value={recommendations}
                  onChange={(e) => setRecommendations(e.target.value)}
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-slate-800 focus:bg-white focus:border-purple-500 outline-hidden"
                />
              </div>
            </div>

            {/* Submit */}
            <button
              id="generate-report-submit-btn"
              type="submit"
              disabled={isLoading}
              className="w-full py-3 px-4 bg-linear-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white text-xs font-bold rounded-xl shadow-md shadow-purple-500/20 flex items-center justify-center gap-2 transition-all disabled:opacity-50 cursor-pointer"
            >
              {isLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>جاري إنشاء وتحليل التقرير والمؤشرات...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-amber-300" />
                  <span>توليد التقرير التنفيذي المتكامل</span>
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

        {/* Report Preview Panel (7 cols) */}
        <div className="xl:col-span-7 space-y-3">
          {/* Actions Toolbar */}
          <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-slate-700">معاينة التقرير النهائي</span>

            <div className="flex items-center gap-2">
              <button
                id="export-report-word-btn"
                onClick={() => report && exportReportToDocx(report)}
                disabled={!report}
                className="flex items-center gap-1 px-3 py-1.5 text-xs font-bold bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-lg border border-blue-200 transition-colors"
                title="تصدير ملف Microsoft Word (.docx)"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Word (.docx)</span>
              </button>

              <button
                id="export-report-excel-btn"
                onClick={handleExportMetricsExcel}
                disabled={!report?.metricsTable?.length}
                className="flex items-center gap-1 px-3 py-1.5 text-xs font-bold bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-lg border border-emerald-200 transition-colors"
                title="تصدير جدول المؤشرات إلى Excel (.xlsx)"
              >
                <FileSpreadsheet className="w-3.5 h-3.5" />
                <span>Excel المؤشرات</span>
              </button>

              <button
                id="print-report-btn"
                onClick={() => printFormattedDocument('printable-report-container', report?.reportTitle || 'تقرير إداري')}
                disabled={!report}
                className="flex items-center gap-1 px-3 py-1.5 text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg border border-slate-200 transition-colors"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>طباعة / PDF</span>
              </button>

              <button
                id="save-report-archive-btn"
                onClick={handleSaveToArchive}
                disabled={!report}
                className="flex items-center gap-1 px-3.5 py-1.5 text-xs font-bold bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors shadow-xs"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{savedSuccess ? 'تم الحفظ ✓' : 'حفظ في الأرشيف'}</span>
              </button>
            </div>
          </div>

          {/* Printable Report Document Sheet */}
          {report ? (
            <div
              id="printable-report-container"
              className="bg-white p-8 sm:p-10 rounded-2xl border border-slate-200 shadow-xs space-y-6 text-right"
            >
              {/* Report Header */}
              <div className="border-b-2 border-purple-900/20 pb-5 space-y-2">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>{report.metadata?.preparedBy || department}</span>
                  <span className="bg-purple-50 text-purple-800 px-2.5 py-0.5 rounded-full font-bold">
                    {report.metadata?.classification || 'للاستخدام الداخلي'}
                  </span>
                </div>
                <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 font-cairo">
                  {report.reportTitle}
                </h1>
                <div className="text-xs text-slate-600 flex items-center gap-4 pt-1">
                  <span>📅 الفترة: {report.metadata?.period || period}</span>
                  <span>🗓️ تاريخ الإصدار: {report.metadata?.date || new Date().toLocaleDateString('ar-SA')}</span>
                </div>
              </div>

              {/* Executive Summary */}
              <div className="bg-purple-50/60 border-r-4 border-purple-600 p-4 rounded-r-xl space-y-2">
                <h3 className="text-sm font-bold text-purple-950 font-cairo flex items-center gap-1.5">
                  <Lightbulb className="w-4 h-4 text-purple-700" />
                  1. الملخص التنفيذي (Executive Summary)
                </h3>
                <p className="text-xs text-slate-800 leading-relaxed text-justify">
                  {report.executiveSummary}
                </p>
              </div>

              {/* Key Findings */}
              {report.keyFindings && report.keyFindings.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-sm font-bold text-slate-900 font-cairo">
                    2. أبرز النتائج والإنجازات
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {report.keyFindings.map((finding, idx) => (
                      <div
                        key={idx}
                        className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 flex items-start gap-2"
                      >
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{finding}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* KPI Metrics Table */}
              {report.metricsTable && report.metricsTable.length > 0 && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-slate-900 font-cairo">
                      3. مصفوفة مؤشرات الأداء الرئيسية (KPIs)
                    </h3>
                    <span className="text-[11px] text-slate-400">تتبع المستهدف والمحقق</span>
                  </div>

                  <div className="overflow-x-auto border border-slate-200 rounded-xl">
                    <table className="w-full text-xs text-right border-collapse">
                      <thead className="bg-slate-100 text-slate-800 font-bold border-b border-slate-200">
                        <tr>
                          <th className="p-3">المؤشر</th>
                          <th className="p-3">المستهدف</th>
                          <th className="p-3">المحقق</th>
                          <th className="p-3">نسبة الإنجاز / الفرق</th>
                          <th className="p-3">الحالة</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {report.metricsTable.map((m, idx) => (
                          <tr key={idx} className="hover:bg-slate-50">
                            <td className="p-3 font-semibold text-slate-900">{m.metric}</td>
                            <td className="p-3 text-slate-600">{m.target}</td>
                            <td className="p-3 font-bold text-slate-900">{m.achieved}</td>
                            <td className="p-3 text-indigo-700 font-mono font-bold">{m.variance}</td>
                            <td className="p-3">
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                  m.status === 'مكتمل'
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : m.status === 'قيد الإنجاز'
                                    ? 'bg-amber-100 text-amber-800'
                                    : 'bg-rose-100 text-rose-800'
                                }`}
                              >
                                {m.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Detailed Sections */}
              {report.detailedSections?.map((section, sIdx) => (
                <div key={sIdx} className="space-y-2 pt-2">
                  <h3 className="text-sm font-bold text-slate-900 font-cairo">
                    {sIdx + 4}. {section.title}
                  </h3>
                  <p className="text-xs text-slate-700 leading-relaxed text-justify">
                    {section.content}
                  </p>
                  {section.bulletPoints && (
                    <ul className="list-disc list-inside text-xs text-slate-700 space-y-1 pr-2">
                      {section.bulletPoints.map((bp, bIdx) => (
                        <li key={bIdx}>{bp}</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}

              {/* Recommendations Table */}
              {report.recommendations && report.recommendations.length > 0 && (
                <div className="space-y-2 pt-3 border-t border-slate-200">
                  <h3 className="text-sm font-bold text-slate-900 font-cairo">
                    التوصيات والقرارات المقترحة
                  </h3>
                  <div className="space-y-2">
                    {report.recommendations.map((rec, rIdx) => (
                      <div
                        key={rIdx}
                        className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs flex items-start justify-between gap-3"
                      >
                        <div className="space-y-1">
                          <div className="font-bold text-slate-900">{rec.recommendation}</div>
                          <div className="text-[11px] text-slate-500">
                            الأثر المتوقع: {rec.expectedImpact} | الجهة المسؤولة: {rec.owner}
                          </div>
                        </div>
                        <span
                          className={`px-2.5 py-0.5 rounded-md text-[10px] font-bold shrink-0 ${
                            rec.priority === 'عالية'
                              ? 'bg-rose-100 text-rose-800'
                              : rec.priority === 'متوسطة'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-slate-200 text-slate-700'
                          }`}
                        >
                          أولوية {rec.priority}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-white p-12 rounded-2xl border border-slate-200 text-center text-slate-400 space-y-3">
              <FileText className="w-12 h-12 mx-auto text-slate-300" />
              <p className="text-sm">أدخل بيانات التقرير واضغط "توليد التقرير التنفيذي"</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
