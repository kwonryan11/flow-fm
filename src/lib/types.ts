export type ShippingMode = "화물" | "택배";

export type SgStatus =
  | "작업대기"
  | "작업중"
  | "작업완료"
  | "출고완료"
  | "보류"
  | "오류"
  | "취소";

export type SoStatus =
  | "작업대기"
  | "작업시작"
  | "Picked"
  | "작업완료"
  | "출고완료"
  | "보류"
  | "오류"
  | "취소";

export type DispatchStatus = "Not Started" | "Completed" | "Delayed";

export type StepKey =
  | "assign"
  | "documents"
  | "inspect"
  | "package"
  | "dispatch"
  | "ship";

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
  partner: string;
  destination: string;
  mode: ShippingMode;
  dueDate: string;
  status: SoStatus;
  itemQty: number;
  boxQty: number;
  palletQty: number;
  flaggedReason?: string;
  exception?: {
    reason: string;
    at: string;
    by: string;
    onHold?: { at: string; by: string; reason: string };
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

export interface DispatchInfo {
  status: DispatchStatus;
  assignee: "고객사" | "AM" | "FM" | null;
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
}
