import { useMemo, useState } from 'react';
import {
  CLASSIFICATION_LABELS,
  DOMAIN_LABELS,
  RACI_LEGEND,
  RACI_ROLE_COLUMNS,
  SOP_FRAMEWORK_14,
  SOP_ITEMS,
} from '../data/sopData';
import { SopDomain } from '../types/sop';

interface RaciKpiViewProps {
  onOpenSop: (code: string) => void;
}

type MatrixTab = 'raci' | 'kpi' | 'risks' | 'framework';

export function RaciKpiView({ onOpenSop }: RaciKpiViewProps) {
  const [activeTab, setActiveTab] = useState<MatrixTab>('raci');
  const [selectedRoleKey, setSelectedRoleKey] = useState<string | null>(null);
  const [severityFilter, setSeverityFilter] = useState<'all' | 'Nghiêm trọng' | 'Cao' | 'Trung bình'>('all');
  const [domainFilter, setDomainFilter] = useState<SopDomain | 'all'>('all');

  const visibleSops = useMemo(
    () => (domainFilter === 'all' ? SOP_ITEMS : SOP_ITEMS.filter((s) => s.domain === domainFilter)),
    [domainFilter],
  );

  const allKpis = useMemo(
    () =>
      visibleSops.flatMap((sop) =>
        sop.kpis.map((kpi) => ({ ...kpi, sopCode: sop.code, system: sop.system })),
      ),
    [visibleSops],
  );

  const allRisks = useMemo(
    () =>
      visibleSops
        .flatMap((sop) =>
          sop.risks.map((risk) => ({ ...risk, sopCode: sop.code, system: sop.system })),
        )
        .filter((risk) => severityFilter === 'all' || risk.severity === severityFilter),
    [visibleSops, severityFilter],
  );

  return (
    <div className="max-w-[1360px] mx-auto px-5 sm:px-8 py-10 pb-20 space-y-8">
      <div className="space-y-2 border-b border-slate-200 pb-6">
        <p className="text-xs text-slate-500">Quản trị liên đơn vị — Đề xuất biên soạn V1</p>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
          Ma trận RACI, tổng hợp KPI/SLA và danh mục rủi ro
        </h1>
        <p className="text-sm text-slate-600 max-w-3xl">
          Bảng tổng hợp trách nhiệm, chỉ số kiểm soát và rủi ro trọng yếu xuyên suốt 15 nhóm SOP nhà ga và khu bay. Mọi ngưỡng mục tiêu ghi “Xác nhận sau ORAT” hoặc “Theo SLA” cần hiệu chỉnh theo hợp đồng và kết quả thử nghiệm thực tế.
        </p>
      </div>

      {/* Mode Switcher */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg self-start">
          {(
            [
              { id: 'raci', label: 'Ma trận RACI' },
              { id: 'kpi', label: `Tổng hợp KPI (${allKpis.length})` },
              { id: 'risks', label: `Danh mục rủi ro (${allRisks.length})` },
              { id: 'framework', label: 'Khung 14 mục' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab !== 'framework' && (
          <select
            aria-label="Lọc theo lĩnh vực"
            value={domainFilter}
            onChange={(e) => setDomainFilter(e.target.value as SopDomain | 'all')}
            className="px-3 py-2 text-xs font-medium text-slate-800 bg-white border border-slate-300 rounded-md self-start md:self-auto"
          >
            <option value="all">Tất cả lĩnh vực (15 SOP)</option>
            {(Object.keys(DOMAIN_LABELS) as SopDomain[]).map((d) => (
              <option key={d} value={d}>
                {DOMAIN_LABELS[d]}
              </option>
            ))}
          </select>
        )}
      </div>

      {activeTab === 'raci' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4 text-xs text-slate-600">
            <div className="flex flex-wrap items-center gap-5">
              {RACI_LEGEND.map((item) => (
                <div key={item.code} className="flex items-center gap-1.5">
                  <span className="font-mono font-bold text-slate-900">{item.code}</span>
                  <span>— {item.meaning}</span>
                </div>
              ))}
            </div>
            <span className="text-slate-500">Nhấp tiêu đề cột để tô sáng vai trò</span>
          </div>

          <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[820px]">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-700">
                    <th className="py-3.5 px-5 w-64">SOP / Hệ thống</th>
                    {RACI_ROLE_COLUMNS.map((col) => {
                      const highlighted = selectedRoleKey === col.key;
                      return (
                        <th key={col.key} className="py-3.5 px-3 text-center">
                          <button
                            type="button"
                            onClick={() =>
                              setSelectedRoleKey((prev) => (prev === col.key ? null : col.key))
                            }
                            className={`text-xs font-semibold px-2 py-1 rounded cursor-pointer transition-colors whitespace-nowrap ${
                              highlighted
                                ? 'bg-blue-900 text-white'
                                : 'text-slate-700 hover:bg-slate-200/70'
                            }`}
                          >
                            {col.label}
                          </button>
                        </th>
                      );
                    })}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {visibleSops.map((sop) => (
                    <tr key={sop.code} className="hover:bg-slate-50/60">
                      <td className="py-3 px-5">
                        <button
                          type="button"
                          onClick={() => onOpenSop(sop.code)}
                          className="text-left group cursor-pointer"
                        >
                          <div className="font-mono text-xs font-semibold text-blue-900 group-hover:underline">
                            {sop.code}
                          </div>
                          <div className="text-xs text-slate-700">{sop.system}</div>
                        </button>
                      </td>
                      {RACI_ROLE_COLUMNS.map((col) => {
                        const code = sop.raci[col.key];
                        const isColActive = selectedRoleKey === col.key;
                        return (
                          <td
                            key={col.key}
                            className={`py-3 px-3 text-center font-mono text-xs font-semibold ${
                              isColActive ? 'bg-blue-50/70' : ''
                            } ${
                              code === 'A'
                                ? 'text-rose-800'
                                : code === 'R'
                                ? 'text-blue-900'
                                : code === 'C'
                                ? 'text-amber-800'
                                : code === 'I'
                                ? 'text-slate-500'
                                : 'text-slate-300'
                            }`}
                          >
                            {code}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'kpi' && (
        <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[760px]">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <th className="py-3.5 px-5 w-32">SOP</th>
                  <th className="py-3.5 px-4">Chỉ số KPI / SLA</th>
                  <th className="py-3.5 px-4 text-right w-40">Mục tiêu</th>
                  <th className="py-3.5 px-4 w-32">Đơn vị</th>
                  <th className="py-3.5 px-4 w-32">Tần suất</th>
                  <th className="py-3.5 px-5 w-36">Phân loại</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {allKpis.map((item, idx) => (
                  <tr key={`${item.sopCode}-${idx}`} className="hover:bg-slate-50/70">
                    <td className="py-3.5 px-5">
                      <button
                        type="button"
                        onClick={() => onOpenSop(item.sopCode)}
                        className="font-mono text-xs font-semibold text-blue-900 hover:underline cursor-pointer"
                      >
                        {item.sopCode}
                      </button>
                    </td>
                    <td className="py-3.5 px-4 font-medium text-slate-900">{item.metric}</td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums font-semibold text-slate-900">
                      {item.target}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-600">{item.unit}</td>
                    <td className="py-3.5 px-4 text-xs text-slate-600">{item.frequency}</td>
                    <td className={`py-3.5 px-5 text-xs font-semibold ${CLASSIFICATION_LABELS[item.classification].textClass}`}>
                      {CLASSIFICATION_LABELS[item.classification].short}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'risks' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-1.5">
            {(['all', 'Nghiêm trọng', 'Cao', 'Trung bình'] as const).map((level) => (
              <button
                key={level}
                type="button"
                onClick={() => setSeverityFilter(level)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer transition-colors ${
                  severityFilter === level
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {level === 'all' ? 'Tất cả mức độ' : level}
              </button>
            ))}
          </div>

          <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[800px]">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                    <th className="py-3.5 px-5 w-28">Mã rủi ro</th>
                    <th className="py-3.5 px-4 w-32">SOP</th>
                    <th className="py-3.5 px-4">Mô tả rủi ro & tác động</th>
                    <th className="py-3.5 px-4 w-28">Mức độ</th>
                    <th className="py-3.5 px-5">Biện pháp kiểm soát</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {allRisks.map((risk) => (
                    <tr key={risk.id} className="hover:bg-slate-50/70">
                      <td className="py-3.5 px-5 font-mono text-xs text-slate-500 align-top">
                        {risk.id}
                      </td>
                      <td className="py-3.5 px-4 align-top">
                        <button
                          type="button"
                          onClick={() => onOpenSop(risk.sopCode)}
                          className="font-mono text-xs font-semibold text-blue-900 hover:underline cursor-pointer"
                        >
                          {risk.sopCode}
                        </button>
                      </td>
                      <td className="py-3.5 px-4 align-top">
                        <div className="font-medium text-slate-900">{risk.risk}</div>
                        <div className="text-xs text-slate-500 mt-0.5">{risk.impact}</div>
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
                      <td className="py-3.5 px-5 text-xs text-slate-700 leading-relaxed align-top">
                        {risk.mitigation}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'framework' && (
        <div className="bg-white border border-slate-200 rounded-lg divide-y divide-slate-100">
          {SOP_FRAMEWORK_14.map((sec) => (
            <div key={sec.index} className="p-5 flex gap-5 items-start">
              <span className="font-mono tabular-nums text-sm font-semibold text-blue-900 w-7 shrink-0">
                {String(sec.index).padStart(2, '0')}
              </span>
              <div className="space-y-1">
                <h2 className="text-sm font-semibold text-slate-900">{sec.title}</h2>
                <p className="text-xs text-slate-600 leading-relaxed">{sec.description}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
