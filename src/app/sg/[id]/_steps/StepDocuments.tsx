"use client";

import { useState } from "react";
import { Card } from "@/components/Card";
import { Button } from "@/components/Button";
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
  onComplete: () => void;
}

export function StepDocuments({ sg, done, isCurrent, onComplete }: Props) {
  const [tab, setTab] = useState<"sg" | "so">("sg");
  const [invoices, setInvoices] = useState<string[]>([]);
  const [printed, setPrinted] = useState<Set<string>>(new Set());

  function issueInvoices() {
    const boxes = 12;
    const nums = Array.from({ length: boxes }, (_, i) =>
      `1234-5678-${String(9000 + i).padStart(4, "0")}`
    );
    setInvoices(nums);
    setPrinted((p) => new Set(p).add("invoice"));
  }
  function markPrinted(key: string) {
    setPrinted((p) => new Set(p).add(key));
  }

  const requiredDocs = DOC_DEFS.filter((d) =>
    d.both ||
    (d.cargoOnly && sg.mode === "화물") ||
    (d.parcelOnly && sg.mode === "택배")
  );
  const allPrinted = requiredDocs.every((d) => printed.has(d.key));

  return (
    <Card title="② 문서 출력" action={
      <div className="flex items-center gap-3">
        <span className="text-[12px] text-[var(--muted)]">
          {done ? "완료된 단계" : isCurrent ? `${printed.size}/${requiredDocs.length} 출력됨` : "대기 중"}
        </span>
        <div className="flex gap-1">
          <TabBtn active={tab === "sg"} onClick={() => setTab("sg")}>SG 기준</TabBtn>
          <TabBtn active={tab === "so"} onClick={() => setTab("so")}>SO 기준</TabBtn>
        </div>
      </div>
    }>
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          {DOC_DEFS.map((d) => {
            const visible =
              d.both ||
              (d.cargoOnly && sg.mode === "화물") ||
              (d.parcelOnly && sg.mode === "택배");
            if (!visible) return null;
            const isPrinted = printed.has(d.key);
            return (
              <div key={d.key} className={`border rounded p-3 flex items-center justify-between ${isPrinted ? "border-emerald-200 bg-emerald-50/40" : "border-[var(--border)]"}`}>
                <div>
                  <div className="text-[13px] font-medium flex items-center gap-1.5">
                    {isPrinted && <span className="text-emerald-600">✓</span>}
                    {d.label}
                  </div>
                  {d.note && <div className="text-[11px] text-[var(--muted)] mt-0.5">{d.note}</div>}
                </div>
                <div className="flex gap-1.5">
                  {d.key === "carton" && (
                    <>
                      <Button size="sm" variant="ghost" disabled={done} onClick={() => markPrinted("carton")}>업로드</Button>
                      <Button size="sm" disabled={done} onClick={() => markPrinted("carton")}>API 조회</Button>
                    </>
                  )}
                  {d.key !== "carton" && d.key !== "invoice" && (
                    <Button size="sm" disabled={done} onClick={() => markPrinted(d.key)}>
                      {isPrinted ? "재출력" : "출력"}
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {sg.mode === "택배" && (
          <ParcelInvoice invoices={invoices} issue={issueInvoices} disabled={done} />
        )}

        {sg.mode === "화물" && sg.simulation && (
          <div className="border border-[var(--border)] rounded p-3 text-[12px] text-[var(--muted)]">
            출력 전 확인 — 예상 Pallet <b className="text-[var(--text)]">{sg.simulation.expectedPallets}</b>개
            {sg.customerPalletizing ? " (고객사 지정 기준)" : " (시뮬레이션 기준)"}
          </div>
        )}

        <div className="flex justify-end pt-2 border-t border-[var(--border)]">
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
