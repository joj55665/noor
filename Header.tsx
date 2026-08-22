import React, { useState, useEffect } from 'react';
import {
  FileText,
  Search,
  Sparkles,
  Calendar,
  Layers,
  PlusCircle,
  Archive,
  Download,
  Flame,
  Droplets,
} from 'lucide-react';
import { ModuleType, ArchiveItem } from '../types';

interface HeaderProps {
  currentModule: ModuleType;
  onSelectModule: (module: ModuleType) => void;
  archiveCount: number;
  onOpenQuickSearch: () => void;
  onExportArchiveBackup: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentModule,
  onSelectModule,
  archiveCount,
  onOpenQuickSearch,
  onExportArchiveBackup,
}) => {
  const [currentDate, setCurrentDate] = useState({
    gregorian: '',
    time: '',
  });

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentDate({
        gregorian: now.toLocaleDateString('ar-SA', {
          weekday: 'long',
          year: 'numeric',
          month: 'long',
          day: 'numeric',
        }),
        time: now.toLocaleTimeString('ar-SA', {
          hour: '2-digit',
          minute: '2-digit',
        }),
      });
    };

    updateTime();
    const interval = setInterval(updateTime, 60000);
    return () => clearInterval(interval);
  }, []);

  const getModuleTitle = () => {
    switch (currentModule) {
      case 'letter-writer':
        return { name: 'صياغة المراسلات والكتب الرسمية', desc: 'خطابات، تعاميم، قرارات ومذكرات إدارية بنسق بروتوكولي معتمد لوزارة النفط' };
      case 'proofreader':
        return { name: 'التدقيق اللغوي والإداري الذكي', desc: 'إعادة صياغة، تصحيح الأخطاء، وضبط النبرة والمصطلحات البترولية' };
      case 'report-generator':
        return { name: 'مولد التقارير البترولية والتنفيذية', desc: 'تقارير الإنتاج، الصادرات، الكفاءة التشغيلية ومؤشرات الأداء KPI' };
      case 'summarizer':
        return { name: 'محلل وملخص المستندات والعقود النفطية', desc: 'استخلاص القرارات، خطط العمل، والكيانات المالية والزمنية' };
      case 'ocr-scanner':
        return { name: 'الماسح الضوئي الذكي (OCR)', desc: 'تحويل المستندات الورقية والتقارير الفنية إلى نصوص وجداول رقمية قابلة للتعديل' };
      case 'spreadsheet-studio':
        return { name: 'استوديو جداول وبيانات النفط والطاقة', desc: 'توليد وهيكلة وتصدير ميزانيات الحقول والإنتاج بصيغة .xlsx' };
      case 'archive':
        return { name: 'الأرشيف البترولي والبحث الذكي', desc: 'فهرسة وأرشفة وتوليد الإجابات الذكية من واقع وثائق وزارة النفط' };
      default:
        return { name: 'وزارة النفط', desc: 'منظومة المكتب الذكي' };
    }
  };

  const currentInfo = getModuleTitle();

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-18">
          {/* Right Brand & Current Location */}
          <div className="flex items-center space-x-reverse space-x-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-linear-to-tr from-amber-700 via-yellow-600 to-slate-900 flex items-center justify-center text-white shadow-md shadow-amber-600/20 relative overflow-hidden">
                <Flame className="w-5 h-5 text-amber-300 animate-pulse relative z-10" />
                <div className="absolute inset-0 bg-radial from-amber-400/20 to-transparent" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="font-extrabold text-lg text-slate-900 font-cairo tracking-tight">
                    وزارة النفط
                  </h1>
                  <span className="bg-amber-100 border border-amber-300 text-amber-900 text-xs px-2.5 py-0.5 rounded-full font-bold flex items-center gap-1">
                    <Droplets className="w-3 h-3 text-amber-700" />
                    المكتب الذكي
                  </span>
                </div>
                <p className="text-xs text-slate-500 line-clamp-1">
                  المنظومة المؤسسية الموحدة للمراسلات والتقارير والتحول الرقمي
                </p>
              </div>
            </div>

            <div className="hidden lg:block h-6 w-px bg-slate-200 mx-2" />

            <div className="hidden md:block">
              <h2 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                {currentInfo.name}
              </h2>
              <p className="text-xs text-slate-500 truncate max-w-md">
                {currentInfo.desc}
              </p>
            </div>
          </div>

          {/* Left Actions & Search */}
          <div className="flex items-center gap-2.5">
            {/* Quick Search Button */}
            <button
              id="header-quick-search-btn"
              onClick={onOpenQuickSearch}
              className="flex items-center gap-2 px-3.5 py-1.5 text-xs text-slate-600 bg-slate-100 hover:bg-slate-200/80 rounded-lg border border-slate-200/80 transition-colors"
              title="بحث سريع في المستندات والأرشيف (Ctrl+K)"
            >
              <Search className="w-4 h-4 text-slate-500" />
              <span className="hidden sm:inline font-medium">بحث في الأرشيف...</span>
              <kbd className="hidden sm:inline bg-white px-1.5 py-0.5 text-[10px] text-slate-500 rounded border border-slate-200">
                ⌘K
              </kbd>
            </button>

            {/* Date Badge */}
            <div className="hidden xl:flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-600">
              <Calendar className="w-3.5 h-3.5 text-blue-600" />
              <span>{currentDate.gregorian || 'اليوم'}</span>
            </div>

            {/* Archive Quick Link */}
            <button
              id="header-archive-nav-btn"
              onClick={() => onSelectModule('archive')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                currentModule === 'archive'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <Archive className="w-4 h-4" />
              <span>الأرشيف</span>
              <span
                className={`text-[11px] px-1.5 py-0.2 rounded-full font-bold ${
                  currentModule === 'archive'
                    ? 'bg-blue-800 text-white'
                    : 'bg-slate-300 text-slate-800'
                }`}
              >
                {archiveCount}
              </span>
            </button>

            {/* Backup Export */}
            <button
              id="header-backup-btn"
              onClick={onExportArchiveBackup}
              className="hidden sm:flex items-center gap-1 px-2.5 py-1.5 text-xs text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors border border-transparent hover:border-slate-200"
              title="تصدير نسخة احتياطية من كافة المستندات (JSON)"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="text-[11px]">نسخ احتياطي</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
