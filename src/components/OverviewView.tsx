import { useState } from 'react';
import { ArrowRight, ChevronRight, ShieldAlert } from 'lucide-react';
import {
  BAGGAGE_FLOWS,
  CLASSIFICATION_LABELS,
  LIBRARY_META,
  ORAT_GROUPS,
  ROADMAP_PHASES,
  SOP_FRAMEWORK_14,
  SOP_ITEMS,
} from '../data/sopData';
import { AppView, PersistedLibraryState, SourceClassification } from '../types/sop';
import { ImageWithFallback } from './ImageWithFallback';

interface OverviewViewProps {
  state: PersistedLibraryState;
  onNavigate: (view: AppView) => void;
  onOpenSop: (code: string) => void;
}

export function OverviewView({ state, onNavigate, onOpenSop }: OverviewViewProps) {
  const [flowMode, setFlowMode] = useState<'departure' | 'arrival'>('departure');

  const totalChecklist = SOP_ITEMS.reduce((acc, s) => acc + s.checklist.length, 0);
  const doneChecklist = SOP_ITEMS.reduce(
    (acc, s) => acc + s.checklist.filter((c) => state.checkedItems[c.id]).length,
    0,
  );
  const reviewedCount = SOP_ITEMS.filter(
    (s) => state.reviewStatuses[s.code] && state.reviewStatuses[s.code] !== 'chua-ra-soat',
  ).length;

  const deepDiveSops = SOP_ITEMS.filter((s) => s.deepDive);
  const activeFlow = BAGGAGE_FLOWS[flowMode];

  return (
    <div className="space-y-16 sm:space-y-20 pb-16">
      {/* Editorial Hero Split */}
      <section className="max-w-[1360px] mx-auto px-5 sm:px-8 pt-8 sm:pt-12">
        <div className="grid lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between py-2 sm:py-4">
            <div className="space-y-6">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span className="font-mono tabular-nums text-slate-700">25/12/2026</span>
                <span aria-hidden="true">·</span>
                <span>Phiên bản nghiên cứu V1</span>
                <span aria-hidden="true">·</span>
                <span>Bối cảnh thử nghiệm ORAT</span>
              </div>

              <h1 className="text-[clamp(2.15rem,3.6vw,3.35rem)] font-bold tracking-tight leading-[1.12] text-slate-900 text-balance">
                Thư viện nghiên cứu SOP vận hành nhà ga sân bay Long Thành
              </h1>

              <p className="font-serif text-base sm:text-lg text-slate-600 leading-relaxed max-w-[58ch]">
                {LIBRARY_META.objective}
              </p>

              <p className="text-sm text-slate-600 leading-relaxed max-w-[60ch]">
                Phạm vi bao quát check-in, sinh trắc học OneID, Self Bag Drop, BHS/ICS, soi chiếu an ninh CT/EDS, cửa lên tàu bay, dẫn đỗ VDGS, cầu hành khách PBB, thiết bị mặt đất GSE và trung tâm điều hành APOC.
              </p>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onNavigate('sops')}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#0f2547] hover:bg-[#1e3a8a] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Khám phá 15 nhóm SOP
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('acv')}
                className="inline-flex items-center gap-1.5 px-4 py-3 text-sm font-medium text-slate-700 hover:text-blue-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Danh mục hồ sơ cần xin ACV
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 min-h-[300px] lg:min-h-[420px]">
            <div className="h-full overflow-hidden rounded-lg border border-slate-200 bg-white">
              <ImageWithFallback
                src={LIBRARY_META.heroImage}
                alt="Không gian nhà ga hành khách Sân bay Quốc tế Long Thành với mái vòm kính lấy sáng tự nhiên"
                fallbackTitle="Nhà ga hành khách Sân bay Quốc tế Long Thành"
                className="w-full h-full object-cover lg:h-full"
              />
            </div>
          </div>
        </div>

        {/* Full-width 4-column summary strip directly below hero split */}
        <div className="mt-10 grid grid-cols-2 lg:grid-cols-4 border-y border-slate-200 bg-white">
          <div className="p-5 sm:p-6 border-r border-b lg:border-b-0 border-slate-200">
            <div className="font-mono tabular-nums text-2xl sm:text-3xl font-semibold text-slate-900">
              15
            </div>
            <div className="mt-1 text-sm font-medium text-slate-700">Nhóm SOP tham chiếu</div>
            <div className="mt-0.5 text-xs text-slate-500">
              <span className="font-mono tabular-nums">{reviewedCount}/15</span> đã rà soát
            </div>
          </div>
          <div className="p-5 sm:p-6 lg:border-r border-b lg:border-b-0 border-slate-200">
            <div className="font-mono tabular-nums text-2xl sm:text-3xl font-semibold text-slate-900">
              62
            </div>
            <div className="mt-1 text-sm font-medium text-slate-700">Kịch bản ORAT</div>
            <div className="mt-0.5 text-xs text-slate-500">Thuộc 6 nhóm nghiệp vụ thử nghiệm</div>
          </div>
          <div className="p-5 sm:p-6 border-r border-slate-200">
            <div className="font-mono tabular-nums text-2xl sm:text-3xl font-semibold text-slate-900">
              11
            </div>
            <div className="mt-1 text-sm font-medium text-slate-700">Nhóm hồ sơ cần ACV</div>
            <div className="mt-0.5 text-xs text-slate-500">Đề nghị cấp phép hoặc cung cấp</div>
          </div>
          <div className="p-5 sm:p-6">
            <div className="font-mono tabular-nums text-2xl sm:text-3xl font-semibold text-slate-900">
              {doneChecklist}/{totalChecklist}
            </div>
            <div className="mt-1 text-sm font-medium text-slate-700">Mục checklist đã tích</div>
            <div className="mt-0.5 text-xs text-slate-500">Lưu tự động trên trình duyệt</div>
          </div>
        </div>
      </section>

      {/* Governance Disclaimer & 4 Classification Labels */}
      <section className="max-w-[1360px] mx-auto px-5 sm:px-8">
        <div className="rounded-lg border border-slate-200 bg-white p-6 sm:p-8">
          <div className="grid lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-rose-800">
                <ShieldAlert className="w-4 h-4 shrink-0" />
                <span>Lưu ý hiệu lực pháp lý và phạm vi sử dụng</span>
              </div>
              <h2 className="text-xl font-semibold text-slate-900 leading-snug">
                Phân biệt rõ tài liệu tham chiếu công khai và SOP nội bộ được ACV phê duyệt
              </h2>
              <p className="font-serif text-[15px] text-slate-600 leading-relaxed">
                {LIBRARY_META.disclaimer}
              </p>
            </div>

            <div className="lg:col-span-7 grid sm:grid-cols-2 gap-x-8 gap-y-5 lg:border-l lg:border-slate-200 lg:pl-8">
              {(Object.keys(CLASSIFICATION_LABELS) as SourceClassification[]).map((key) => {
                const info = CLASSIFICATION_LABELS[key];
                return (
                  <div key={key} className="space-y-1.5">
                    <div className="flex items-center gap-2 text-sm font-semibold">
                      <span className={`w-2 h-2 rounded-full shrink-0 ${info.dotColor}`} aria-hidden="true" />
                      <span className={info.textClass}>{info.label}</span>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">{info.description}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Deep-Dive Systems Spotlight with BHS & APOC imagery */}
      <section className="max-w-[1360px] mx-auto px-5 sm:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <p className="text-xs text-slate-500">01. Nghiên cứu chuyên sâu</p>
            <h2 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              Bốn quy trình trọng tâm cần ưu tiên hoàn thiện trước khai thác
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('sops')}
            className="text-sm font-medium text-blue-900 hover:underline whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-auto"
          >
            Xem toàn bộ 15 SOP →
          </button>
        </div>

        <div className="grid lg:grid-cols-2 gap-8 items-stretch">
          <div className="bg-white border border-slate-200 rounded-lg overflow-hidden flex flex-col">
            <div className="aspect-[16/10] w-full overflow-hidden">
              <ImageWithFallback
                src={LIBRARY_META.bhsImage}
                alt="Hệ thống băng chuyền và khay cá nhân phân loại hành lý tự động BHS"
                fallbackTitle="Hệ thống xử lý hành lý BHS"
              />
            </div>
            <div className="p-6 flex-1 flex flex-col justify-between gap-5">
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <span className="font-mono text-slate-700">SOP-BHS-01 · SOP-EDS-01</span>
                  <span aria-hidden="true">·</span>
                  <span>Chuỗi hành lý & soi chiếu</span>
                </div>
                <h3 className="text-xl font-semibold text-slate-900">
                  BHS và soi chiếu an ninh CT/EDS
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Tách bạch rõ hướng dẫn vận hành thiết bị theo nhà sản xuất (OEM), nghiệp vụ kiểm tra an ninh theo Thông tư 13/2019 và xử lý khôi phục sau sự cố kẹt tuyến, mất điện hoặc hành lý nghi vấn.
                </p>
              </div>
              <div className="flex flex-wrap gap-3 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => onOpenSop('SOP-BHS-01')}
                  className="text-sm font-semibold text-blue-900 hover:underline cursor-pointer"
                >
                  Mở SOP-BHS-01 →
                </button>
                <span className="text-slate-300" aria-hidden="true">|</span>
                <button
                  type="button"
                  onClick={() => onOpenSop('SOP-EDS-01')}
                  className="text-sm font-semibold text-blue-900 hover:underline cursor-pointer"
                >
                  Mở SOP-EDS-01 →
                </button>
              </div>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-lg overflow-hidden flex flex-col">
            <div className="aspect-[16/10] w-full overflow-hidden">
              <ImageWithFallback
                src={LIBRARY_META.apocImage}
                alt="Trung tâm điều hành sân bay APOC quan sát sân đỗ tàu bay"
                fallbackTitle="Trung tâm điều hành sân bay APOC"
              />
            </div>
            <div className="p-6 flex-1 flex flex-col justify-between gap-5">
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <span className="font-mono text-slate-700">SOP-APOC-01 · SOP-BIO-01</span>
                  <span aria-hidden="true">·</span>
                  <span>Điều hành & hành trình khách</span>
                </div>
                <h3 className="text-xl font-semibold text-slate-900">
                  APOC và sinh trắc học hành khách
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Tập trung vào cơ chế điều phối liên đơn vị khi gián đoạn (AODB, A-CDM, AMS), thiết lập một đầu mối chỉ huy, đồng thời đảm bảo luồng dự phòng kiểm tra thủ công và bảo vệ dữ liệu sinh trắc học.
                </p>
              </div>
              <div className="flex flex-wrap gap-3 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => onOpenSop('SOP-APOC-01')}
                  className="text-sm font-semibold text-blue-900 hover:underline cursor-pointer"
                >
                  Mở SOP-APOC-01 →
                </button>
                <span className="text-slate-300" aria-hidden="true">|</span>
                <button
                  type="button"
                  onClick={() => onOpenSop('SOP-BIO-01')}
                  className="text-sm font-semibold text-blue-900 hover:underline cursor-pointer"
                >
                  Mở SOP-BIO-01 →
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Interactive Baggage Flow Diagram */}
        <div className="bg-white border border-slate-200 rounded-lg p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-semibold text-slate-900">
                Luồng nghiệp vụ xử lý hành lý tổng quát
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Sơ đồ điểm chạm chính để đối chiếu SOP-SBD-01, SOP-BHS-01, SOP-EDS-01 và SOP-BAG-01.
              </p>
            </div>
            <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start">
              <button
                type="button"
                onClick={() => setFlowMode('departure')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  flowMode === 'departure'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Hành lý đi
              </button>
              <button
                type="button"
                onClick={() => setFlowMode('arrival')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  flowMode === 'arrival'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Hành lý đến
              </button>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-7 gap-3">
            {activeFlow.map((stage, idx) => (
              <div
                key={stage}
                className={`relative border border-slate-200 rounded-md p-3.5 bg-slate-50 flex flex-col justify-between min-h-[84px] ${
                  flowMode === 'arrival' ? 'lg:col-span-1' : ''
                }`}
              >
                <span className="font-mono tabular-nums text-[11px] text-slate-500">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <span className="text-xs font-semibold text-slate-900 leading-snug mt-2">
                  {stage}
                </span>
              </div>
            ))}
          </div>

          <div className="pt-2 flex flex-wrap gap-x-6 gap-y-2 text-xs text-slate-600">
            <span>Nhóm ưu tiên nghiên cứu sâu:</span>
            {deepDiveSops.map((sop) => (
              <button
                key={sop.code}
                type="button"
                onClick={() => onOpenSop(sop.code)}
                className="font-mono text-blue-900 hover:underline cursor-pointer"
              >
                {sop.code}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ORAT 6 Groups */}
      <section className="max-w-[1360px] mx-auto px-5 sm:px-8 space-y-6">
        <div className="border-b border-slate-200 pb-4">
          <p className="text-xs text-slate-500">02. Bối cảnh thử nghiệm ngày 25/12/2026</p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
            Sáu nhóm kịch bản trong chương trình ORAT
          </h2>
          <p className="mt-2 text-sm text-slate-600 max-w-3xl">
            Tổng hợp theo thông tin báo chí ngày 25/12/2026 về đợt bay kiểm chứng với tàu bay Airbus A321 và 62 kịch bản thử nghiệm phối hợp liên đơn vị tại Long Thành.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-6">
          {ORAT_GROUPS.map((group) => (
            <div key={group.index} className="border-t border-slate-300 pt-4 space-y-2">
              <div className="font-mono tabular-nums text-xs text-slate-500">{group.index}</div>
              <h3 className="text-base font-semibold text-slate-900">{group.name}</h3>
              <p className="text-sm text-slate-600 leading-relaxed">{group.detail}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 5-Phase Roadmap & 14-Section Standard Teaser */}
      <section className="max-w-[1360px] mx-auto px-5 sm:px-8 space-y-12">
        <div className="space-y-6">
          <div className="border-b border-slate-200 pb-4">
            <p className="text-xs text-slate-500">03. Kế hoạch triển khai</p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
              Lộ trình 5 giai đoạn xây dựng thư viện SOP
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-6">
            {ROADMAP_PHASES.map((step) => (
              <div key={step.phase} className="bg-white border border-slate-200 rounded-md p-5 flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <div className="font-mono text-xs text-blue-900 font-medium">{step.phase}</div>
                  <h3 className="text-base font-semibold text-slate-900">{step.title}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{step.description}</p>
                </div>
                <div className="pt-3 border-t border-slate-100 text-[11px] font-medium text-slate-500">
                  Đầu ra: {step.deliverable}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-xs text-slate-500">04. Cấu trúc biên soạn chuẩn</p>
              <h2 className="mt-1 text-xl font-bold text-slate-900">
                Khung SOP gồm 14 mục bắt buộc khi chuẩn hóa
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('matrix')}
              className="text-sm font-medium text-blue-900 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              Xem RACI, KPI & Rủi ro →
            </button>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-4">
            {SOP_FRAMEWORK_14.map((sec) => (
              <div key={sec.index} className="flex gap-3 text-sm">
                <span className="font-mono tabular-nums text-xs text-slate-400 pt-0.5 shrink-0 w-5">
                  {String(sec.index).padStart(2, '0')}
                </span>
                <div>
                  <div className="font-medium text-slate-900 leading-snug">{sec.title}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
