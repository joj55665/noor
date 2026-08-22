import React from 'react';
import {
  FileEdit,
  CheckCheck,
  BarChart3,
  FileSearch,
  ScanLine,
  TableProperties,
  FolderArchive,
  Sparkles,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { ModuleType } from '../types';

interface SidebarProps {
  currentModule: ModuleType;
  onSelectModule: (module: ModuleType) => void;
  archiveCount: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentModule,
  onSelectModule,
  archiveCount,
}) => {
  const menuItems = [
    {
      id: 'letter-writer' as ModuleType,
      label: 'كتابة الكتب والمراسلات',
      sublabel: 'خطابات، تعاميم، قرارات رسمية',
      icon: FileEdit,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
      activeBg: 'bg-blue-600 text-white',
    },
    {
      id: 'proofreader' as ModuleType,
      label: 'تصحيح الصياغة والتدقيق',
      sublabel: 'ضبط الأسلوب، النحو، والنبرة',
      icon: CheckCheck,
      color: 'text-emerald-600',
      bgColor: 'bg-emerald-50',
      activeBg: 'bg-emerald-600 text-white',
    },
    {
      id: 'report-generator' as ModuleType,
      label: 'إنشاء التقارير المؤسسية',
      sublabel: 'تقارير أداء، مالية، واستراتيجية',
      icon: BarChart3,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
      activeBg: 'bg-purple-600 text-white',
    },
    {
      id: 'summarizer' as ModuleType,
      label: 'تلخيص الملفات والمستندات',
      sublabel: 'ملخص تنفيذي، قرارات، وتكليفات',
      icon: FileSearch,
      color: 'text-amber-600',
      bgColor: 'bg-amber-50',
      activeBg: 'bg-amber-600 text-white',
    },
    {
      id: 'ocr-scanner' as ModuleType,
      label: 'الماسح الضوئي (OCR)',
      sublabel: 'تحويل الصور والمستندات لنصوص',
      icon: ScanLine,
      color: 'text-rose-600',
      bgColor: 'bg-rose-50',
      activeBg: 'bg-rose-600 text-white',
      badge: 'ذكاء بصري',
    },
    {
      id: 'spreadsheet-studio' as ModuleType,
      label: 'استوديو جداول Excel',
      sublabel: 'توليد وتصدير ملفات .xlsx',
      icon: TableProperties,
      color: 'text-teal-600',
      bgColor: 'bg-teal-50',
      activeBg: 'bg-teal-600 text-white',
    },
    {
      id: 'archive' as ModuleType,
      label: 'أرشفة المستندات والبحث',
      sublabel: 'فهرسة ذكية وإجابات تحليلية',
      icon: FolderArchive,
      color: 'text-indigo-600',
      bgColor: 'bg-indigo-50',
      activeBg: 'bg-indigo-600 text-white',
      count: archiveCount,
    },
  ];

  return (
    <aside className="w-full lg:w-72 shrink-0 bg-white border-l border-slate-200 p-4 flex flex-col justify-between">
      <div className="space-y-1.5">
        <div className="px-3 py-2 text-xs font-bold text-slate-400 uppercase tracking-wider">
          الوحدات والخدمات الذكية
        </div>

        <nav className="space-y-1.5" aria-label="شريط التنقل الرئيسي">
          {menuItems.map((item) => {
            const isActive = currentModule === item.id;
            const Icon = item.icon;

            return (
              <button
                key={item.id}
                id={`sidebar-nav-${item.id}`}
                onClick={() => onSelectModule(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-right transition-all group ${
                  isActive
                    ? `${item.activeBg} shadow-sm font-bold`
                    : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900 font-medium'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-9 h-9 rounded-lg flex items-center justify-center transition-colors ${
                      isActive
                        ? 'bg-white/20 text-white'
                        : `${item.bgColor} ${item.color} group-hover:scale-105`
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-sm leading-snug">{item.label}</div>
                    <div
                      className={`text-xs ${
                        isActive ? 'text-white/80' : 'text-slate-400'
                      }`}
                    >
                      {item.sublabel}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  {item.badge && (
                    <span
                      className={`text-[10px] px-1.5 py-0.5 rounded font-bold ${
                        isActive
                          ? 'bg-white/25 text-white'
                          : 'bg-rose-100 text-rose-700'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                  {item.count !== undefined && (
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full font-bold ${
                        isActive
                          ? 'bg-white/25 text-white'
                          : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {item.count}
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Security & System Badge */}
      <div className="mt-8 pt-4 border-t border-slate-200 space-y-3">
        <div className="bg-linear-to-br from-slate-950 via-slate-900 to-amber-950/40 text-white p-3.5 rounded-xl text-xs space-y-2 shadow-xs border border-amber-900/30">
          <div className="flex items-center gap-2 font-bold text-amber-300">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>حوكمة وثائق وزارة النفط</span>
          </div>
          <p className="text-slate-300 text-[11px] leading-relaxed">
            المنصة مهيأة للتوافق مع المعايير السيادية لحوكمة المراسلات وعقود الطاقة والبيانات البترولية.
          </p>
          <div className="flex items-center justify-between pt-1 text-[10px] text-slate-400 border-t border-white/10">
            <span className="flex items-center gap-1 text-amber-300/90 font-medium">
              <Zap className="w-3 h-3 text-amber-400" /> محرك الذكاء البترولي
            </span>
            <span className="text-emerald-400 font-semibold">متصل 🟢</span>
          </div>
        </div>
      </div>
    </aside>
  );
};
