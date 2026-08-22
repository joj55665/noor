import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import { createServer as createViteServer } from 'vite';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in the environment.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function startServer() {
  const app = express();
  const PORT = 3001;

  // Support JSON payloads with images/base64
  app.use(express.json({ limit: '50mb' }));
  app.use(express.urlencoded({ extended: true, limit: '50mb' }));

  // Health check
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // 1. Official Letter Drafting
  app.post('/api/ai/official-letter', async (req, res) => {
    try {
      const {
        letterType = 'خطاب رسمي',
        issuer = '',
        recipient = '',
        subject = '',
        keyPoints = '',
        tone = 'رسمي حكومي صارم',
        referenceNumber = '',
        attachments = '',
        copiesTo = '',
        actionRequired = '',
        signOff = '',
      } = req.body;

      const ai = getGeminiClient();

      const prompt = `أنت خبير صياغة المعاملات والمراسلات الحكومية والشركات الرسمية وفق أعلى معايير البروتوكول الإداري العربي المعتمد.
المطلوب إنشاء كتاب/خطاب رسمي متكامل وعالي الاحترافية بالبيانات التالية:
- نوع المستند: ${letterType}
- الجهة المصدرة / الصفة: ${issuer || 'غير محددة'}
- الجهة الموجه إليها / الصفة: ${recipient || 'غير محددة'}
- موضوع المعاملة: ${subject || 'غير محدد'}
- النقاط الجوهرية والوقائع: ${keyPoints || 'صياغة كتاب نموذجي'}
- النبرة والأسلوب: ${tone}
- الإشارة / رقم المرجع السابق: ${referenceNumber || 'لا يوجد'}
- المرفقات: ${attachments || 'لا يوجد'}
- نسخ إلى (المعمم عليهم): ${copiesTo || 'لا يوجد'}
- الإجراء المطلوب / الخاتمة: ${actionRequired || 'التوجيه بما يلزم'}
- التوقيع والاعتماد المطلوب: ${signOff || 'وكيل الوزارة للتحول الرقمي والذكاء الاصطناعي\nد. فهد بن عبدالعزيز العتيبي'}

قم بإرجاع استجابة بتنسيق JSON حصراً بالمخطط التالي:
{
  "title": "عنوان الكتاب",
  "referenceNumber": "رقم الصادر أو الإشارة المرجعية المقترحة",
  "dateHijriAndGregorian": "التاريخ الهجري والميلادي",
  "issuerHeader": "الترويسة الرسمية للجهة الصادرة",
  "recipientSalutation": "صيغة المخاطبة والتحية الرسمية الدقيقة (مثال: سعادة / معالي / حضرة المحترم)",
  "openingSentence": "الافتتاحية البروتوكولية المناسبة للموضوع",
  "bodyParagraphs": ["الفقرة الأولى (تمهيد وسياق)", "الفقرة الثانية (العرض والتحليل والوقائع)", "الفقرة الثالثة (الأسس النظامية أو الإدارية)"],
  "closingSentence": "الخاتمة الإدارية وصيغة التقدير",
  "signOff": "${signOff || 'وكيل الوزارة للتحول الرقمي والذكاء الاصطناعي\\nد. فهد بن عبدالعزيز العتيبي'}",
  "attachmentsList": ["مرفق 1", "مرفق 2"],
  "copiesToList": ["نسخة إلى جهة 1"],
  "fullMarkdown": "النص الكامل منسقاً بتنسيق Markdown جاهز للطباعة والمشاركة والنسخ",
  "summary": "ملخص تنفيذي موجز لمحتوى الكتاب في سطرين"
}`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.7-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          temperature: 0.3,
        },
      });

      const parsed = JSON.parse(response.text || '{}');
      res.json({ success: true, data: parsed });
    } catch (error: any) {
      console.error('Error in /api/ai/official-letter:', error);
      res.status(500).json({ success: false, error: error.message || 'حدث خطأ أثناء صياغة الكتاب الرسمي.' });
    }
  });

  // 2. Professional Phrasing & Proofreading
  app.post('/api/ai/proofread', async (req, res) => {
    try {
      const { text, targetTone = 'رسمي حكومي', targetAudience = 'إدارة عليا' } = req.body;
      if (!text) {
        return res.status(400).json({ success: false, error: 'النص المطلوب تصحيحه غير موجود' });
      }

      const ai = getGeminiClient();

      const prompt = `أنت مدقق لغوي ومستشار صياغة إدارية وقانونية رفيع المستوى.
المطلوب تدقيق وتحسين النص التالي الموجه إلى (${targetAudience}) بنمط صياغة (${targetTone}):
---
${text}
---

المطلوب إرجاع رد بتنسيق JSON بالمخطط التالي:
{
  "improvedText": "النص المحسن والمنقح بالكامل بأفضل صياغة إدارية وبلاغية رصينة",
  "alternativeOptions": [
    {
      "style": "مختصر ومباشر جداً",
      "text": "..."
    },
    {
      "style": "دبلوماسي عالي التقدير",
      "text": "..."
    },
    {
      "style": "نظامي / قانوني حازم",
      "text": "..."
    }
  ],
  "corrections": [
    {
      "original": "العبارة الأصلية",
      "corrected": "العبارة البديلة",
      "reason": "سبب التعديل (إملائي، نحوي، ركاكة أسلوب، غير ملائم بروتوكولياً)",
      "category": "نحوي | إملائي | أسلوبي | بروتوكولي"
    }
  ],
  "qualityScore": 85,
  "editorialNotes": "ملاحظات وتوجيهات للموظف لتحسين التواصل الإداري مستقبلاً"
}`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.7-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          temperature: 0.2,
        },
      });

      const parsed = JSON.parse(response.text || '{}');
      res.json({ success: true, data: parsed });
    } catch (error: any) {
      console.error('Error in /api/ai/proofread:', error);
      res.status(500).json({ success: false, error: error.message || 'حدث خطأ أثناء تدقيق النص.' });
    }
  });

  // 3. Reports Generation
  app.post('/api/ai/generate-report', async (req, res) => {
    try {
      const {
        reportType = 'تقرير أداء دوري',
        title = '',
        department = '',
        period = '',
        rawDetails = '',
        kpis = '',
        challenges = '',
        recommendations = '',
      } = req.body;

      const ai = getGeminiClient();

      const prompt = `أنت خبير إعداد التقارير الإدارية، الاستراتيجية، المالية والتنفيذية للشركات والوزارات.
المطلوب إعداد تقرير متكامل وعالي الاحترافية بالبيانات التالية:
- نوع التقرير: ${reportType}
- عنوان التقرير: ${title || 'تقرير دوري'}
- الإدارة / القسم: ${department || 'الإدارة العامة'}
- الفترة الزمنية المغطاة: ${period || 'الفترة الحالية'}
- التفاصيل والبيانات الخام: ${rawDetails || 'إعداد نموذج قياسي'}
- مؤشرات الأداء والنتائج: ${kpis || 'غير محددة'}
- التحديات والمعوقات: ${challenges || 'لا توجد'}
- التوصيات المرجوة: ${recommendations || 'مواصلة التحسين'}

أعد النتيجة بتنسيق JSON بالمخطط التالي:
{
  "reportTitle": "عنوان التقرير الفخم والشامل",
  "metadata": {
    "preparedBy": "${department}",
    "period": "${period}",
    "date": "التاريخ الحالي",
    "classification": "سري للغاية / للاستخدام الداخلي / عام"
  },
  "executiveSummary": "الملخص التنفيذي المركز (فقرتان واضحتان)",
  "keyFindings": ["نتيجة بارزة 1", "نتيجة بارزة 2", "نتيجة بارزة 3"],
  "metricsTable": [
    {
      "metric": "اسم المؤشر",
      "target": "المستهدف",
      "achieved": "المحقق",
      "variance": "نسبة الإنجاز أو الفرق",
      "status": "مكتمل | قيد الإنجاز | متأخر"
    }
  ],
  "detailedSections": [
    {
      "title": "عنوان القسم الأول",
      "content": "محتوى تفصيلي غني بالتحليل",
      "bulletPoints": ["نقطة 1", "نقطة 2"]
    },
    {
      "title": "عنوان القسم الثاني",
      "content": "محتوى تحليلي للأنشطة والعمليات",
      "bulletPoints": ["نقطة 1", "نقطة 2"]
    }
  ],
  "challengesAndMitigations": [
    {
      "challenge": "التحدي المرصود",
      "mitigation": "خطة المعالجة أو التجاوز المقترحة"
    }
  ],
  "recommendations": [
    {
      "priority": "عالية | متوسطة | منخفضة",
      "recommendation": "نص التوصية الدقيق",
      "expectedImpact": "الأثر المتوقع",
      "owner": "الجهة المسؤولة عن التنفيذ"
    }
  ],
  "nextSteps": ["الخطوة القادمة 1", "الخطوة القادمة 2"],
  "fullMarkdown": "النص الكامل المنسق للتقرير بتنسيق Markdown جاهز للطباعة والتصدير"
}`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.7-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          temperature: 0.3,
        },
      });

      const parsed = JSON.parse(response.text || '{}');
      res.json({ success: true, data: parsed });
    } catch (error: any) {
      console.error('Error in /api/ai/generate-report:', error);
      res.status(500).json({ success: false, error: error.message || 'حدث خطأ أثناء إنشاء التقرير.' });
    }
  });

  // 4. Summarization of Files & Texts
  app.post('/api/ai/summarize', async (req, res) => {
    try {
      const { text, mode = 'شامل', targetLength = 'متوسط' } = req.body;
      if (!text) {
        return res.status(400).json({ success: false, error: 'النص المطلوب تلخيصه غير موجود' });
      }

      const ai = getGeminiClient();

      const prompt = `أنت محلل وثائق تنفيذي خبير. المطلوب تلخيص المستند/النص التالي تلخيصاً ذكياً عميقاً يبرز جوهر القرارات والالتزامات والأرقام.
نمط التلخيص: ${mode}
حجم التلخيص المطلوب: ${targetLength}

المستند:
---
${text}
---

أرجع النتيجة بصيغة JSON بالمخطط التالي:
{
  "oneLineSummary": "خلاصة المستند في جملة واحدة مكثفة ومباشرة",
  "executiveBrief": "ملخص تنفيذي مركز موجه للإدارة العليا وصناع القرار",
  "bulletSummary": ["نقطة رئيسية 1", "نقطة رئيسية 2", "نقطة رئيسية 3", "نقطة رئيسية 4"],
  "keyDecisions": ["قرار أو إجراء متخذ 1", "قرار 2"],
  "actionItems": [
    {
      "task": "المهمة المطلوبة",
      "assignee": "المسؤول المقترح إن وجد أو الجهة المعنية",
      "deadline": "الموعد أو الأولوية إن ذكرت"
    }
  ],
  "extractedEntities": {
    "dates": ["تواريخ مهمة مذكورة"],
    "numbersAndFinances": ["أرقام ومبالغ وإحصائيات"],
    "organizations": ["الجهات والأسماء المذكورة"]
  },
  "sentimentAndTone": "تقييم نبرة المستند (إيجابي، تحذيري، إجرائي، ملزم)",
  "fullMarkdown": "تنسيق Markdown للملخص مع العناوين والجداول إن وجدت"
}`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.7-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          temperature: 0.2,
        },
      });

      const parsed = JSON.parse(response.text || '{}');
      res.json({ success: true, data: parsed });
    } catch (error: any) {
      console.error('Error in /api/ai/summarize:', error);
      res.status(500).json({ success: false, error: error.message || 'حدث خطأ أثناء تلخيص المستند.' });
    }
  });

  // 5. OCR & Vision: Convert Images / Scanned Documents to Structured Digital Documents
  app.post('/api/ai/ocr-document', async (req, res) => {
    try {
      const { imageBase64, mimeType = 'image/jpeg', documentCategory = 'معاملة رسمية' } = req.body;
      if (!imageBase64) {
        return res.status(400).json({ success: false, error: 'صورة المستند مطلوبة لمعالجة OCR' });
      }

      // Clean base64 prefix if provided (e.g. data:image/png;base64,...)
      const cleanedBase64 = imageBase64.includes(',') ? imageBase64.split(',')[1] : imageBase64;

      const ai = getGeminiClient();

      const prompt = `أنت نظام ذكاء اصطناعي فائق الدقة متخصص في استخراج النصوص العربية والانجليزية (OCR) والتعرف البصري على الوثائق والمستندات الورقية، المعاملات، الفواتير، بطاقات العمل، العقود، والأختام والتواقيع.
تصنيف المستند المتوقع: ${documentCategory}

المطلوب:
1. استخراج كامل النص بدقة 100% مع الحفاظ على التشكيل وعلامات الترقيم والجداول.
2. تصنيف الوثيقة واستخراج البيانات الوصفية (Metadata) مثل: التاريخ، رقم القيد/المعاملة، الجهة الصادرة، الجهة الواردة، الموضوع، نوع الوثيقة.
3. تفريغ الجداول (إن وجدت) إلى مصفوفة بيانات قابلة للتحويل إلى Excel.
4. كشف التواقيع والأختام والملاحظات الهامشية المكتوبة بخط اليد.

قم بالرد حصراً بصيغة JSON بالمخطط التالي:
{
  "documentType": "خطاب رسمي | فاتورة | عقد | تعميم | بطاقة هوية | جدول إحصائي | محضر اجتماع",
  "documentTitle": "عنوان أو موضوع الوثيقة المستخرجة",
  "extractedFullText": "النص الكامل المستخرج بالكامل مع المحاذاة والتنسيق",
  "confidenceScore": 96,
  "metadata": {
    "referenceNumber": "رقم المعاملة أو الفاتورة",
    "date": "التاريخ المدون على الوثيقة",
    "issuer": "الجهة المصدرة",
    "recipient": "الجهة المرسل إليها",
    "classification": "سري / عاجل / عادي"
  },
  "handwrittenNotes": ["ملاحظة خط يد 1", "تأشيرة هامشية"],
  "hasSignature": true,
  "hasStamp": true,
  "tableData": [
    {
      "tableName": "اسم الجدول إن وجد",
      "headers": ["العمود 1", "العمود 2", "العمود 3"],
      "rows": [
        ["قيمة 1", "قيمة 2", "قيمة 3"]
      ]
    }
  ],
  "keyExtractedFields": [
    { "label": "اسم الحقل", "value": "القيمة المستخرجة" }
  ],
  "suggestedTags": ["وسم 1", "وسم 2", "وسم 3"],
  "summary": "ملخص سريع لمحتوى المستند المستخرج من الصورة"
}`;

      const imagePart = {
        inlineData: {
          mimeType,
          data: cleanedBase64,
        },
      };

      const textPart = {
        text: prompt,
      };

      const response = await ai.models.generateContent({
        model: 'gemini-3.7-flash',
        contents: { parts: [imagePart, textPart] },
        config: {
          responseMimeType: 'application/json',
          temperature: 0.1,
        },
      });

      const parsed = JSON.parse(response.text || '{}');
      res.json({ success: true, data: parsed });
    } catch (error: any) {
      console.error('Error in /api/ai/ocr-document:', error);
      res.status(500).json({ success: false, error: error.message || 'حدث خطأ أثناء التعرف الضوئي على الصورة.' });
    }
  });

  // 6. Smart Document Q&A / Chat Assistant
  app.post('/api/ai/document-chat', async (req, res) => {
    try {
      const { documentContext, question, history = [] } = req.body;
      if (!question) {
        return res.status(400).json({ success: false, error: 'السؤال مطلوب' });
      }

      const ai = getGeminiClient();

      const systemPrompt = `أنت المساعد المكتبي الذكي (AI Office Assistant). تجيب على أسئلة الموظفين والمسؤولين استناداً إلى نصوص المستندات والأرشيف المرفقة بدقة وأمانة وبأسلوب عربي راقٍ وموثوق.
إذا كانت الإجابة موجودة في المستند فاذكرها بوضوح مع الاستشهاد، وإذا كانت غير متوفرة فبيّن ذلك بلباقة.`;

      let contentsPayload: any = [];
      if (documentContext) {
        contentsPayload.push({
          role: 'user',
          parts: [{ text: `سياق المستند المعتمد:\n"""\n${documentContext}\n"""\nسأبدأ بسؤالك عنه.` }],
        });
        contentsPayload.push({
          role: 'model',
          parts: [{ text: 'أهلاً بك. أنا جاهز للإجابة على كافة استفساراتك وتحليل بيانات المستند بدقة.' }],
        });
      }

      // Append past history if any
      for (const h of history) {
        contentsPayload.push({
          role: h.role === 'user' ? 'user' : 'model',
          parts: [{ text: h.text }],
        });
      }

      contentsPayload.push({
        role: 'user',
        parts: [{ text: question }],
      });

      const response = await ai.models.generateContent({
        model: 'gemini-3.7-flash',
        contents: contentsPayload,
        config: {
          systemInstruction: systemPrompt,
          temperature: 0.3,
        },
      });

      res.json({ success: true, reply: response.text || '' });
    } catch (error: any) {
      console.error('Error in /api/ai/document-chat:', error);
      res.status(500).json({ success: false, error: error.message || 'حدث خطأ أثناء محادثة المستند.' });
    }
  });

  // 7. Auto Data Extraction to Table / Spreadsheet Generator
  app.post('/api/ai/generate-table-data', async (req, res) => {
    try {
      const { promptText, numRows = 5 } = req.body;
      const ai = getGeminiClient();

      const prompt = `قم بإنشاء وتجهيز بيانات جدول إكسل احترافي بناءً على الطلب التالي:
"${promptText || 'جدول ميزانية مشاريع الربع الأول للمؤسسة'}"
عدد الصفوف المقترحة: ${numRows}

أرجع الرد بتنسيق JSON حصراً:
{
  "sheetName": "اسم ورقة العمل",
  "title": "عنوان الجدول",
  "headers": ["العمود 1", "العمود 2", "العمود 3", "العمود 4", "العمود 5"],
  "rows": [
    ["قيمة 1", "قيمة 2", "قيمة 3", "قيمة 4", "قيمة 5"]
  ],
  "columnTypes": ["string", "number", "currency", "date", "percentage"],
  "summaryNotes": "ملاحظات وتفسيرات إحصائية على البيانات"
}`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.7-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          temperature: 0.2,
        },
      });

      const parsed = JSON.parse(response.text || '{}');
      res.json({ success: true, data: parsed });
    } catch (error: any) {
      console.error('Error in /api/ai/generate-table-data:', error);
      res.status(500).json({ success: false, error: error.message || 'حدث خطأ أثناء توليد بيانات الجدول.' });
    }
  });

  // Vite middleware for development vs static build in production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AI Office server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
});
