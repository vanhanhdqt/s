import { useMemo, useState } from 'react';
import { ExternalLink, Search } from 'lucide-react';
import {
  CLASSIFICATION_LABELS,
  PRIORITY_DOCUMENTS,
  REFERENCE_SOURCES,
} from '../data/sopData';
import { ReferenceCategory } from '../types/sop';

const CATEGORIES: Array<ReferenceCategory | 'all'> = [
  'all',
  'IATA',
  'ICAO',
  'Pháp lý Việt Nam',
  'Công khai Long Thành',
  'Báo chí ORAT',
];

export function SourcesView() {
  const [category, setCategory] = useState<ReferenceCategory | 'all'>('all');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return REFERENCE_SOURCES.filter((src) => {
      if (category !== 'all' && src.category !== category) return false;
      if (!q) return true;
      return (
        src.title.toLowerCase().includes(q) ||
        src.role.toLowerCase().includes(q) ||
        src.scope.toLowerCase().includes(q) ||
        src.accessNote.toLowerCase().includes(q)
      );
    });
  }, [category, search]);

  return (
    <div className="max-w-[1360px] mx-auto px-5 sm:px-8 py-10 pb-20 space-y-12">
      <div className="space-y-2 border-b border-slate-200 pb-6">
        <p className="text-xs text-slate-500">Nguồn chuẩn và bối cảnh công khai</p>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
          Danh mục tài liệu IATA, ICAO, Việt Nam và Long Thành
        </h1>
        <p className="text-sm text-slate-600 max-w-3xl leading-relaxed">
          Khi xây dựng tài liệu tuân thủ, luôn kiểm tra ấn bản hiện hành của IATA/ICAO và toàn bộ văn bản sửa đổi, bổ sung, thay thế quy định an ninh hàng không Việt Nam tại thời điểm áp dụng.
        </p>
      </div>

      {/* Filter Bar */}
      <div className="bg-white border border-slate-200 rounded-lg p-4 sm:p-5 space-y-4">
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm tài liệu, mã ICAO, Thông tư..."
            className="w-full pl-9 pr-4 py-2 text-sm border border-slate-300 rounded-md focus:border-blue-900 focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                category === cat
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {cat === 'all' ? 'Tất cả nhóm nguồn' : cat}
            </button>
          ))}
        </div>
      </div>

      {/* Curated Source Rows */}
      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[780px]">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <th className="py-3.5 px-5">Tài liệu & vai trò</th>
                <th className="py-3.5 px-4 w-40">Nhóm nguồn</th>
                <th className="py-3.5 px-4">Phạm vi & lưu ý bản quyền / hiệu lực</th>
                <th className="py-3.5 px-5 w-28 text-right">Liên kết</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filtered.map((src) => {
                const cls = CLASSIFICATION_LABELS[src.classification];
                return (
                  <tr key={src.id} className="hover:bg-slate-50/70">
                    <td className="py-4 px-5 align-top">
                      <div className="font-semibold text-slate-900">{src.title}</div>
                      <div className="text-xs text-slate-600 mt-1">{src.role}</div>
                      <div className={`text-[11px] font-semibold mt-1.5 ${cls.textClass}`}>
                        {cls.label}
                        {src.priority && (
                          <span className="text-slate-500 font-normal">
                            {' '}
                            · Ưu tiên #{src.priority}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-4 px-4 align-top text-xs text-slate-700 font-medium">
                      {src.category}
                    </td>
                    <td className="py-4 px-4 align-top space-y-1.5">
                      <p className="text-xs text-slate-700 leading-relaxed">{src.scope}</p>
                      <p className="text-xs text-slate-500 leading-relaxed italic">{src.accessNote}</p>
                    </td>
                    <td className="py-4 px-5 align-top text-right">
                      <a
                        href={src.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-blue-900 hover:underline whitespace-nowrap"
                      >
                        Mở nguồn
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Top 10 Priority Acquisition Table */}
      <section className="space-y-4">
        <div className="border-b border-slate-200 pb-3">
          <h2 className="text-xl font-bold text-slate-900">
            Thứ tự 10 tài liệu ưu tiên tải hoặc đặt mua
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Lộ trình thu thập nguồn chuẩn để xây dựng bộ SOP tham chiếu có chiều sâu.
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[600px]">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-5 w-20">Ưu tiên</th>
                  <th className="py-3 px-4">Tài liệu</th>
                  <th className="py-3 px-4">Lý do ưu tiên</th>
                  <th className="py-3 px-5 w-44">Phân loại</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {PRIORITY_DOCUMENTS.map((doc) => {
                  const cls = CLASSIFICATION_LABELS[doc.classification];
                  return (
                    <tr key={doc.priority}>
                      <td className="py-3 px-5 font-mono tabular-nums font-semibold text-slate-900">
                        {String(doc.priority).padStart(2, '0')}
                      </td>
                      <td className="py-3 px-4 font-medium text-slate-900">{doc.title}</td>
                      <td className="py-3 px-4 text-slate-600 text-xs">{doc.reason}</td>
                      <td className={`py-3 px-5 text-xs font-semibold ${cls.textClass}`}>
                        {cls.label}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}
