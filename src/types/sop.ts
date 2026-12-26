export type SourceClassification =
  | 'quy-dinh-bat-buoc'
  | 'tieu-chuan-tham-chieu'
  | 'huong-dan-nha-san-xuat'
  | 'de-xuat-bien-soan';

export type SopDomain =
  | 'hanh-khach'
  | 'hanh-ly'
  | 'an-ninh'
  | 'dieu-hanh'
  | 'khu-bay'
  | 'khan-nguy';

export type ReviewStatus =
  | 'chua-ra-soat'
  | 'dang-nghien-cuu'
  | 'san-sang-tham-chieu'
  | 'can-ho-so-acv';

export type AcvRequestStatus =
  | 'chua-gui'
  | 'da-de-nghi'
  | 'dang-ra-soat'
  | 'da-tiep-nhan'
  | 'han-che-bao-mat';

export type RaciCode = 'R' | 'A' | 'C' | 'I' | '-';

export interface SopProcedureStep {
  step: number;
  owner: string;
  action: string;
  controlCriteria: string;
  evidence: string;
}

export interface SopRiskItem {
  id: string;
  risk: string;
  severity: 'Nghiêm trọng' | 'Cao' | 'Trung bình';
  impact: string;
  mitigation: string;
}

export interface SopKpiItem {
  metric: string;
  target: string;
  unit: string;
  frequency: string;
  classification: SourceClassification;
}

export interface SopChecklistItem {
  id: string;
  label: string;
  phase: 'Trước ca' | 'Trong ca' | 'Cuối ca';
}

export interface SopRaciRoles {
  operator: RaciCode;
  supervisor: RaciCode;
  apoc: RaciCode;
  technical: RaciCode;
  security: RaciCode;
  airlineGh: RaciCode;
  acvApproval: RaciCode;
}

export interface SopItem {
  code: string;
  system: string;
  title: string;
  domain: SopDomain;
  classification: SourceClassification;
  version: string;
  effectiveNote: string;
  deepDive: boolean;
  summary: string;
  purpose: string;
  scope: string;
  references: string[];
  acronyms: Array<{ term: string; meaning: string }>;
  responsibilities: Array<{ role: string; duty: string }>;
  prerequisites: string[];
  procedureSteps: SopProcedureStep[];
  flowStages: string[];
  exceptions: Array<{ scenario: string; response: string }>;
  safetySecurity: string[];
  formsLogs: string[];
  kpis: SopKpiItem[];
  risks: SopRiskItem[];
  checklist: SopChecklistItem[];
  trainingNote: string;
  revisionHistory: Array<{ version: string; date: string; note: string; author: string }>;
  acvGapNote: string;
  raci: SopRaciRoles;
}

export type ReferenceCategory =
  | 'IATA'
  | 'ICAO'
  | 'Pháp lý Việt Nam'
  | 'Công khai Long Thành'
  | 'Báo chí ORAT';

export interface ReferenceSource {
  id: string;
  title: string;
  category: ReferenceCategory;
  classification: SourceClassification;
  role: string;
  scope: string;
  url: string;
  accessNote: string;
  priority?: number;
}

export interface PriorityDocument {
  priority: number;
  title: string;
  reason: string;
  classification: SourceClassification;
}

export interface AcvDocumentRequest {
  id: string;
  title: string;
  group: string;
  relatedSops: string[];
  classification: SourceClassification;
  sensitivityNote: string;
  defaultStatus: AcvRequestStatus;
}

export interface RoadmapPhase {
  phase: string;
  title: string;
  description: string;
  deliverable: string;
}

export interface SopFrameworkSection {
  index: number;
  title: string;
  description: string;
}

export interface PersistedLibraryState {
  checkedItems: Record<string, boolean>;
  reviewStatuses: Record<string, ReviewStatus>;
  sopNotes: Record<string, string>;
  acvStatuses: Record<string, AcvRequestStatus>;
  customAcvDocs: Array<{
    id: string;
    title: string;
    group: string;
    relatedSops: string;
    status: AcvRequestStatus;
  }>;
}

export type AppView = 'overview' | 'sops' | 'sources' | 'matrix' | 'acv';
