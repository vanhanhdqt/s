import { useState } from 'react';
import { Download, Lock, Plus, Trash2 } from 'lucide-react';
import {
  ACV_DOCUMENT_REQUESTS,
  ACV_STATUS_LABELS,
  CLASSIFICATION_LABELS,
} from '../data/sopData';
import { AcvRequestStatus, PersistedLibraryState } from '../types/sop';
import { triggerFileDownload } from '../utils/exportMarkdown';

interface AcvTrackerViewProps {
  state: PersistedLibraryState;
  onChangeAcvStatus: (id: string, status: AcvRequestStatus) => void;
  onAddCustomDoc: (doc: { title: string; group: string; relatedSops: string }) => void;
  onDeleteCustomDoc: (id: string) => void;
  onOpenSop: (code: string) => void;
}

export function AcvTrackerView({
  state,
  onChangeAcvStatus,
  onAddCustomDoc,
  onDeleteCustomDoc,
  onOpenSop,
}: AcvTrackerViewProps) {
  const [title, setTitle] = useState('');
  const [group, setGroup] = useState('Khác / Bổ sung');
  const [relatedSops, setRelatedSops] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);

  const allStatuses: AcvRequestStatus[] = [
    ...ACV_DOCUMENT_REQUESTS.map((d) => state.acvStatuses[d.id] || d.defaultStatus),
    ...state.customAcvDocs.map((d) => d.status),
  ];

  const receivedCount = allStatuses.filter((s) => s === 'da-tiep-nhan').length;
  const requestedCount = allStatuses.filter((s) => s === 'da-de-nghi' || s === 'dang-ra-soat').length;
  const restrictedCount = allStatuses.filter((s) => s === 'han-che-bao-mat').length;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAddCustomDoc({
      title: title.trim(),
      group: group.trim() || 'Bổ sung',
      relatedSops: relatedSops.trim(),
    });
    setTitle('');
    setRelatedSops('');
    setShowAddForm(false);
  };

  const exportCsv = () => {
    const header = ['Tài liệu', 'Nhóm', 'SOP liên quan', 'Trạng thái', 'Lưu ý'];
    const rows = [
      ...ACV_DOCUMENT_REQUESTS.map((d) => [
        d.title,
        d.group,
        d.relatedSops.join(' / '),
        ACV_STATUS_LABELS[state.acvStatuses[d.id] || d.defaultStatus],
        d.sensitivityNote,
      ]),
      ...state.customAcvDocs.map((d) => [
        d.title,
        d.group,
        d.relatedSops,
        ACV_STATUS_LABELS[d.status],
        'Hồ sơ bổ sung nghiên cứu',
      ]),
    ];
    const csv = [header, ...rows]
      .map((r) => r.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(','))
      .join('\n');
    triggerFileDownload(`\uFEFF${csv}`, 'danh-muc-ho-so-de-nghi-ACV-Long-Thanh.csv', 'text/csv;charset=utf-8');
  };

  return (
    <div className="max-w-[1360px] mx-auto px-5 sm:px-8 py-10 pb-20 space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div className="space-y-2">
          <p className="text-xs text-slate-500">Hồ sơ chính thức cần thu thập</p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Danh mục đề nghị ACV và đơn vị khai thác cung cấp
          </h1>
          <p className="text-sm text-slate-600 max-w-3xl">
            Để xác định chính xác quy trình thao tác áp dụng tại Sân bay Quốc tế Long Thành, cần tiếp cận có thẩm quyền các tài liệu phê duyệt dưới đây. Trạng thái được lưu tự động trên trình duyệt.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={exportCsv}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50 cursor-pointer whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            Xuất CSV
          </button>
          <button
            type="button"
            onClick={() => setShowAddForm((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#0f2547] hover:bg-[#1e3a8a] rounded-md cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            Thêm hồ sơ
          </button>
        </div>
      </div>

      {/* Live Progress Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 border border-slate-200 rounded-lg bg-white overflow-hidden">
        <div className="p-5 border-r border-b sm:border-b-0 border-slate-200">
          <div className="font-mono tabular-nums text-2xl font-semibold text-slate-900">
            {allStatuses.length}
          </div>
          <div className="text-xs text-slate-500 mt-1">Tổng nhóm hồ sơ</div>
        </div>
        <div className="p-5 sm:border-r border-b sm:border-b-0 border-slate-200">
          <div className="font-mono tabular-nums text-2xl font-semibold text-blue-900">
            {requestedCount}
          </div>
          <div className="text-xs text-slate-500 mt-1">Đã đề nghị / đang rà soát</div>
        </div>
        <div className="p-5 border-r border-slate-200">
          <div className="font-mono tabular-nums text-2xl font-semibold text-emerald-800">
            {receivedCount}
          </div>
          <div className="text-xs text-slate-500 mt-1">Đã tiếp nhận</div>
        </div>
        <div className="p-5">
          <div className="font-mono tabular-nums text-2xl font-semibold text-rose-800">
            {restrictedCount}
          </div>
          <div className="text-xs text-slate-500 mt-1">Hạn chế bảo mật</div>
        </div>
      </div>

      {showAddForm && (
        <form
          onSubmit={handleSubmit}
          className="bg-white border border-slate-200 rounded-lg p-5 sm:p-6 space-y-4"
        >
          <h2 className="text-sm font-semibold text-slate-900">Thêm tài liệu cần thu thập</h2>
          <div className="grid md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-slate-600 mb-1" htmlFor="acv-doc-title">
                Tên tài liệu / hồ sơ
              </label>
              <input
                id="acv-doc-title"
                required
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ví dụ: Quy trình phối hợp hải quan hành lý quốc tế..."
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:border-blue-900 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1" htmlFor="acv-doc-group">
                Nhóm hệ thống
              </label>
              <input
                id="acv-doc-group"
                type="text"
                value={group}
                onChange={(e) => setGroup(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:border-blue-900 focus:outline-none"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1" htmlFor="acv-doc-sops">
              Mã SOP liên quan (tùy chọn)
            </label>
            <input
              id="acv-doc-sops"
              type="text"
              value={relatedSops}
              onChange={(e) => setRelatedSops(e.target.value)}
              placeholder="Ví dụ: SOP-BHS-01, SOP-EDS-01"
              className="w-full max-w-md px-3 py-2 text-sm border border-slate-300 rounded-md focus:border-blue-900 focus:outline-none"
            />
          </div>
          <div className="flex items-center gap-3">
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold text-white bg-[#0f2547] rounded-md hover:bg-[#1e3a8a] cursor-pointer"
            >
              Lưu vào danh mục
            </button>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-4 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
            >
              Hủy
            </button>
          </div>
        </form>
      )}

      {/* Tracker Table */}
      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[820px]">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <th className="py-3.5 px-5">Tài liệu đề nghị & lưu ý kiểm soát</th>
                <th className="py-3.5 px-4 w-40">Nhóm</th>
                <th className="py-3.5 px-4 w-44">SOP liên quan</th>
                <th className="py-3.5 px-5 w-48">Trạng thái theo dõi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {ACV_DOCUMENT_REQUESTS.map((doc) => {
                const status = state.acvStatuses[doc.id] || doc.defaultStatus;
                const cls = CLASSIFICATION_LABELS[doc.classification];
                return (
                  <tr key={doc.id} className="hover:bg-slate-50/70">
                    <td className="py-4 px-5 align-top space-y-1">
                      <div className="font-semibold text-slate-900">{doc.title}</div>
                      <p className="text-xs text-slate-600 leading-relaxed">{doc.sensitivityNote}</p>
                      <div className={`text-[11px] font-semibold ${cls.textClass}`}>{cls.label}</div>
                    </td>
                    <td className="py-4 px-4 align-top text-xs text-slate-700 font-medium">
                      {doc.group}
                    </td>
                    <td className="py-4 px-4 align-top">
                      <div className="flex flex-wrap gap-x-2 gap-y-1">
                        {doc.relatedSops.map((code) => (
                          <button
                            key={code}
                            type="button"
                            onClick={() => onOpenSop(code)}
                            className="font-mono text-xs text-blue-900 hover:underline cursor-pointer"
                          >
                            {code}
                          </button>
                        ))}
                      </div>
                    </td>
                    <td className="py-4 px-5 align-top">
                      <select
                        aria-label={`Trạng thái ${doc.title}`}
                        value={status}
                        onChange={(e) => onChangeAcvStatus(doc.id, e.target.value as AcvRequestStatus)}
                        className="w-full px-2.5 py-2 text-xs font-medium bg-white border border-slate-300 rounded-md text-slate-800 focus:border-blue-900"
                      >
                        {(Object.keys(ACV_STATUS_LABELS) as AcvRequestStatus[]).map((key) => (
                          <option key={key} value={key}>
                            {ACV_STATUS_LABELS[key]}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                );
              })}

              {state.customAcvDocs.map((doc) => (
                <tr key={doc.id} className="hover:bg-slate-50/70 bg-slate-50/40">
                  <td className="py-4 px-5 align-top space-y-1">
                    <div className="font-semibold text-slate-900">{doc.title}</div>
                    <div className="text-[11px] text-slate-500">Hồ sơ nghiên cứu tự bổ sung</div>
                  </td>
                  <td className="py-4 px-4 align-top text-xs text-slate-700 font-medium">
                    {doc.group}
                  </td>
                  <td className="py-4 px-4 align-top text-xs font-mono text-slate-600">
                    {doc.relatedSops || '—'}
                  </td>
                  <td className="py-4 px-5 align-top">
                    <div className="flex items-center gap-2">
                      <select
                        aria-label={`Trạng thái ${doc.title}`}
                        value={doc.status}
                        onChange={(e) => onChangeAcvStatus(doc.id, e.target.value as AcvRequestStatus)}
                        className="flex-1 px-2.5 py-2 text-xs font-medium bg-white border border-slate-300 rounded-md text-slate-800"
                      >
                        {(Object.keys(ACV_STATUS_LABELS) as AcvRequestStatus[]).map((key) => (
                          <option key={key} value={key}>
                            {ACV_STATUS_LABELS[key]}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        aria-label={`Xóa ${doc.title}`}
                        onClick={() => onDeleteCustomDoc(doc.id)}
                        className="p-2 text-slate-400 hover:text-rose-700 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Security Handling Reminder */}
      <div className="bg-white border border-slate-200 rounded-lg p-5 sm:p-6 flex items-start gap-3.5">
        <Lock className="w-4 h-4 text-slate-700 shrink-0 mt-0.5" />
        <p className="text-xs text-slate-600 leading-relaxed">
          <span className="font-semibold text-slate-900">Lưu ý bảo mật thông tin:</span> Một số tài liệu (đặc biệt Airport Security Programme, quy trình CT/EDS và cấu hình mạng/an ninh) có thể thuộc phạm vi bảo mật an ninh hàng không hoặc bí mật kinh doanh, chỉ được cung cấp cho nhân sự/nhà thầu có thẩm quyền. Không tìm cách truy cập hoặc phát tán tài liệu hạn chế.
        </p>
      </div>
    </div>
  );
}
