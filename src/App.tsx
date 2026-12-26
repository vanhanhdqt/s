import { useEffect, useState } from 'react';
import { AcvTrackerView } from './components/AcvTrackerView';
import { Header } from './components/Header';
import { OverviewView } from './components/OverviewView';
import { RaciKpiView } from './components/RaciKpiView';
import { SopLibraryView } from './components/SopLibraryView';
import { SourcesView } from './components/SourcesView';
import { LIBRARY_META } from './data/sopData';
import {
  AcvRequestStatus,
  AppView,
  PersistedLibraryState,
  ReviewStatus,
  SopItem,
} from './types/sop';
import {
  buildFullLibraryMarkdown,
  buildSingleSopMarkdown,
  triggerFileDownload,
} from './utils/exportMarkdown';

const STORAGE_KEY = 'lth_sop_reference_library_v1';

const DEFAULT_STATE: PersistedLibraryState = {
  checkedItems: {},
  reviewStatuses: {},
  sopNotes: {},
  acvStatuses: {},
  customAcvDocs: [],
};

function loadInitialState(): PersistedLibraryState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<PersistedLibraryState>;
    return {
      checkedItems: parsed.checkedItems && typeof parsed.checkedItems === 'object' ? parsed.checkedItems : {},
      reviewStatuses: parsed.reviewStatuses && typeof parsed.reviewStatuses === 'object' ? parsed.reviewStatuses : {},
      sopNotes: parsed.sopNotes && typeof parsed.sopNotes === 'object' ? parsed.sopNotes : {},
      acvStatuses: parsed.acvStatuses && typeof parsed.acvStatuses === 'object' ? parsed.acvStatuses : {},
      customAcvDocs: Array.isArray(parsed.customAcvDocs) ? parsed.customAcvDocs : [],
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export default function App() {
  const [activeView, setActiveView] = useState<AppView>('overview');
  const [selectedSopCode, setSelectedSopCode] = useState<string | null>(null);
  const [libraryState, setLibraryState] = useState<PersistedLibraryState>(loadInitialState);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(libraryState));
    } catch {
      // Ignore storage quota or private browsing write failures
    }
  }, [libraryState]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const showToast = (msg: string) => setToast(msg);

  const handleNavigate = (view: AppView) => {
    setActiveView(view);
    if (view !== 'sops') {
      setSelectedSopCode(null);
    }
  };

  const handleOpenSop = (code: string) => {
    setSelectedSopCode(code);
    setActiveView('sops');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleChecklist = (itemId: string) => {
    setLibraryState((prev) => ({
      ...prev,
      checkedItems: {
        ...prev.checkedItems,
        [itemId]: !prev.checkedItems[itemId],
      },
    }));
  };

  const handleResetSopChecklist = (sop: SopItem) => {
    setLibraryState((prev) => {
      const nextChecked = { ...prev.checkedItems };
      sop.checklist.forEach((c) => {
        delete nextChecked[c.id];
      });
      return { ...prev, checkedItems: nextChecked };
    });
    showToast(`Đã đặt lại checklist ${sop.code}`);
  };

  const handleChangeReviewStatus = (code: string, status: ReviewStatus) => {
    setLibraryState((prev) => ({
      ...prev,
      reviewStatuses: {
        ...prev.reviewStatuses,
        [code]: status,
      },
    }));
  };

  const handleChangeNote = (code: string, note: string) => {
    setLibraryState((prev) => ({
      ...prev,
      sopNotes: {
        ...prev.sopNotes,
        [code]: note,
      },
    }));
  };

  const handleChangeAcvStatus = (id: string, status: AcvRequestStatus) => {
    setLibraryState((prev) => {
      const isCustom = prev.customAcvDocs.some((d) => d.id === id);
      if (isCustom) {
        return {
          ...prev,
          customAcvDocs: prev.customAcvDocs.map((d) => (d.id === id ? { ...d, status } : d)),
        };
      }
      return {
        ...prev,
        acvStatuses: {
          ...prev.acvStatuses,
          [id]: status,
        },
      };
    });
  };

  const handleAddCustomDoc = (doc: { title: string; group: string; relatedSops: string }) => {
    const newDoc = {
      id: `custom-${Date.now()}`,
      title: doc.title,
      group: doc.group,
      relatedSops: doc.relatedSops,
      status: 'chua-gui' as AcvRequestStatus,
    };
    setLibraryState((prev) => ({
      ...prev,
      customAcvDocs: [...prev.customAcvDocs, newDoc],
    }));
    showToast('Đã thêm hồ sơ vào danh mục theo dõi');
  };

  const handleDeleteCustomDoc = (id: string) => {
    setLibraryState((prev) => ({
      ...prev,
      customAcvDocs: prev.customAcvDocs.filter((d) => d.id !== id),
    }));
  };

  const handleExportAll = () => {
    const md = buildFullLibraryMarkdown(libraryState);
    triggerFileDownload(md, 'thu_vien_nghien_cuu_SOP_san_bay_Long_Thanh_V1.md');
    showToast('Đã tải tệp Markdown thư viện V1');
  };

  const handleExportSingle = (sop: SopItem) => {
    const md = buildSingleSopMarkdown(sop, libraryState);
    triggerFileDownload(md, `${sop.code}_tham_chieu_V1.md`);
    showToast(`Đã tải hồ sơ ${sop.code}`);
  };

  const handleCopySingle = async (sop: SopItem) => {
    const md = buildSingleSopMarkdown(sop, libraryState);
    try {
      await navigator.clipboard.writeText(md);
      showToast(`Đã sao chép Markdown ${sop.code}`);
    } catch {
      showToast('Không thể sao chép tự động — hãy dùng nút Tải .md');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f8fafc] text-slate-900">
      <Header
        activeView={activeView}
        onNavigate={handleNavigate}
        onExportAll={handleExportAll}
      />

      <main className="flex-1">
        {activeView === 'overview' && (
          <OverviewView
            state={libraryState}
            onNavigate={handleNavigate}
            onOpenSop={handleOpenSop}
          />
        )}

        {activeView === 'sops' && (
          <SopLibraryView
            state={libraryState}
            selectedSopCode={selectedSopCode}
            onSelectSop={setSelectedSopCode}
            onToggleChecklist={handleToggleChecklist}
            onResetSopChecklist={handleResetSopChecklist}
            onChangeReviewStatus={handleChangeReviewStatus}
            onChangeNote={handleChangeNote}
            onExportSingle={handleExportSingle}
            onCopySingle={handleCopySingle}
          />
        )}

        {activeView === 'sources' && <SourcesView />}

        {activeView === 'matrix' && <RaciKpiView onOpenSop={handleOpenSop} />}

        {activeView === 'acv' && (
          <AcvTrackerView
            state={libraryState}
            onChangeAcvStatus={handleChangeAcvStatus}
            onAddCustomDoc={handleAddCustomDoc}
            onDeleteCustomDoc={handleDeleteCustomDoc}
            onOpenSop={handleOpenSop}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white no-print">
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 py-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-slate-500">
          <div className="space-y-1">
            <div className="font-semibold text-slate-800">
              {LIBRARY_META.title} – {LIBRARY_META.version}
            </div>
            <div>
              Tài liệu nghiên cứu tham chiếu, lập ngày {LIBRARY_META.date}. Không thay thế SOP chính thức được ACV và cơ quan quản lý phê duyệt.
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={() => handleNavigate('sources')}
              className="hover:text-slate-900 cursor-pointer"
            >
              Nguồn chuẩn
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('acv')}
              className="hover:text-slate-900 cursor-pointer"
            >
              Hồ sơ ACV
            </button>
            <button
              type="button"
              onClick={handleExportAll}
              className="font-medium text-blue-900 hover:underline cursor-pointer"
            >
              Xuất toàn bộ .md
            </button>
          </div>
        </div>
      </footer>

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-md bg-slate-900 text-white text-xs font-medium shadow-lg no-print"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
