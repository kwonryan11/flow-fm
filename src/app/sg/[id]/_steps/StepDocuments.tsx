"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/Card";
import { Button } from "@/components/Button";
import { getSosBySg } from "@/lib/mock";
import type { Sg } from "@/lib/types";

const DOC_DEFS = [
  { key: "pickticket", label: "Pickticket", both: true },
  { key: "packing", label: "Packing List", both: true },
  { key: "pallet", label: "Pallet Label", cargoOnly: true },
  { key: "carton", label: "Carton Label", both: true, note: "API 조회 또는 업로드" },
  { key: "bol", label: "BOL", cargoOnly: true },
  { key: "invoice", label: "송장", parcelOnly: true, note: "API 자동 발급" },
];

interface Props {
  sg: Sg;
  done: boolean;
  isCurrent: boolean;
  /** SO 취소·재할당으로 발행 문서가 stale 한 상태 */
  stale?: boolean;
  /** 모든 문서 재출력 완료 시 호출 */
  onMarkFresh?: () => void;
  onComplete: () => void;
}

export function StepDocuments({ sg, done, isCurrent, stale = false, onMarkFresh, onComplete }: Props) {
  const [tab, setTab] = useState<"sg" | "so">("sg");
  const [invoices, setInvoices] = useState<string[]>([]);
  const [printed, setPrinted] = useState<Set<string>>(new Set());
  // 재출력 모드: stale 상태에서 새로 출력한 문서 목록
  const [reprinted, setReprinted] = useState<Set<string>>(new Set());

  function issueInvoices() {
    const boxes = 12;
    const nums = Array.from({ length: boxes }, (_, i) =>
      `1234-5678-${String(9000 + i).padStart(4, "0")}`
    );
    setInvoices(nums);
    if (stale) setReprinted((p) => new Set(p).add("invoice"));
    else setPrinted((p) => new Set(p).add("invoice"));
  }
  function markPrinted(key: string) {
    if (stale) setReprinted((p) => new Set(p).add(key));
    else setPrinted((p) => new Set(p).add(key));
  }

  const requiredDocs = DOC_DEFS.filter((d) =>
    d.both ||
    (d.cargoOnly && sg.mode === "화물") ||
    (d.parcelOnly && sg.mode === "택배")
  );
  const allPrinted = requiredDocs.every((d) => printed.has(d.key));
  const allReprinted = requiredDocs.every((d) => reprinted.has(d.key));
  // 재출력 완료 시 자동으로 stale 플래그 해제
  useEffect(() => {
    if (stale && allReprinted && onMarkFresh) {
      onMarkFresh();
    }
  }, [stale, allReprinted, onMarkFresh]);

  return (
    <Card title="② 문서 출력" action={
      <div className="flex items-center gap-3">
        <span className="text-[12px] text-[var(--muted)]">
          {stale
            ? `재출력 ${reprinted.size}/${requiredDocs.length}`
            : done
            ? "완료된 단계"
            : isCurrent
            ? `${printed.size}/${requiredDocs.length} 출력됨`
            : "대기 중"}
        </span>
        <div className="flex gap-1">
          <TabBtn active={tab === "sg"} onClick={() => setTab("sg")}>SG 기준</TabBtn>
          <TabBtn active={tab === "so"} onClick={() => setTab("so")}>SO 기준</TabBtn>
        </div>
      </div>
    }>
      <div className="space-y-4">
        {stale && (
          <div className="border-l-[3px] border-amber-500 bg-amber-50 px-3 py-2.5 rounded">
            <div className="text-[13px] font-semibold text-amber-900">
              ⚠ 발행 문서 stale — 재출력 필요
            </div>
            <div className="text-[12px] text-amber-800 mt-0.5">
              AM 결정으로 일부 SO 가 취소되어, 기존에 발행한 문서가 더 이상 유효하지 않습니다.
              남은 SO 기준으로 모든 문서를 다시 출력하세요. ({reprinted.size}/{requiredDocs.length}
              건 재출력됨)
            </div>
          </div>
        )}

        <div className="text-[12px] text-[var(--muted)]">
          {tab === "sg"
            ? "SG 단위로 통합된 문서를 한 번에 출력합니다. (이마트 김포물류 등 SG 전체에 1세트)"
            : "SO 단위로 분리된 문서를 출력합니다. (각 거래처/주문별 별도 출력 필요 시)"}
        </div>

        {tab === "sg" ? (
          <>
            <div className="grid grid-cols-2 gap-3">
              {DOC_DEFS.map((d) => {
                const visible =
                  d.both ||
                  (d.cargoOnly && sg.mode === "화물") ||
                  (d.parcelOnly && sg.mode === "택배");
                if (!visible) return null;
                const isPrinted = printed.has(d.key);
                const isReprinted = reprinted.has(d.key);
                const isDisabled = stale ? false : done; // stale 시 done 이어도 다시 출력 가능
                // 카드 톤: stale 모드면 재출력 진행 표시 우선
                const cardTone = stale
                  ? isReprinted
                    ? "border-emerald-200 bg-emerald-50/40"
                    : "border-amber-300 bg-amber-50/40"
                  : isPrinted
                  ? "border-emerald-200 bg-emerald-50/40"
                  : "border-[var(--border)]";
                return (
                  <div key={d.key} className={`border rounded p-3 flex items-center justify-between ${cardTone}`}>
                    <div>
                      <div className="text-[13px] font-medium flex items-center gap-1.5">
                        {stale && isReprinted && <span className="text-emerald-600">✓</span>}
                        {!stale && isPrinted && <span className="text-emerald-600">✓</span>}
                        {stale && !isReprinted && <span className="text-amber-700">⚠</span>}
                        {d.label}
                      </div>
                      {d.note && <div className="text-[11px] text-[var(--muted)] mt-0.5">{d.note}</div>}
                    </div>
                    <div className="flex gap-1.5">
                      {d.key === "carton" && (
                        <>
                          <Button size="sm" variant="ghost" disabled={isDisabled} onClick={() => markPrinted("carton")}>업로드</Button>
                          <Button size="sm" disabled={isDisabled} onClick={() => markPrinted("carton")}>
                            {stale ? "재발행" : "API 조회"}
                          </Button>
                        </>
                      )}
                      {d.key !== "carton" && d.key !== "invoice" && (
                        <Button size="sm" disabled={isDisabled} onClick={() => markPrinted(d.key)}>
                          {stale
                            ? isReprinted ? "다시 출력" : "재출력"
                            : isPrinted ? "재출력" : "출력"}
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {sg.mode === "택배" && (
              <ParcelInvoice invoices={invoices} issue={issueInvoices} disabled={stale ? false : done} />
            )}

            {sg.mode === "화물" && sg.simulation && (
              <div className="border border-[var(--border)] rounded p-3 text-[12px] text-[var(--muted)]">
                출력 전 확인 — 예상 Pallet <b className="text-[var(--text)]">{sg.simulation.expectedPallets}</b>개
                {sg.customerPalletizing ? " (고객사 지정 기준)" : " (시뮬레이션 기준)"}
              </div>
            )}
          </>
        ) : (
          /* SO 기준 */
          <SoDocTable sg={sg} done={done} />
        )}

        <div className="flex justify-end pt-2 border-t border-[var(--border)]">
          {stale ? (
            <Button variant="primary" disabled>
              {allReprinted
                ? "✓ 재출력 완료 — 다음 단계로 자유롭게 이동"
                : `재출력 진행 중 (${reprinted.size}/${requiredDocs.length})`}
            </Button>
          ) : (
            <Button
              variant="primary"
              disabled={done || !allPrinted}
              onClick={onComplete}
            >
              {done
                ? "✓ 문서 출력 완료"
                : allPrinted
                ? "문서 출력 완료 → 검수 단계로"
                : `문서 출력 완료 (${printed.size}/${requiredDocs.length})`}
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
}

function ParcelInvoice({ invoices, issue, disabled }: { invoices: string[]; issue: () => void; disabled: boolean }) {
  return (
    <div className="border border-[var(--border)] rounded p-3 bg-[var(--bg)]">
      <div className="text-[13px] font-medium mb-2">송장 발행 (택배)</div>
      <div className="flex items-center gap-3 mb-3">
        <label className="text-[12px] flex items-center gap-1.5">
          무게(kg)
          <input className="h-7 w-20 border border-[var(--border)] rounded px-2 text-[12px]" placeholder="선택" disabled={disabled} />
        </label>
        <label className="text-[12px] flex items-center gap-1.5">
          부피(cm³)
          <input className="h-7 w-24 border border-[var(--border)] rounded px-2 text-[12px]" placeholder="선택" disabled={disabled} />
        </label>
        <Button size="sm" variant="primary" onClick={issue} disabled={disabled || invoices.length > 0}>
          {invoices.length > 0 ? "발행됨" : "박스 수량만큼 송장 발행"}
        </Button>
      </div>
      {invoices.length > 0 && (
        <div className="bg-white border border-[var(--border)] rounded p-2 text-[12px]">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[var(--muted)]">발행 송장 {invoices.length}건</span>
            <Button size="sm">전체 출력</Button>
          </div>
          <div className="grid grid-cols-3 gap-1 max-h-32 overflow-y-auto">
            {invoices.map((n) => (
              <div key={n} className="tabular-nums text-[11px] text-[var(--muted)]">{n}</div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function SoDocTable({ sg, done }: { sg: Sg; done: boolean }) {
  const sos = getSosBySg(sg.id);
  return (
    <div className="border border-[var(--border)] rounded overflow-hidden">
      <table className="w-full text-[13px]">
        <thead className="bg-[var(--bg)] text-[12px] text-[var(--muted)]">
          <tr className="text-left">
            <th className="px-3 py-2 font-medium">SO</th>
            <th className="px-3 py-2 font-medium">거래처</th>
            <th className="px-3 py-2 font-medium text-right">수량</th>
            <th className="px-3 py-2 font-medium text-right w-[280px]">출력</th>
          </tr>
        </thead>
        <tbody>
          {sos.map((so) => (
            <tr key={so.id} className="border-t border-[var(--border)]">
              <td className="px-3 py-2 text-[var(--primary)] font-medium">{so.id}</td>
              <td className="px-3 py-2">{so.partner}</td>
              <td className="px-3 py-2 text-right text-[12px] tabular-nums">
                {so.itemQty.toLocaleString()} ea · {so.boxQty} CT
                {so.palletQty > 0 && ` · ${so.palletQty} PL`}
              </td>
              <td className="px-3 py-2 text-right">
                <div className="inline-flex gap-1.5">
                  <Button size="sm" variant="ghost" disabled={done}>Pick</Button>
                  <Button size="sm" variant="ghost" disabled={done}>Packing</Button>
                  {sg.mode === "화물" && (
                    <Button size="sm" variant="ghost" disabled={done}>Pallet</Button>
                  )}
                  <Button size="sm" disabled={done}>전체</Button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="px-3 py-2 bg-[var(--bg)] text-[11px] text-[var(--muted)] border-t border-[var(--border)]">
        SO 기준 출력은 보조 출력이며, 다음 단계 진입은 SG 기준 출력이 완료되어야 합니다.
      </div>
    </div>
  );
}

function TabBtn({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={`h-7 px-2.5 rounded text-[12px] border ${
        active ? "bg-blue-50 text-blue-700 border-blue-200" : "bg-white text-[var(--text)] border-[var(--border)]"
      }`}
    >
      {children}
    </button>
  );
}
