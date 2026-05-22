export type ShippingMode = "화물" | "택배";

export type SgStatus =
  | "작업대기"
  | "작업중"
  | "작업완료"
  | "출고완료"
  | "거래처입고완료"
  | "보류"
  | "취소";

export type SoStatus =
  | "작업대기"
  | "작업시작"
  | "Picked"
  | "작업완료"
  | "출고완료"
  | "보류"
  | "취소";

export type DispatchStatus = "Not Started" | "Completed" | "Delayed";

export type StepKey =
  | "assign"
  | "documents"
  | "inspect"
  | "package"
  | "dispatch"
  | "ship"
  | "consigneeReceipt";

export interface SoItem {
  sku: string;
  name: string;
  orderedQty: number;
  pickedQty: number;
  location: string;
}

export interface So {
  id: string;
  sgId: string;
  poId: string;
  /** 고객사(화주) — 우리에게 출고를 맡긴 주체 */
  customer: string;
  /** 거래처 — 고객사의 거래처(점포). 출고 받는 곳 */
  partner: string;
  destination: string;
  mode: ShippingMode;
  dueDate: string;
  status: SoStatus;
  itemQty: number;
  boxQty: number;
  palletQty: number;
  flaggedReason?: string;
  /** mock 시드 단계의 사전 등록 보류 (FM 작업 시작 전 FAM 단계에서 지정한 보류) */
  onHold?: {
    reason: string;
    at: string;
    by: string;
    famMemo?: string;
  };
  items: SoItem[];
  statusHistory: { status: SoStatus; at: string; by: string }[];
}

export interface FamRequest {
  at: string;
  by: string;
  content: string;
  attachments?: string[];
}

export type TransportType = "FTL" | "LTL" | "혼적";

export interface DispatchInfo {
  status: DispatchStatus;
  assignee: "고객사" | "AM" | "FM" | null;
  /** 운송 유형 — 정산·일정에 영향. FTL=차량 단독, LTL=혼적, 혼적=같은 거래처 묶음 */
  transportType?: TransportType;
  /** 운송사 (예: CJ대한통운, 한진, 자체 위탁) */
  carrier?: string;
  /** 공동 적재 ID — LTL/혼적 시 차량 식별자 */
  consolidationId?: string;
  vehicle?: string;
  plate?: string;
  driver?: string;
  driverPhone?: string;
  loadAt?: string;
  memo?: string;
  externalRef?: string;
}

export interface Sg {
  id: string;
  /** 고객사(화주) — 우리에게 출고를 맡긴 주체 */
  customer: string;
  /** 거래처 — 고객사의 거래처(점포). 출고 받는 곳 */
  partner: string;
  destination: string;
  mode: ShippingMode;
  dueDate: string;
  createdAt: string;
  status: SgStatus;
  currentStep: StepKey;
  soIds: string[];
  famRequest?: FamRequest;
  dispatch: DispatchInfo;
  customerPalletizing: boolean;
  simulation?: {
    expectedPallets: number;
    composition: { pallet: number; boxes: number; weight: number }[];
  };
  actualPackage?: {
    composition: { pallet: number; boxes: number; weight: number }[];
    labelsMatched: boolean;
  };
  /** mock 시드 단계에서 이미 거래처 입고가 완료된 SG 의 입고일 (YYYY-MM-DD) */
  consigneeReceiptAt?: string;
}
