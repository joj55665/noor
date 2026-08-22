export type ModuleType =
  | 'letter-writer'
  | 'proofreader'
  | 'report-generator'
  | 'summarizer'
  | 'ocr-scanner'
  | 'spreadsheet-studio'
  | 'archive';

export type NavTab = ModuleType;

export interface OfficialLetterData {
  id?: string;
  title: string;
  letterType: string;
  issuer: string;
  issuerHeader?: string;
  recipient: string;
  recipientSalutation?: string;
  subject: string;
  referenceNumber: string;
  dateHijriAndGregorian: string;
  openingSentence?: string;
  bodyParagraphs: string[];
  closingSentence?: string;
  signOff?: string;
  attachmentsList: string[];
  copiesToList: string[];
  fullMarkdown: string;
  summary?: string;
  createdAt: string;
  theme?: 'gov-gold' | 'royal-blue' | 'classic-emerald' | 'modern-slate';
}

export interface ProofreadCorrection {
  original: string;
  corrected: string;
  reason: string;
  category: 'نحوي' | 'إملائي' | 'أسلوبي' | 'بروتوكولي';
}

export interface ProofreadAlternative {
  style: string;
  text: string;
}

export interface ProofreadResult {
  improvedText: string;
  alternativeOptions: ProofreadAlternative[];
  corrections: ProofreadCorrection[];
  qualityScore: number;
  editorialNotes: string;
}

export interface ReportMetric {
  metric: string;
  target: string;
  achieved: string;
  variance: string;
  status: 'مكتمل' | 'قيد الإنجاز' | 'متأخر';
}

export interface ReportSection {
  title: string;
  content: string;
  bulletPoints?: string[];
}

export interface ReportRecommendation {
  priority: 'عالية' | 'متوسطة' | 'منخفضة';
  recommendation: string;
  expectedImpact: string;
  owner: string;
}

export interface ReportData {
  id?: string;
  reportTitle: string;
  metadata: {
    preparedBy: string;
    period: string;
    date: string;
    classification: string;
  };
  executiveSummary: string;
  keyFindings: string[];
  metricsTable: ReportMetric[];
  detailedSections: ReportSection[];
  challengesAndMitigations: {
    challenge: string;
    mitigation: string;
  }[];
  recommendations: ReportRecommendation[];
  nextSteps: string[];
  fullMarkdown: string;
  createdAt: string;
}

export interface SummarizeResult {
  oneLineSummary: string;
  executiveBrief: string;
  bulletSummary: string[];
  keyDecisions: string[];
  actionItems: {
    task: string;
    assignee: string;
    deadline: string;
  }[];
  extractedEntities: {
    dates: string[];
    numbersAndFinances: string[];
    organizations: string[];
  };
  sentimentAndTone: string;
  fullMarkdown: string;
}

export interface OcrTableData {
  tableName: string;
  headers: string[];
  rows: string[][];
}

export interface OcrResult {
  documentType: string;
  documentTitle: string;
  extractedFullText: string;
  confidenceScore: number;
  metadata: {
    referenceNumber: string;
    date: string;
    issuer: string;
    recipient: string;
    classification: string;
  };
  handwrittenNotes: string[];
  hasSignature: boolean;
  hasStamp: boolean;
  tableData: OcrTableData[];
  keyExtractedFields: { label: string; value: string }[];
  suggestedTags: string[];
  summary: string;
  imagePreview?: string;
}

export interface SpreadsheetData {
  sheetName: string;
  title: string;
  headers: string[];
  rows: string[][];
  columnTypes: string[];
  summaryNotes: string;
}

export interface ArchiveItem {
  id: string;
  title: string;
  type: 'letter' | 'report' | 'summary' | 'ocr' | 'spreadsheet';
  category: string;
  referenceNumber?: string;
  date: string;
  summary: string;
  content: string;
  tags: string[];
  structuredData?: any;
  hasAttachments?: boolean;
  hasStampOrSignature?: boolean;
  fileSize?: string;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: string;
}
