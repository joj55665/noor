import React, { useState } from 'react';
import {
  FileText,
  Sparkles,
  Download,
  Printer,
  Copy,
  Check,
  Save,
  RotateCcw,
  Palette,
  Send,
  HelpCircle,
  FileCheck,
  Stamp,
  Paperclip,
  Share2,
} from 'lucide-react';
import { OfficialLetterData, ArchiveItem } from '../../types';
import { SAMPLE_LETTERS } from '../../data/sampleDocuments';
import { exportLetterToDocx, printFormattedDocument } from '../../utils/exportUtils';

interface LetterWriterProps {
  onSaveToArchive: (item: Omit<ArchiveItem, 'id' | 'createdAt'>) => void;
  initialData?: OfficialLetterData;
  initialBodyContent?: string;
}

export const LetterWriter: React.FC<LetterWriterProps> = ({
  onSaveToArchive,
  initialData,
  initialBodyContent,
}) => {
  // Form State
  const [letterType, setLetterType] = useState(initialData?.letterType || 'خطاب رسمي عاجل');
  const [issuer, setIssuer] = useState(initialData?.issuer || 'وزارة النفط - وكالة التحول الرقمي والتقنيات البترولية');
  const [recipient, setRecipient] = useState(initialData?.recipient || 'سعادة وكيل الوزارة لشؤون الاستكشاف والإنتاج المحترم');
  const [subject, setSubject] = useState(initialData?.subject || 'طلب اعتماد المخصصات الإضافية لمشاريع أتمتة الحقول ومراقبة الإنتاج بالذكاء الاصطناعي');
  const [keyPoints, setKeyPoints] = useState(
    initialBodyContent ||
      initialData?.bodyParagraphs?.join('\n\n') ||
      'نرفع لسعادتكم التقرير الفني والمالي لمشروع منظومة المكتب الذكي وأتمتة مراقبة المكامن النفطية وحوكمة المراسلات البترولية، ونطلب التكرم بالموافقة على اعتماد الموازنة التشغيلية المرفقة وتشكيل فريق العمل المشترك.'
  );
  const [tone, setTone] = useState('رسمي حكومي رصين');
  const [referenceNumber, setReferenceNumber] = useState(initialData?.referenceNumber || `و-ن / ${Math.floor(10000 + Math.random() * 90000)} / 1448`);
  const [attachments, setAttachments] = useState(
    initialData?.attachmentsList?.join(' ، ') ||
      'كراسة الشروط الفنية (ملف PDF) ، جدول الميزانية التقديرية (Excel) ، محضر اجتماع اللجنة الوزارية'
  );
  const [copiesTo, setCopiesTo] = useState(
    initialData?.copiesToList?.join(' ، ') ||
      'الديوان العام للمحاسبة ، هيئة الحكومة الرقمية ، مكتب معالي الوزير للمتابعة'
  );
  const [actionRequired, setActionRequired] = useState('التفضل بالاطلاع والتوجيه بما يلزم لاعتماده');
  const [signOff, setSignOff] = useState(
    initialData?.signOff || 'وكيل الوزارة للتحول الرقمي والذكاء الاصطناعي\nد. فهد بن عبدالعزيز العتيبي'
  );
  const [letterTheme, setLetterTheme] = useState<'gov-gold' | 'royal-blue' | 'classic-emerald' | 'modern-slate'>('gov-gold');

  // Output / Result State
  const [currentLetter, setCurrentLetter] = useState<OfficialLetterData | null>(initialData || SAMPLE_LETTERS[0]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  // Quick Preset Handlers
  const handleLoadSample = (sample: OfficialLetterData) => {
    setLetterType(sample.letterType);
    setIssuer(sample.issuer);
    setRecipient(sample.recipient);
    setSubject(sample.subject);
    setKeyPoints(sample.bodyParagraphs.join('\n\n'));
    setReferenceNumber(sample.referenceNumber);
    setAttachments(sample.attachmentsList.join(' ، '));
    setCopiesTo(sample.copiesToList.join(' ، '));
    if (sample.signOff) setSignOff(sample.signOff);
    if (sample.theme) setLetterTheme(sample.theme);
    setCurrentLetter(sample);
  };

  const handleGenerate = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setIsLoading(true);
    setError(null);
    setSavedSuccess(false);

    try {
      const response = await fetch('/api/ai/official-letter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          letterType,
          issuer,
          recipient,
          subject,
          keyPoints,
          tone,
          referenceNumber,
          attachments,
          copiesTo,
          actionRequired,
          signOff,
        }),
      });

      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.error || 'فشلت معالجة صياغة الكتاب الرسمي.');
      }

      const generatedData: OfficialLetterData = {
        ...result.data,
        letterType,
        issuer,
        recipient,
        subject,
        signOff: signOff || result.data.signOff || 'وكيل الوزارة للتحول الرقمي والذكاء الاصطناعي\nد. فهد بن عبدالعزيز العتيبي',
        referenceNumber: result.data.referenceNumber || referenceNumber,
        dateHijriAndGregorian: result.data.dateHijriAndGregorian || new Date().toLocaleDateString('ar-SA'),
        theme: letterTheme,
        createdAt: new Date().toISOString(),
      };

      setCurrentLetter(generatedData);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'حدث خطأ في الاتصال بالخادم.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = () => {
    if (!currentLetter) return;
    const textToCopy = `
${currentLetter.issuerHeader || currentLetter.issuer}
الرقم المرجعي: ${currentLetter.referenceNumber} | التاريخ: ${currentLetter.dateHijriAndGregorian}

${currentLetter.recipientSalutation || currentLetter.recipient}
السلام عليكم ورحمة الله وبركاته،، وبعد:

الموضوع: ${currentLetter.subject}

${currentLetter.openingSentence || ''}

${(currentLetter.bodyParagraphs || []).join('\n\n')}

${currentLetter.closingSentence || 'وتفضلوا بقبول وافر الاحترام والتقدير،،،'}

${currentLetter.signOff || currentLetter.issuer}

المرفقات: ${(currentLetter.attachmentsList || []).join(' ، ')}
نسخة إلى: ${(currentLetter.copiesToList || []).join(' ، ')}
`.trim();

    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSaveArchive = () => {
    if (!currentLetter) return;
    onSaveToArchive({
      title: currentLetter.title || `خطاب: ${currentLetter.subject}`,
      type: 'letter',
      category: 'مراسلات رسمية',
      referenceNumber: currentLetter.referenceNumber,
      date: new Date().toISOString().split('T')[0],
      summary: currentLetter.summary || `خطاب رسمي موجه إلى ${currentLetter.recipient} بخصوص ${currentLetter.subject}`,
      content: currentLetter.bodyParagraphs?.join('\n\n') || '',
      tags: ['خطاب رسمي', letterType, currentLetter.issuer.slice(0, 15)],
      structuredData: currentLetter,
      hasAttachments: Boolean(currentLetter.attachmentsList?.length),
      hasStampOrSignature: true,
      fileSize: '350 KB',
    });
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  const getThemeBorderClass = () => {
    switch (letterTheme) {
      case 'gov-gold':
        return 'border-t-8 border-amber-600';
      case 'royal-blue':
        return 'border-t-8 border-blue-700';
      case 'classic-emerald':
        return 'border-t-8 border-emerald-700';
      case 'modern-slate':
        return 'border-t-8 border-slate-700';
      default:
        return 'border-t-8 border-amber-600';
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner & Presets */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 bg-blue-100 text-blue-700 rounded-lg">
              <FileText className="w-5 h-5" />
            </span>
            <h2 className="text-lg font-bold text-slate-900 font-cairo">
              صياغة المعاملات والمراسلات الحكومية والرسمية
            </h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            صياغة بروتوكولية دقيقة ومطابقة للأنظمة والمعايير الإدارية المعتمدة
          </p>
        </div>

        {/* Quick Sample Selector */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-500">نماذج جاهزة:</span>
          {SAMPLE_LETTERS.map((s, idx) => (
            <button
              key={s.id || idx}
              id={`load-sample-letter-${idx}`}
              onClick={() => handleLoadSample(s)}
              className="text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1.5 rounded-lg border border-slate-200/80 transition-colors font-medium"
            >
              {s.letterType}
            </button>
          ))}
        </div>
      </div>

      {/* Main Grid: Form on the Right, Live Official Document Preview on the Left */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Form Panel (5 cols) */}
        <div className="xl:col-span-5 bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-blue-600" />
              بيانات ومحددات المعاملة
            </h3>
            <span className="text-[11px] text-slate-400">حقول مدعومة بالذكاء الاصطناعي</span>
          </div>

          <form onSubmit={handleGenerate} className="space-y-3.5">
            {/* Document Type */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                نوع الوثيقة / المستند
              </label>
              <select
                id="input-letter-type"
                value={letterType}
                onChange={(e) => setLetterType(e.target.value)}
                className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800 focus:bg-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-hidden font-medium"
              >
                <option value="خطاب رسمي عاجل">خطاب رسمي عاجل</option>
                <option value="تعميم إداري عام">تعميم إداري عام</option>
                <option value="مذكرة داخلية">مذكرة داخلية (عاجلة / سرية)</option>
                <option value="قرار إداري / تنفيذي">قرار إداري / تنفيذي</option>
                <option value="رد رسمي على معاملة سابقة">رد رسمي على معاملة سابقة</option>
                <option value="محضر اجتماع وتوصيات">محضر اجتماع وتوصيات</option>
                <option value="طلب استثناء / ترقية / إجازة">طلب استثناء / ترقية / إجازة</option>
              </select>
            </div>

            {/* Issuer & Recipient */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  الجهة المصدرة (الصادر)
                </label>
                <input
                  id="input-letter-issuer"
                  type="text"
                  value={issuer}
                  onChange={(e) => setIssuer(e.target.value)}
                  placeholder="مثال: الإدارة العامة لتقنية المعلومات"
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800 focus:bg-white focus:border-blue-500 outline-hidden"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  الجهة الموجه إليها (الوارد)
                </label>
                <input
                  id="input-letter-recipient"
                  type="text"
                  value={recipient}
                  onChange={(e) => setRecipient(e.target.value)}
                  placeholder="مثال: معالي وزير المالية الموقر"
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800 focus:bg-white focus:border-blue-500 outline-hidden"
                  required
                />
              </div>
            </div>

            {/* Subject */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                موضوع المعاملة
              </label>
              <input
                id="input-letter-subject"
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="مثال: طلب اعتماد المخصص المالي لمشروع الأرشفة"
                className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800 focus:bg-white focus:border-blue-500 outline-hidden font-semibold"
                required
              />
            </div>

            {/* Key Points & Facts */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-bold text-slate-700">
                  الوقائع والطلبات والنقاط الجوهرية
                </label>
                <span className="text-[10px] text-slate-400">
                  اكتب أفكارك باختصار وسيتولى الذكاء الاصطناعي الصياغة الرسمية
                </span>
              </div>
              <textarea
                id="input-letter-keypoints"
                rows={4}
                value={keyPoints}
                onChange={(e) => setKeyPoints(e.target.value)}
                placeholder="اكتب النقاط الرئيسية، الأسباب، والقرارات المطلوبة..."
                className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg p-3 text-slate-800 focus:bg-white focus:border-blue-500 outline-hidden leading-relaxed"
                required
              />
            </div>

            {/* Reference & Tone */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  الرقم المرجعي / الإشارة
                </label>
                <input
                  id="input-letter-ref"
                  type="text"
                  value={referenceNumber}
                  onChange={(e) => setReferenceNumber(e.target.value)}
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800 focus:bg-white focus:border-blue-500 outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  النبرة البروتوكولية
                </label>
                <select
                  id="input-letter-tone"
                  value={tone}
                  onChange={(e) => setTone(e.target.value)}
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800 focus:bg-white focus:border-blue-500 outline-hidden"
                >
                  <option value="رسمي حكومي رصين">رسمي حكومي رصين</option>
                  <option value="تنفيذي حازم">تنفيذي حازم ومباشر</option>
                  <option value="دبلوماسي عالي التقدير">دبلوماسي عالي التقدير</option>
                  <option value="قانوني ونظامي">قانوني ونظامي مستند لمواد</option>
                  <option value="تجاري وشراكة">تجاري وشراكة أعمال</option>
                </select>
              </div>
            </div>

            {/* Attachments & Copies To */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-bold text-slate-700 flex items-center gap-1">
                    <Paperclip className="w-3 h-3 text-blue-600" />
                    المرفقات (مفصولة بفاصلة)
                  </label>
                </div>
                <input
                  id="input-letter-attachments"
                  type="text"
                  value={attachments}
                  onChange={(e) => {
                    const val = e.target.value;
                    setAttachments(val);
                    if (currentLetter) {
                      setCurrentLetter({
                        ...currentLetter,
                        attachmentsList: val.split(/[،,]/).map((s) => s.trim()).filter(Boolean),
                      });
                    }
                  }}
                  placeholder="كراسة الشروط الفنية (ملف PDF) ، جدول الميزانية التقديرية (Excel) ، محضر اجتماع اللجنة الوزارية"
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800 focus:bg-white focus:border-blue-500 outline-hidden"
                />
                <button
                  type="button"
                  id="preset-default-attachments"
                  onClick={() => {
                    const val = 'كراسة الشروط الفنية (ملف PDF) ، جدول الميزانية التقديرية (Excel) ، محضر اجتماع اللجنة الوزارية';
                    setAttachments(val);
                    if (currentLetter) {
                      setCurrentLetter({
                        ...currentLetter,
                        attachmentsList: val.split(/[،,]/).map((s) => s.trim()).filter(Boolean),
                      });
                    }
                  }}
                  className="text-[10px] text-blue-600 hover:text-blue-800 hover:underline block text-right"
                >
                  + إدراج: كراسة الشروط الفنية ، جدول الميزانية ، محضر الاجتماع
                </button>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-bold text-slate-700 flex items-center gap-1">
                    <Share2 className="w-3 h-3 text-blue-600" />
                    نسخة مع التحية إلى:
                  </label>
                </div>
                <input
                  id="input-letter-copies"
                  type="text"
                  value={copiesTo}
                  onChange={(e) => {
                    const val = e.target.value;
                    setCopiesTo(val);
                    if (currentLetter) {
                      setCurrentLetter({
                        ...currentLetter,
                        copiesToList: val.split(/[،,]/).map((s) => s.trim()).filter(Boolean),
                      });
                    }
                  }}
                  placeholder="الديوان العام للمحاسبة ، هيئة الحكومة الرقمية ، مكتب معالي الوزير للمتابعة"
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800 focus:bg-white focus:border-blue-500 outline-hidden"
                />
                <button
                  type="button"
                  id="preset-default-copies"
                  onClick={() => {
                    const val = 'الديوان العام للمحاسبة ، هيئة الحكومة الرقمية ، مكتب معالي الوزير للمتابعة';
                    setCopiesTo(val);
                    if (currentLetter) {
                      setCurrentLetter({
                        ...currentLetter,
                        copiesToList: val.split(/[،,]/).map((s) => s.trim()).filter(Boolean),
                      });
                    }
                  }}
                  className="text-[10px] text-blue-600 hover:text-blue-800 hover:underline block text-right"
                >
                  + إدراج: الديوان العام للمحاسبة ، هيئة الحكومة الرقمية ، مكتب الوزير
                </button>
              </div>
            </div>

            {/* Signature & Approval Block */}
            <div className="bg-slate-50/80 p-3.5 rounded-xl border border-slate-200/90 space-y-2">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <Stamp className="w-3.5 h-3.5 text-blue-600" />
                  التوقيع والاعتماد (الصفة والاسم)
                </label>
                <span className="text-[10px] text-slate-500">يظهر في أسفل المعاملة المعتمدة</span>
              </div>
              <textarea
                id="input-letter-signoff"
                rows={2}
                value={signOff}
                onChange={(e) => {
                  const val = e.target.value;
                  setSignOff(val);
                  if (currentLetter) {
                    setCurrentLetter({ ...currentLetter, signOff: val });
                  }
                }}
                placeholder="وكيل الوزارة للتحول الرقمي والذكاء الاصطناعي&#10;د. فهد بن عبدالعزيز العتيبي"
                className="w-full text-xs bg-white border border-slate-200 rounded-lg p-2.5 text-slate-800 focus:border-blue-500 outline-hidden font-medium leading-relaxed"
                required
              />

              {/* Quick Signatory Presets */}
              <div className="pt-1 flex flex-wrap items-center gap-1.5">
                <span className="text-[10px] text-slate-400 font-semibold">نماذج سريعة:</span>
                <button
                  type="button"
                  id="preset-signoff-fahad-otaibi"
                  onClick={() => {
                    const val = 'وكيل الوزارة للتحول الرقمي والذكاء الاصطناعي\nد. فهد بن عبدالعزيز العتيبي';
                    setSignOff(val);
                    if (currentLetter) setCurrentLetter({ ...currentLetter, signOff: val });
                  }}
                  className="text-[10px] bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold px-2 py-1 rounded border border-blue-200 transition-colors"
                >
                  ✓ د. فهد بن عبدالعزيز العتيبي (وكيل الوزارة للتحول الرقمي)
                </button>
                <button
                  type="button"
                  id="preset-signoff-khalid-mansoor"
                  onClick={() => {
                    const val = 'وكيل الوزارة لشؤون الاستكشاف والإنتاج البترولي\nم. خالد بن ناصر المنصور';
                    setSignOff(val);
                    if (currentLetter) setCurrentLetter({ ...currentLetter, signOff: val });
                  }}
                  className="text-[10px] bg-white hover:bg-slate-100 text-slate-700 px-2 py-1 rounded border border-slate-200 transition-colors"
                >
                  م. خالد المنصور (وكيل الاستكشاف)
                </button>
                <button
                  type="button"
                  id="preset-signoff-ahmed"
                  onClick={() => {
                    const val = 'مدير عام الشؤون القانونية والعقود البترولية\nالمستشار أحمد بن حمد السديري';
                    setSignOff(val);
                    if (currentLetter) setCurrentLetter({ ...currentLetter, signOff: val });
                  }}
                  className="text-[10px] bg-white hover:bg-slate-100 text-slate-700 px-2 py-1 rounded border border-slate-200 transition-colors"
                >
                  المستشار أحمد السديري (العقود البترولية)
                </button>
              </div>
            </div>

            {/* Theme / Visual Template Selector */}
            <div className="pt-1">
              <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
                <Palette className="w-3.5 h-3.5 text-slate-500" />
                سمة وثيقة المعاملة الرسمية
              </label>
              <div className="grid grid-cols-4 gap-2">
                {[
                  { id: 'gov-gold', label: 'ذهبي ملكي', color: 'bg-amber-600' },
                  { id: 'royal-blue', label: 'أزرق وزاري', color: 'bg-blue-700' },
                  { id: 'classic-emerald', label: 'أخضر رسمي', color: 'bg-emerald-700' },
                  { id: 'modern-slate', label: 'رمادي مؤسسي', color: 'bg-slate-700' },
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setLetterTheme(t.id as any)}
                    className={`text-[11px] p-2 rounded-lg border text-center transition-all ${
                      letterTheme === t.id
                        ? 'border-blue-600 bg-blue-50 font-bold text-blue-900 shadow-xs'
                        : 'border-slate-200 hover:bg-slate-50 text-slate-600'
                    }`}
                  >
                    <div className={`w-3 h-3 ${t.color} rounded-full mx-auto mb-1`} />
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Submit Button */}
            <button
              id="generate-letter-submit-btn"
              type="submit"
              disabled={isLoading}
              className="w-full mt-2 py-3 px-4 bg-linear-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-xs font-bold rounded-xl shadow-md shadow-blue-500/20 flex items-center justify-center gap-2 transition-all disabled:opacity-50 cursor-pointer"
            >
              {isLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>جاري الصياغة والتحقق البروتوكولي...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-amber-300" />
                  <span>صياغة الكتاب الرسمي بالذكاء الاصطناعي</span>
                </>
              )}
            </button>

            {error && (
              <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-center gap-2">
                <span>⚠️ {error}</span>
              </div>
            )}
          </form>
        </div>

        {/* Live Document Preview Panel (7 cols) */}
        <div className="xl:col-span-7 space-y-3">
          {/* Action Toolbar */}
          <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-700">معاينة المستند الرسمي</span>
              {currentLetter?.referenceNumber && (
                <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-mono">
                  {currentLetter.referenceNumber}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                id="export-letter-word-btn"
                onClick={() => currentLetter && exportLetterToDocx(currentLetter)}
                disabled={!currentLetter}
                className="flex items-center gap-1 px-3 py-1.5 text-xs font-bold bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-lg border border-blue-200 transition-colors"
                title="تصدير ملف Microsoft Word (.docx)"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Word (.docx)</span>
              </button>

              <button
                id="print-letter-btn"
                onClick={() => printFormattedDocument('printable-official-letter', currentLetter?.title || 'خطاب رسمي')}
                disabled={!currentLetter}
                className="flex items-center gap-1 px-3 py-1.5 text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg border border-slate-200 transition-colors"
                title="طباعة أو حفظ بصيغة PDF"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>طباعة / PDF</span>
              </button>

              <button
                id="copy-letter-text-btn"
                onClick={handleCopy}
                disabled={!currentLetter}
                className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition-colors"
                title="نسخ النص كاملاً"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'تم النسخ' : 'نسخ'}</span>
              </button>

              <button
                id="save-letter-archive-btn"
                onClick={handleSaveArchive}
                disabled={!currentLetter}
                className="flex items-center gap-1 px-3.5 py-1.5 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg shadow-xs transition-colors"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{savedSuccess ? 'تم الحفظ في الأرشيف ✓' : 'حفظ في الأرشيف'}</span>
              </button>
            </div>
          </div>

          {/* Printable Official Paper Sheet */}
          {currentLetter ? (
            <div
              id="printable-official-letter"
              className={`bg-white p-8 sm:p-12 rounded-2xl border border-slate-200 paper-sheet ${getThemeBorderClass()} space-y-6 relative transition-all min-h-[620px]`}
            >
              {/* Watermark Logo Simulation in background */}
              <div className="absolute inset-0 flex items-center justify-center opacity-[0.03] pointer-events-none select-none">
                <div className="text-center font-amiri text-8xl font-bold">
                  {currentLetter.issuer.split(' ')[0] || 'رسمي'}
                </div>
              </div>

              {/* Header Top Line */}
              <div className="flex items-start justify-between border-b-2 border-slate-800/20 pb-4 text-xs">
                {/* Right: Issuer Header */}
                <div className="space-y-1 text-right">
                  <div className="font-bold text-slate-900 text-sm font-cairo">
                    {currentLetter.issuerHeader || currentLetter.issuer}
                  </div>
                  <div className="text-slate-500 text-[11px]">
                    {currentLetter.letterType}
                  </div>
                </div>

                {/* Center: Bismillah */}
                <div className="text-center">
                  <div className="font-amiri font-bold text-base text-slate-800">
                    بسم الله الرحمن الرحيم
                  </div>
                </div>

                {/* Left: Metadata & Reference & Date */}
                <div className="space-y-1 text-left text-[11px] text-slate-600">
                  <div>
                    <span className="font-semibold text-slate-800">الرقم: </span>
                    <span className="font-mono">{currentLetter.referenceNumber || '---'}</span>
                  </div>
                  <div>
                    <span className="font-semibold text-slate-800">التاريخ: </span>
                    <span>{currentLetter.dateHijriAndGregorian || '---'}</span>
                  </div>
                  <div>
                    <span className="font-semibold text-slate-800">المرفقات: </span>
                    <span>{currentLetter.attachmentsList?.length ? `${currentLetter.attachmentsList.length} مرفقات` : 'لا يوجد'}</span>
                  </div>
                </div>
              </div>

              {/* Salutation & Recipient */}
              <div className="pt-2 space-y-2 text-right">
                <div className="text-base font-bold text-slate-900 font-cairo">
                  {currentLetter.recipientSalutation || `سعادة / ${currentLetter.recipient}   المحترم`}
                </div>
                <div className="text-sm font-medium text-slate-700">
                  السلام عليكم ورحمة الله وبركاته،، وبعد:
                </div>
              </div>

              {/* Subject Bar */}
              <div className="bg-slate-50 border-r-4 border-blue-600 p-3 rounded-r-lg">
                <span className="font-bold text-slate-900 text-sm">
                  الموضوع: {currentLetter.subject}
                </span>
              </div>

              {/* Body Content */}
              <div className="space-y-4 text-slate-800 text-sm leading-relaxed text-justify font-normal">
                {currentLetter.openingSentence && (
                  <p className="font-medium text-slate-900 leading-relaxed">
                    {currentLetter.openingSentence}
                  </p>
                )}

                {currentLetter.bodyParagraphs?.map((paragraph, index) => (
                  <p key={index} className="leading-relaxed indent-4">
                    {paragraph}
                  </p>
                ))}
              </div>

              {/* Closing Formula */}
              <div className="pt-4 text-center font-semibold text-slate-800 text-sm">
                {currentLetter.closingSentence || 'وتفضلوا بقبول فائق التحية والتقدير،،،'}
              </div>

              {/* Sign-Off & Official Stamp Block */}
              <div className="pt-6 flex items-end justify-between">
                {/* Left: Stamp / Seal */}
                <div className="w-32 h-32 border-2 border-dashed border-red-700/60 rounded-full flex flex-col items-center justify-center text-red-700/80 transform -rotate-12 select-none">
                  <Stamp className="w-5 h-5 mb-0.5" />
                  <span className="text-[10px] font-bold">صادر معتمد</span>
                  <span className="text-[8px] font-mono">{currentLetter.referenceNumber || 'VERIFIED'}</span>
                  <span className="text-[8px]">المنظومة الرقمية</span>
                </div>

                {/* Right: Signature */}
                <div className="text-left space-y-2 pl-4">
                  <div className="text-xs text-slate-500">التوقيع والاعتماد</div>
                  <div className="text-sm font-bold text-slate-900 whitespace-pre-line font-cairo">
                    {currentLetter.signOff || currentLetter.issuer}
                  </div>
                  <div className="w-36 h-0.5 bg-slate-300 mt-2" />
                </div>
              </div>

              {/* Footer: Attachments & Copies */}
              <div className="pt-6 border-t border-slate-200 text-[11px] text-slate-500 space-y-1">
                {currentLetter.attachmentsList && currentLetter.attachmentsList.length > 0 && (
                  <div className="flex items-center gap-1.5">
                    <Paperclip className="w-3 h-3 text-slate-400" />
                    <span className="font-semibold text-slate-700">المرفقات:</span>
                    <span>{currentLetter.attachmentsList.join(' ، ')}</span>
                  </div>
                )}
                {currentLetter.copiesToList && currentLetter.copiesToList.length > 0 && (
                  <div className="flex items-center gap-1.5">
                    <Share2 className="w-3 h-3 text-slate-400" />
                    <span className="font-semibold text-slate-700">نسخة مع التحية إلى:</span>
                    <span>{currentLetter.copiesToList.join(' ، ')}</span>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="bg-white p-12 rounded-2xl border border-slate-200 text-center text-slate-400 space-y-3">
              <FileText className="w-12 h-12 mx-auto text-slate-300" />
              <p className="text-sm">قم بتعبئة بيانات المعاملة ثم اضغط "صياغة الكتاب الرسمي"</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
