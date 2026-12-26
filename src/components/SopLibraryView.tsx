import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Copy,
  Download,
  Printer,
  RotateCcw,
  Search,
} from 'lucide-react';
import {
  CLASSIFICATION_LABELS,
  DOMAIN_LABELS,
  REVIEW_STATUS_LABELS,
  SOP_ITEMS,
} from '../data/sopData';
import {
  PersistedLibraryState,
  ReviewStatus,
  SopDomain,
  SopItem,
  SourceClassification,
} from '../types/sop';

interface SopLibraryViewProps {
  state: PersistedLibraryState;
  selectedSopCode: string | null;
  onSelectSop: (code: string | null) => void;
  onToggleChecklist: (itemId: string) => void;
  onResetSopChecklist: (sop: SopItem) => void;
  onChangeReviewStatus: (code: string, status: ReviewStatus) => void;
  onChangeNote: (code: string, note: string) => void;
  onExportSingle: (sop: SopItem) => void;
  onCopySingle: (sop: SopItem) => void;
}

type ReaderTab = 'framework' | 'procedure' | 'checklist' | 'risks-kpi' | 'notes';

export function SopLibraryView({
  state,
  selectedSopCode,
  onSelectSop,
  onToggleChecklist,
  onResetSopChecklist,
  onChangeReviewStatus,
  onChangeNote,
  onExportSingle,
  onCopySingle,
}: SopLibraryViewProps) {
  const [search, setSearch] = useState('');
  const [domainFilter, setDomainFilter] = useState<SopDomain | 'all'>('all');
  const [classFilter, setClassFilter] = useState<SourceClassification | 'all'>('all');
  const [onlyDeepDive, setOnlyDeepDive] = useState(false);
  const [readerTab, setReaderTab] = useState<ReaderTab>('procedure');

  const selectedSop = useMemo(
    () => SOP_ITEMS.find((item) => item.code === selectedSopCode) || null,
    [selectedSopCode],
  );

  const filteredSops = useMemo(() => {
    const q = search.trim().toLowerCase();
    return SOP_ITEMS.filter((sop) => {
      if (domainFilter !== 'all' && sop.domain !== domainFilter) return false;
      if (classFilter !== 'all' && sop.classification !== classFilter) return false;
      if (onlyDeepDive && !sop.deepDive) return false;
      if (!q) return true;
      return (
        sop.code.toLowerCase().includes(q) ||
        sop.system.toLowerCase().includes(q) ||
        sop.title.toLowerCase().includes(q) ||
        sop.summary.toLowerCase().includes(q) ||
        sop.formsLogs.some((f) => f.toLowerCase().includes(q))
      );
    });
  }, [search, domainFilter, classFilter, onlyDeepDive]);

  const handleOpen = (code: string) => {
    onSelectSop(code);
    setReaderTab('procedure');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (selectedSop) {
    const clsInfo = CLASSIFICATION_LABELS[selectedSop.classification];
    const currentStatus: ReviewStatus = state.reviewStatuses[selectedSop.code] || 'chua-ra-soat';
    const doneCount = selectedSop.checklist.filter((c) => state.checkedItems[c.id]).length;
    const phases: Array<'Trước ca' | 'Trong ca' | 'Cuối ca'> = ['Trước ca', 'Trong ca', 'Cuối ca'];

    return (
      <div className="max-w-[1360px] mx-auto px-5 sm:px-8 py-8 pb-20 print-container">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-slate-200 no-print">
          <button
            type="button"
            onClick={() => onSelectSop(null)}
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Quay lại danh mục 15 SOP
          </button>

          <div className="flex flex-wrap items-center gap-2.5">
            <label className="sr-only" htmlFor="sop-review-status">
              Trạng thái rà soát
            </label>
            <select
              id="sop-review-status"
              value={currentStatus}
              onChange={(e) => onChangeReviewStatus(selectedSop.code, e.target.value as ReviewStatus)}
              className="px-3 py-2 text-xs font-medium text-slate-800 bg-white border border-slate-300 rounded-md focus:border-blue-900"
            >
              {(Object.keys(REVIEW_STATUS_LABELS) as ReviewStatus[]).map((key) => (
                <option key={key} value={key}>
                  {REVIEW_STATUS_LABELS[key]}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => onCopySingle(selectedSop)}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50 cursor-pointer whitespace-nowrap"
            >
              <Copy className="w-3.5 h-3.5" />
              Sao chép MD
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50 cursor-pointer whitespace-nowrap"
            >
              <Printer className="w-3.5 h-3.5" />
              In / PDF
            </button>
            <button
              type="button"
              onClick={() => onExportSingle(selectedSop)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#0f2547] hover:bg-[#1e3a8a] rounded-md cursor-pointer whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              Tải .md
            </button>
          </div>
        </div>

        {/* Monograph Header */}
        <div className="py-8 border-b border-slate-200 space-y-4">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
            <span className="font-mono font-semibold text-slate-900">{selectedSop.code}</span>
            <span aria-hidden="true">·</span>
            <span>{DOMAIN_LABELS[selectedSop.domain]}</span>
            <span aria-hidden="true">·</span>
            <span className={`font-semibold ${clsInfo.textClass}`}>{clsInfo.label}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono">{selectedSop.version}</span>
            {selectedSop.deepDive && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-blue-900 font-medium">Trọng tâm nghiên cứu sâu</span>
              </>
            )}
          </div>

          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 max-w-4xl leading-tight">
            {selectedSop.title}
          </h1>

          <p className="font-serif text-base text-slate-600 leading-relaxed max-w-3xl">
            {selectedSop.summary}
          </p>

          <p className="text-xs text-slate-500">
            Lưu ý hiệu lực: <span className="text-slate-700 font-medium">{selectedSop.effectiveNote}</span>
          </p>
        </div>

        {/* Reader Tabs */}
        <div className="flex overflow-x-auto border-b border-slate-200 gap-6 no-print">
          {(
            [
              { id: 'procedure', label: 'Quy trình & Thao tác' },
              { id: 'framework', label: 'Khung 14 mục' },
              { id: 'checklist', label: `Checklist (${doneCount}/${selectedSop.checklist.length})` },
              { id: 'risks-kpi', label: 'Rủi ro & KPI' },
              { id: 'notes', label: 'Ghi chú nghiên cứu' },
            ] as const
          ).map((tab) => {
            const active = readerTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setReaderTab(tab.id)}
                className={`relative py-3.5 text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  active ? 'text-blue-900' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
                <span
                  aria-hidden="true"
                  className={`absolute left-0 right-0 bottom-0 h-[2px] bg-blue-900 ${
                    active ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              </button>
            );
          })}
        </div>

        <div className="mt-8 grid lg:grid-cols-12 gap-10">
          {/* Main Reading Pane */}
          <div className="lg:col-span-8 space-y-8">
            {readerTab === 'procedure' && (
              <>
                <section className="space-y-4">
                  <h2 className="text-lg font-semibold text-slate-900">Luồng nghiệp vụ tổng quát</h2>
                  <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-3">
                    {selectedSop.flowStages.map((stage, i) => (
                      <div key={stage} className="border border-slate-200 bg-white rounded-md p-3.5">
                        <div className="font-mono tabular-nums text-[11px] text-slate-400">
                          Bước {i + 1}
                        </div>
                        <div className="mt-1 text-sm font-medium text-slate-900 leading-snug">
                          {stage}
                        </div>
                      </div>
                    ))}
                  </div>
                </section>

                <section className="space-y-4">
                  <h2 className="text-lg font-semibold text-slate-900">Bảng thao tác kiểm soát chuẩn</h2>
                  <div className="overflow-x-auto border border-slate-200 rounded-lg bg-white">
                    <table className="w-full text-left border-collapse min-w-[680px]">
                      <thead>
                        <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                          <th className="py-3 px-4 w-14">Bước</th>
                          <th className="py-3 px-4 w-36">Trách nhiệm</th>
                          <th className="py-3 px-4">Thao tác</th>
                          <th className="py-3 px-4">Tiêu chí kiểm soát</th>
                          <th className="py-3 px-4 w-40">Bằng chứng</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-sm">
                        {selectedSop.procedureSteps.map((row) => (
                          <tr key={row.step} className="hover:bg-slate-50/70">
                            <td className="py-3.5 px-4 font-mono tabular-nums text-slate-500 align-top">
                              {String(row.step).padStart(2, '0')}
                            </td>
                            <td className="py-3.5 px-4 font-medium text-slate-900 align-top">
                              {row.owner}
                            </td>
                            <td className="py-3.5 px-4 text-slate-700 leading-relaxed align-top">
                              {row.action}
                            </td>
                            <td className="py-3.5 px-4 text-slate-700 leading-relaxed align-top">
                              {row.controlCriteria}
                            </td>
                            <td className="py-3.5 px-4 text-xs text-slate-600 align-top">
                              {row.evidence}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>

                <section className="space-y-3">
                  <h2 className="text-lg font-semibold text-slate-900">Ngoại lệ và tình huống bất thường</h2>
                  <div className="divide-y divide-slate-200 border border-slate-200 rounded-lg bg-white">
                    {selectedSop.exceptions.map((ex) => (
                      <div key={ex.scenario} className="p-4 sm:p-5 space-y-1.5">
                        <div className="text-sm font-semibold text-slate-900">{ex.scenario}</div>
                        <p className="text-sm text-slate-600 leading-relaxed">{ex.response}</p>
                      </div>
                    ))}
                  </div>
                </section>
              </>
            )}

            {readerTab === 'framework' && (
              <div className="space-y-7 bg-white border border-slate-200 rounded-lg p-6 sm:p-8">
                <section className="space-y-2 border-b border-slate-100 pb-5">
                  <h2 className="text-base font-semibold text-slate-900">01. Mục đích kiểm soát</h2>
                  <p className="font-serif text-[15px] text-slate-700 leading-relaxed">{selectedSop.purpose}</p>
                </section>

                <section className="space-y-2 border-b border-slate-100 pb-5">
                  <h2 className="text-base font-semibold text-slate-900">02. Phạm vi áp dụng</h2>
                  <p className="text-sm text-slate-700 leading-relaxed">{selectedSop.scope}</p>
                </section>

                <section className="space-y-2.5 border-b border-slate-100 pb-5">
                  <h2 className="text-base font-semibold text-slate-900">03. Tài liệu viện dẫn</h2>
                  <ul className="space-y-1.5 text-sm text-slate-700 list-disc pl-5">
                    {selectedSop.references.map((ref) => (
                      <li key={ref}>{ref}</li>
                    ))}
                  </ul>
                </section>

                <section className="space-y-3 border-b border-slate-100 pb-5">
                  <h2 className="text-base font-semibold text-slate-900">04. Thuật ngữ và viết tắt</h2>
                  <dl className="divide-y divide-slate-100 text-sm">
                    {selectedSop.acronyms.map((ac) => (
                      <div key={ac.term} className="py-2 flex flex-col sm:flex-row sm:gap-4">
                        <dt className="font-mono font-semibold text-slate-900 w-28 shrink-0">{ac.term}</dt>
                        <dd className="text-slate-600">{ac.meaning}</dd>
                      </div>
                    ))}
                  </dl>
                </section>

                <section className="space-y-3 border-b border-slate-100 pb-5">
                  <h2 className="text-base font-semibold text-slate-900">05. Phân định trách nhiệm</h2>
                  <dl className="divide-y divide-slate-100 text-sm">
                    {selectedSop.responsibilities.map((item) => (
                      <div key={item.role} className="py-2.5 space-y-0.5">
                        <dt className="font-semibold text-slate-900">{item.role}</dt>
                        <dd className="text-slate-600 leading-relaxed">{item.duty}</dd>
                      </div>
                    ))}
                  </dl>
                </section>

                <section className="space-y-2.5 border-b border-slate-100 pb-5">
                  <h2 className="text-base font-semibold text-slate-900">06. Điều kiện trước khi vận hành</h2>
                  <ul className="space-y-1.5 text-sm text-slate-700 list-disc pl-5">
                    {selectedSop.prerequisites.map((pre) => (
                      <li key={pre}>{pre}</li>
                    ))}
                  </ul>
                </section>

                <section className="space-y-2.5 border-b border-slate-100 pb-5">
                  <h2 className="text-base font-semibold text-slate-900">07. An toàn và an ninh</h2>
                  <ul className="space-y-1.5 text-sm text-slate-700 list-disc pl-5">
                    {selectedSop.safetySecurity.map((safe) => (
                      <li key={safe}>{safe}</li>
                    ))}
                  </ul>
                </section>

                <section className="space-y-2.5 border-b border-slate-100 pb-5">
                  <h2 className="text-base font-semibold text-slate-900">08. Đào tạo và đánh giá năng lực</h2>
                  <p className="text-sm text-slate-700 leading-relaxed">{selectedSop.trainingNote}</p>
                </section>

                <section className="space-y-2">
                  <h2 className="text-base font-semibold text-slate-900">09. Lịch sử sửa đổi</h2>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="border-b border-slate-200 text-slate-500">
                          <th className="py-2 pr-4">Phiên bản</th>
                          <th className="py-2 pr-4">Ngày</th>
                          <th className="py-2 pr-4">Nội dung</th>
                          <th className="py-2">Đơn vị lập</th>
                        </tr>
                      </thead>
                      <tbody>
                        {selectedSop.revisionHistory.map((rev) => (
                          <tr key={rev.version} className="border-b border-slate-100">
                            <td className="py-2.5 pr-4 font-mono text-slate-900">{rev.version}</td>
                            <td className="py-2.5 pr-4 font-mono tabular-nums text-slate-600">{rev.date}</td>
                            <td className="py-2.5 pr-4 text-slate-700">{rev.note}</td>
                            <td className="py-2.5 text-slate-600">{rev.author}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
              </div>
            )}

            {readerTab === 'checklist' && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h2 className="text-lg font-semibold text-slate-900">
                      Checklist ca trực tham chiếu
                    </h2>
                    <p className="text-xs text-slate-500 mt-1">
                      Đã hoàn thành <span className="font-mono tabular-nums font-semibold text-slate-900">{doneCount}/{selectedSop.checklist.length}</span> mục · Tự động lưu trên trình duyệt.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onResetSopChecklist(selectedSop)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Đặt lại
                  </button>
                </div>

                {phases.map((phase) => {
                  const items = selectedSop.checklist.filter((c) => c.phase === phase);
                  if (items.length === 0) return null;
                  return (
                    <div key={phase} className="bg-white border border-slate-200 rounded-lg overflow-hidden">
                      <div className="px-5 py-3 bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-700">
                        {phase}
                      </div>
                      <div className="divide-y divide-slate-100">
                        {items.map((item) => {
                          const checked = Boolean(state.checkedItems[item.id]);
                          return (
                            <label
                              key={item.id}
                              className="flex items-start gap-3.5 px-5 py-4 hover:bg-slate-50/70 cursor-pointer select-none"
                            >
                              <button
                                type="button"
                                role="checkbox"
                                aria-checked={checked}
                                onClick={() => onToggleChecklist(item.id)}
                                className={`mt-0.5 w-5 h-5 rounded border flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                                  checked
                                    ? 'bg-blue-900 border-blue-900 text-white'
                                    : 'bg-white border-slate-300 hover:border-blue-800'
                                }`}
                              >
                                {checked && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                              </button>
                              <span
                                onClick={() => onToggleChecklist(item.id)}
                                className={`text-sm leading-relaxed ${
                                  checked ? 'text-slate-400 line-through' : 'text-slate-800'
                                }`}
                              >
                                {item.label}
                              </span>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {readerTab === 'risks-kpi' && (
              <div className="space-y-8">
                <section className="space-y-3">
                  <h2 className="text-lg font-semibold text-slate-900">KPI / SLA vận hành tham chiếu</h2>
                  <div className="overflow-x-auto border border-slate-200 rounded-lg bg-white">
                    <table className="w-full text-left border-collapse min-w-[560px]">
                      <thead>
                        <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                          <th className="py-3 px-4">Chỉ số</th>
                          <th className="py-3 px-4 text-right">Mục tiêu</th>
                          <th className="py-3 px-4">Đơn vị</th>
                          <th className="py-3 px-4">Tần suất</th>
                          <th className="py-3 px-4">Phân loại</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-sm">
                        {selectedSop.kpis.map((kpi) => (
                          <tr key={kpi.metric}>
                            <td className="py-3.5 px-4 font-medium text-slate-900">{kpi.metric}</td>
                            <td className="py-3.5 px-4 text-right font-mono tabular-nums font-semibold text-slate-900">
                              {kpi.target}
                            </td>
                            <td className="py-3.5 px-4 text-slate-600">{kpi.unit}</td>
                            <td className="py-3.5 px-4 text-slate-600">{kpi.frequency}</td>
                            <td className={`py-3.5 px-4 text-xs font-medium ${CLASSIFICATION_LABELS[kpi.classification].textClass}`}>
                              {CLASSIFICATION_LABELS[kpi.classification].short}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>

                <section className="space-y-3">
                  <h2 className="text-lg font-semibold text-slate-900">Danh mục rủi ro trọng yếu</h2>
                  <div className="overflow-x-auto border border-slate-200 rounded-lg bg-white">
                    <table className="w-full text-left border-collapse min-w-[600px]">
                      <thead>
                        <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                          <th className="py-3 px-4 w-24">Mã</th>
                          <th className="py-3 px-4">Rủi ro</th>
                          <th className="py-3 px-4 w-28">Mức độ</th>
                          <th className="py-3 px-4">Biện pháp kiểm soát</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-sm">
                        {selectedSop.risks.map((risk) => (
                          <tr key={risk.id}>
                            <td className="py-3.5 px-4 font-mono text-xs text-slate-500 align-top">{risk.id}</td>
                            <td className="py-3.5 px-4 align-top">
                              <div className="font-medium text-slate-900">{risk.risk}</div>
                              <div className="text-xs text-slate-500 mt-1">Tác động: {risk.impact}</div>
                            </td>
                            <td className="py-3.5 px-4 align-top">
                              <span
                                className={`text-xs font-semibold ${
                                  risk.severity === 'Nghiêm trọng'
                                    ? 'text-rose-800'
                                    : risk.severity === 'Cao'
                                    ? 'text-amber-800'
                                    : 'text-slate-600'
                                }`}
                              >
                                {risk.severity}
                              </span>
                            </td>
                            <td className="py-3.5 px-4 text-slate-700 leading-relaxed align-top">
                              {risk.mitigation}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
              </div>
            )}

            {readerTab === 'notes' && (
              <div className="space-y-4 bg-white border border-slate-200 rounded-lg p-6">
                <div>
                  <h2 className="text-lg font-semibold text-slate-900">Ghi chú nghiên cứu nội bộ</h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Ghi lại câu hỏi cần hỏi ACV, điểm khác biệt cấu hình thiết bị hoặc nhận xét rà soát. Nội dung được lưu tự động trên thiết bị này và sẽ đi kèm khi xuất Markdown.
                  </p>
                </div>
                <textarea
                  value={state.sopNotes[selectedSop.code] || ''}
                  onChange={(e) => onChangeNote(selectedSop.code, e.target.value)}
                  rows={10}
                  placeholder={`Ví dụ: Cần xác nhận model thiết bị cho ${selectedSop.system}, đối chiếu lại kịch bản ORAT liên quan...`}
                  className="w-full rounded-md border border-slate-300 p-3.5 text-sm text-slate-800 leading-relaxed focus:border-blue-900 focus:outline-none"
                />
              </div>
            )}
          </div>

          {/* Right Margin Metadata Column */}
          <aside className="lg:col-span-4 space-y-6">
            <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-4">
              <h3 className="text-sm font-semibold text-slate-900">Hồ sơ kiểm soát</h3>
              <dl className="divide-y divide-slate-100 text-xs">
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-slate-500">Mã đề xuất</dt>
                  <dd className="font-mono font-semibold text-slate-900">{selectedSop.code}</dd>
                </div>
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-slate-500">Hệ thống</dt>
                  <dd className="font-medium text-slate-800 text-right">{selectedSop.system}</dd>
                </div>
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-slate-500">Trạng thái</dt>
                  <dd className="font-medium text-blue-900">{REVIEW_STATUS_LABELS[currentStatus]}</dd>
                </div>
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-slate-500">Checklist ca</dt>
                  <dd className="font-mono tabular-nums text-slate-900">
                    {doneCount}/{selectedSop.checklist.length}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-3">
              <h3 className="text-sm font-semibold text-slate-900">Biểu mẫu & nhật ký cần có</h3>
              <ul className="space-y-2 text-xs text-slate-700">
                {selectedSop.formsLogs.map((form) => (
                  <li key={form} className="pb-2 border-b border-slate-100 last:border-b-0 last:pb-0">
                    {form}
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-slate-100/80 border border-slate-200 rounded-lg p-5 space-y-2">
              <h3 className="text-sm font-semibold text-slate-900">Cần bổ sung từ ACV / OEM</h3>
              <p className="text-xs text-slate-700 leading-relaxed">{selectedSop.acvGapNote}</p>
            </div>
          </aside>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1360px] mx-auto px-5 sm:px-8 py-10 pb-20 space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div className="space-y-1.5">
          <p className="text-xs text-slate-500">Ma trận SOP đề xuất — V1</p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            15 nhóm SOP vận hành nhà ga & khu bay
          </h1>
          <p className="text-sm text-slate-600 max-w-2xl">
            Danh mục cấu trúc nghiên cứu tham chiếu, không phải mã tài liệu chính thức của ACV. Chọn từng SOP để xem quy trình 14 mục, checklist ca trực, KPI và rủi ro.
          </p>
        </div>
        <div className="text-xs text-slate-500 font-mono tabular-nums whitespace-nowrap">
          Hiển thị {filteredSops.length}/{SOP_ITEMS.length} SOP
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="flex flex-col gap-4 bg-white border border-slate-200 rounded-lg p-4 sm:p-5">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm theo mã SOP, hệ thống, biểu mẫu hoặc từ khóa..."
              className="w-full pl-9 pr-4 py-2 text-sm border border-slate-300 rounded-md focus:border-blue-900 focus:outline-none"
            />
          </div>

          <select
            aria-label="Lọc theo phân loại nguồn"
            value={classFilter}
            onChange={(e) => setClassFilter(e.target.value as SourceClassification | 'all')}
            className="px-3 py-2 text-sm border border-slate-300 rounded-md bg-white text-slate-800 focus:border-blue-900"
          >
            <option value="all">Tất cả phân loại nguồn</option>
            {(Object.keys(CLASSIFICATION_LABELS) as SourceClassification[]).map((key) => (
              <option key={key} value={key}>
                {CLASSIFICATION_LABELS[key].label}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setOnlyDeepDive((prev) => !prev)}
            className={`px-3.5 py-2 text-xs font-semibold rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              onlyDeepDive
                ? 'bg-[#0f2547] text-white border-[#0f2547]'
                : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
            }`}
          >
            Chỉ xem 4 trọng tâm
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setDomainFilter('all')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              domainFilter === 'all'
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            Tất cả lĩnh vực
          </button>
          {(Object.keys(DOMAIN_LABELS) as SopDomain[]).map((domain) => (
            <button
              key={domain}
              type="button"
              onClick={() => setDomainFilter(domain)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                domainFilter === domain
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {DOMAIN_LABELS[domain]}
            </button>
          ))}
        </div>
      </div>

      {/* High-density SOP Catalog Table */}
      {filteredSops.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-lg p-12 text-center space-y-3">
          <p className="text-sm font-medium text-slate-900">Không tìm thấy nhóm SOP phù hợp bộ lọc.</p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setDomainFilter('all');
              setClassFilter('all');
              setOnlyDeepDive(false);
            }}
            className="text-xs font-semibold text-blue-900 hover:underline cursor-pointer"
          >
            Xóa toàn bộ bộ lọc
          </button>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[820px]">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <th className="py-3.5 px-5 w-32">Mã đề xuất</th>
                  <th className="py-3.5 px-4">Hệ thống & phạm vi SOP</th>
                  <th className="py-3.5 px-4 w-44">Phân loại nguồn</th>
                  <th className="py-3.5 px-4 w-44">Biểu mẫu chính</th>
                  <th className="py-3.5 px-4 w-36">Rà soát</th>
                  <th className="py-3.5 px-5 w-24 text-right">Checklist</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredSops.map((sop) => {
                  const cls = CLASSIFICATION_LABELS[sop.classification];
                  const done = sop.checklist.filter((c) => state.checkedItems[c.id]).length;
                  const review = state.reviewStatuses[sop.code] || 'chua-ra-soat';
                  return (
                    <tr
                      key={sop.code}
                      onClick={() => handleOpen(sop.code)}
                      className="hover:bg-slate-50 transition-colors cursor-pointer group"
                    >
                      <td className="py-4 px-5 align-top">
                        <div className="font-mono text-xs font-semibold text-blue-900 group-hover:underline">
                          {sop.code}
                        </div>
                        {sop.deepDive && (
                          <div className="mt-1 text-[11px] text-slate-500">Nghiên cứu sâu</div>
                        )}
                      </td>
                      <td className="py-4 px-4 align-top">
                        <div className="font-semibold text-slate-900 group-hover:text-blue-900 transition-colors">
                          {sop.system}
                        </div>
                        <div className="mt-0.5 text-xs text-slate-600 leading-relaxed max-w-md">
                          {sop.title}
                        </div>
                        <div className="mt-1 text-[11px] text-slate-500">
                          {DOMAIN_LABELS[sop.domain]}
                        </div>
                      </td>
                      <td className="py-4 px-4 align-top">
                        <span className={`text-xs font-semibold ${cls.textClass}`}>{cls.label}</span>
                      </td>
                      <td className="py-4 px-4 align-top text-xs text-slate-600 leading-relaxed">
                        {sop.formsLogs[0]}
                        {sop.formsLogs.length > 1 && (
                          <span className="text-slate-400"> (+{sop.formsLogs.length - 1})</span>
                        )}
                      </td>
                      <td className="py-4 px-4 align-top text-xs text-slate-700">
                        {REVIEW_STATUS_LABELS[review]}
                      </td>
                      <td className="py-4 px-5 align-top text-right font-mono tabular-nums text-xs text-slate-700">
                        {done}/{sop.checklist.length}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
