"use client";

import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { sgs as initialSgs, sos as initialSos } from "./mock";
import type { DispatchStatus, SgStatus, SoStatus, StepKey } from "./types";

interface SgRuntime {
  status: SgStatus;
  currentStep: StepKey;
  dispatchStatus: DispatchStatus;
  simulationDone: boolean;
  /** SO 취소·재할당 등으로 발행 문서가 stale 한 상태. FM 이 재출력하면 false. */
  documentsStale?: boolean;
  /** 패키지 확정 단계에서 업로드한 사진/증빙 파일 이름들 (선택) */
  packageEvidence?: string[];
  /** 거래처 입고 확인 단계에서 업로드한 인수증·사진 등 (선택) */
  consigneeReceiptEvidence?: string[];
  /** 거래처 입고 완료 처리된 일시 (YYYY-MM-DD) — 날짜 필터링용 */
  consigneeReceiptAt?: string;
}

/** SG 의 currentStep 기준 정상 진행 상태로 환원 (보류 해제 시 사용) */
export function deriveSgStatusFromStep(step: StepKey): SgStatus {
  switch (step) {
    case "assign":
    case "documents":
      return "작업대기";
    case "inspect":
    case "package":
    case "dispatch":
      return "작업중";
    case "ship":
      return "작업완료";
    case "consigneeReceipt":
      return "출고완료";
    default:
      return "작업대기";
  }
}

/** 문서가 이미 발행된 단계 (재출력 알림 대상) */
export const POST_DOCUMENT_STEPS: ReadonlySet<StepKey> = new Set([
  "inspect",
  "package",
  "dispatch",
  "ship",
  "consigneeReceipt",
]);

export type AmDecisionType = "resume" | "cancel" | "defer";

export interface AmDecision {
  type: AmDecisionType;
  reason: string;
  at: string;
  by: string;
}

interface SoRuntime {
  status: SoStatus;
  picked: Record<string, number>;
  checks: { missing: boolean; composition: boolean; realStock: boolean };
  /** cascadeFromSoId 가 있으면 같은 PO 의 다른 SO On Hold 로 인한 연쇄 보류 */
  onHold: { reason: string; at: string; by: string; cascadeFromSoId?: string } | null;
  amDecision?: AmDecision | null;
  /** AM 이 재개 시 PO 수량을 수정한 경우 SKU → 새로운 orderedQty */
  itemOverrides?: Record<string, number>;
}

interface Store {
  sg: Record<string, SgRuntime>;
  so: Record<string, SoRuntime>;
}

function initialStore(): Store {
  return {
    sg: Object.fromEntries(
      initialSgs.map((sg) => [
        sg.id,
        {
          status: sg.status,
          currentStep: sg.currentStep,
          dispatchStatus: sg.dispatch.status,
          simulationDone: !!sg.simulation,
          ...(sg.consigneeReceiptAt ? { consigneeReceiptAt: sg.consigneeReceiptAt } : {}),
        } as SgRuntime,
      ])
    ),
    so: Object.fromEntries(
      initialSos.map((so) => [
        so.id,
        {
          status: so.status,
          // 피킹 기본값: 이미 picked 가 기록된 경우 그 값, 아니면 주문값 prefill
          picked: Object.fromEntries(
            so.items.map((it) => [it.sku, it.pickedQty > 0 ? it.pickedQty : it.orderedQty])
          ),
          checks: { missing: false, composition: false, realStock: false },
          onHold: so.onHold
            ? { reason: so.onHold.reason, at: so.onHold.at, by: so.onHold.by }
            : null,
        } as SoRuntime,
      ])
    ),
  };
}

interface Ctx {
  store: Store;
  hydrated: boolean;
  setSg: (id: string, patch: Partial<SgRuntime>) => void;
  setSo: (id: string, patch: Partial<SoRuntime>) => void;
  reset: () => void;
}

const StoreCtx = createContext<Ctx | null>(null);

const LS_KEY = "flow-fm-state-v2";

export function StoreProvider({ children }: { children: ReactNode }) {
  const [store, setStore] = useState<Store>(initialStore);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(LS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<Store>;
        setStore((cur) => ({
          sg: { ...cur.sg, ...(parsed.sg ?? {}) },
          so: { ...cur.so, ...(parsed.so ?? {}) },
        }));
      }
    } catch {
      /* ignore */
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(LS_KEY, JSON.stringify(store));
    } catch {
      /* ignore */
    }
  }, [store, hydrated]);

  const setSg = useCallback((id: string, patch: Partial<SgRuntime>) => {
    setStore((s) => ({
      ...s,
      sg: { ...s.sg, [id]: { ...s.sg[id], ...patch } },
    }));
  }, []);

  const setSo = useCallback((id: string, patch: Partial<SoRuntime>) => {
    setStore((s) => ({
      ...s,
      so: { ...s.so, [id]: { ...s.so[id], ...patch } },
    }));
  }, []);

  const reset = useCallback(() => {
    const fresh = initialStore();
    setStore(fresh);
    try {
      localStorage.removeItem(LS_KEY);
    } catch {
      /* ignore */
    }
  }, []);

  return (
    <StoreCtx.Provider value={{ store, hydrated, setSg, setSo, reset }}>
      {children}
    </StoreCtx.Provider>
  );
}

function useStoreCtx(): Ctx {
  const ctx = useContext(StoreCtx);
  if (!ctx) throw new Error("StoreProvider 가 마운트되지 않았습니다.");
  return ctx;
}

export function useSgRuntime(id: string) {
  const ctx = useStoreCtx();
  const state = ctx.store.sg[id];
  return {
    state,
    hydrated: ctx.hydrated,
    update: (patch: Partial<SgRuntime>) => ctx.setSg(id, patch),
  };
}

export function useSoRuntime(id: string) {
  const ctx = useStoreCtx();
  const state = ctx.store.so[id];
  return {
    state,
    hydrated: ctx.hydrated,
    update: (patch: Partial<SoRuntime>) => ctx.setSo(id, patch),
  };
}

/** 임의 SO 를 업데이트할 수 있는 hook (현재 페이지 외 SO 도 가능). */
export function useUpdateSo() {
  const ctx = useStoreCtx();
  return ctx.setSo;
}

/** 임의 SG 를 업데이트할 수 있는 hook. */
export function useUpdateSg() {
  const ctx = useStoreCtx();
  return ctx.setSg;
}

export function useAllSgRuntime() {
  return useStoreCtx().store.sg;
}
export function useAllSoRuntime() {
  return useStoreCtx().store.so;
}

export function useResetStore() {
  return useStoreCtx().reset;
}
