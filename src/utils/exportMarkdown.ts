import {
  ACV_DOCUMENT_REQUESTS,
  ACV_STATUS_LABELS,
  CLASSIFICATION_LABELS,
  DOMAIN_LABELS,
  LIBRARY_META,
  RACI_ROLE_COLUMNS,
  REFERENCE_SOURCES,
  REVIEW_STATUS_LABELS,
  SOP_FRAMEWORK_14,
  SOP_ITEMS,
} from '../data/sopData';
import { PersistedLibraryState, SopItem } from '../types/sop';

export function buildSingleSopMarkdown(sop: SopItem, state: PersistedLibraryState): string {
  const status = state.reviewStatuses[sop.code] || 'chua-ra-soat';
  const note = state.sopNotes[sop.code] || '';
  const checkedCount = sop.checklist.filter((item) => state.checkedItems[item.id]).length;

  const lines: string[] = [
    `# ${sop.code} — ${sop.title}`,
    '',
    `- **Hệ thống:** ${sop.system}`,
    `- **Lĩnh vực:** ${DOMAIN_LABELS[sop.domain]}`,
    `- **Phân loại nguồn:** ${CLASSIFICATION_LABELS[sop.classification].label}`,
    `- **Phiên bản tham chiếu:** ${sop.version}`,
    `- **Trạng thái rà soát:** ${REVIEW_STATUS_LABELS[status]}`,
    `- **Lưu ý hiệu lực:** ${sop.effectiveNote}`,
    '',
    '## 1. Mục đích',
    sop.purpose,
    '',
    '## 2. Phạm vi áp dụng',
    sop.scope,
    '',
    '## 3. Tài liệu viện dẫn',
    ...sop.references.map((r) => `- ${r}`),
    '',
    '## 4. Thuật ngữ và viết tắt',
    ...sop.acronyms.map((a) => `- **${a.term}:** ${a.meaning}`),
    '',
    '## 5. Trách nhiệm',
    ...sop.responsibilities.map((r) => `- **${r.role}:** ${r.duty}`),
    '',
    '## 6. Điều kiện trước khi vận hành',
    ...sop.prerequisites.map((p) => `- ${p}`),
    '',
    '## 7. Quy trình thao tác chuẩn (tham chiếu)',
    '',
    '| Bước | Người chịu trách nhiệm | Thao tác | Tiêu chí kiểm soát | Bằng chứng |',
    '|---|---|---|---|---|',
    ...sop.procedureSteps.map(
      (s) => `| ${s.step} | ${s.owner} | ${s.action} | ${s.controlCriteria} | ${s.evidence} |`,
    ),
    '',
    '## 8. Ngoại lệ và tình huống bất thường',
    ...sop.exceptions.map((e) => `- **${e.scenario}:** ${e.response}`),
    '',
    '## 9. An toàn và an ninh',
    ...sop.safetySecurity.map((s) => `- ${s}`),
    '',
    '## 10. Biểu mẫu và hồ sơ',
    ...sop.formsLogs.map((f) => `- ${f}`),
    '',
    '## 11. KPI / SLA đề xuất',
    '',
    '| Chỉ số | Mục tiêu | Đơn vị | Tần suất | Phân loại |',
    '|---|---|---|---|---|',
    ...sop.kpis.map(
      (k) =>
        `| ${k.metric} | ${k.target} | ${k.unit} | ${k.frequency} | ${CLASSIFICATION_LABELS[k.classification].label} |`,
    ),
    '',
    '## 12. Rủi ro trọng yếu',
    '',
    '| Mã | Rủi ro | Mức độ | Tác động | Biện pháp kiểm soát |',
    '|---|---|---|---|---|',
    ...sop.risks.map((r) => `| ${r.id} | ${r.risk} | ${r.severity} | ${r.impact} | ${r.mitigation} |`),
    '',
    `## 13. Checklist ca trực (${checkedCount}/${sop.checklist.length} hoàn thành)`,
    ...sop.checklist.map(
      (c) => `- [${state.checkedItems[c.id] ? 'x' : ' '}] (${c.phase}) ${c.label}`,
    ),
    '',
    '## 14. Đào tạo & Ghi chú hồ sơ ACV',
    `- **Đào tạo:** ${sop.trainingNote}`,
    `- **Hồ sơ cần bổ sung từ ACV/OEM:** ${sop.acvGapNote}`,
  ];

  if (note.trim()) {
    lines.push('', '## Ghi chú nghiên cứu cá nhân', note.trim());
  }

  return lines.join('\n');
}

export function buildFullLibraryMarkdown(state: PersistedLibraryState): string {
  const lines: string[] = [
    `# ${LIBRARY_META.title.toUpperCase()} – ${LIBRARY_META.version}`,
    '',
    `**Ngày lập:** ${LIBRARY_META.date}`,
    `**Phạm vi:** ${LIBRARY_META.scope}`,
    `**Mục tiêu:** ${LIBRARY_META.objective}`,
    '',
    `> **Lưu ý quan trọng:** ${LIBRARY_META.disclaimer}`,
    '',
    '## 1. Ma trận 15 nhóm SOP tham chiếu',
    '',
    '| Mã | Hệ thống | Lĩnh vực | Phân loại | Trạng thái rà soát | Checklist |',
    '|---|---|---|---|---|---|',
    ...SOP_ITEMS.map((sop) => {
      const done = sop.checklist.filter((c) => state.checkedItems[c.id]).length;
      const status = REVIEW_STATUS_LABELS[state.reviewStatuses[sop.code] || 'chua-ra-soat'];
      return `| ${sop.code} | ${sop.system} | ${DOMAIN_LABELS[sop.domain]} | ${CLASSIFICATION_LABELS[sop.classification].label} | ${status} | ${done}/${sop.checklist.length} |`;
    }),
    '',
    '## 2. Khung SOP chuẩn 14 mục',
    ...SOP_FRAMEWORK_14.map((f) => `${f.index}. **${f.title}:** ${f.description}`),
    '',
    '## 3. Ma trận RACI đề xuất',
    '',
    `| Mã SOP | ${RACI_ROLE_COLUMNS.map((c) => c.label).join(' | ')} |`,
    `|---|${RACI_ROLE_COLUMNS.map(() => '---').join('|')}|`,
    ...SOP_ITEMS.map(
      (sop) => `| ${sop.code} | ${RACI_ROLE_COLUMNS.map((c) => sop.raci[c.key]).join(' | ')} |`,
    ),
    '',
    '## 4. Danh mục nguồn chuẩn và tham chiếu công khai',
    '',
    '| Tài liệu | Nhóm | Phân loại | Đường dẫn |',
    '|---|---|---|---|',
    ...REFERENCE_SOURCES.map(
      (s) =>
        `| ${s.title} | ${s.category} | ${CLASSIFICATION_LABELS[s.classification].label} | ${s.url} |`,
    ),
    '',
    '## 5. Theo dõi hồ sơ đề nghị ACV / Đơn vị khai thác',
    '',
    '| Tài liệu | Nhóm | Trạng thái | Phân loại |',
    '|---|---|---|---|',
    ...ACV_DOCUMENT_REQUESTS.map((doc) => {
      const st = state.acvStatuses[doc.id] || doc.defaultStatus;
      return `| ${doc.title} | ${doc.group} | ${ACV_STATUS_LABELS[st]} | ${CLASSIFICATION_LABELS[doc.classification].label} |`;
    }),
    ...state.customAcvDocs.map(
      (doc) => `| ${doc.title} | ${doc.group} | ${ACV_STATUS_LABELS[doc.status]} | Đề xuất bổ sung |`,
    ),
    '',
    '---',
    '',
    '## 6. Chi tiết 15 hồ sơ SOP tham chiếu',
    '',
    ...SOP_ITEMS.flatMap((sop) => [buildSingleSopMarkdown(sop, state), '', '---', '']),
  ];

  return lines.join('\n');
}

export function triggerFileDownload(content: string, filename: string, mime = 'text/markdown;charset=utf-8') {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
