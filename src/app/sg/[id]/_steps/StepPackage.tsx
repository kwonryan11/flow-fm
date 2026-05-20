"use client";

import { useState } from "react";
import { Card } from "@/components/Card";
import { Button } from "@/components/Button";
import type { Sg } from "@/lib/types";

interface Props {
  sg: Sg;
  done: boolean;
  isCurrent: boolean;
  onComplete: () => void;
}

export function StepPackage({ sg, done, isCurrent, onComplete }: Props) {
  const [tab, setTab] = useState<"sg" | "so">("sg");

  const base = sg.simulation?.composition ?? [];
  const actual = base.map((c) => ({
    pallet: c.pallet,
    boxes: c.boxes + (c.pallet === 2 ? -2 : c.pallet === 3 ? 2 : 0),
    weight: c.weight + (c.pallet === 2 ? -30 : c.pallet === 3 ? 30 : 0),
  }));

  const baseLabel = sg.customerPalletizing ? "고객사 지정 기준" : "시뮬레이션 결과";

  return (
    <Card title="④ 패키지 확정" action={
      <div className="flex items-center gap-3">
        <span className="text-[12px] text-[var(--muted)]">
          {done ? "완료된 단계" : isCurrent ? "지금 해야 할 작업" : "대기 중"}
        </span>
        <div className="flex gap-1">
          <TabBtn active={tab === "sg"} onClick={() => setTab("sg")}>SG 기준</TabBtn>
          <TabBtn active={tab === "so"} onClick={() => setTab("so")}>SO 기준</TabBtn>
        </div>
      </div>
    }>
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-[12px]">
          <span className="px-2 py-1 rounded bg-emerald-50 text-emerald-700">라벨 매칭 일치 24/24</span>
          <span className="text-[var(--muted)]">패키지 확정 시 라벨 매칭 상태가 함께 기록됩니다.</span>
        </div>

        {base.length > 0 ? (
          <table className="w-full text-[13px] border border-[var(--border)] rounded overflow-hidden">
            <thead className="bg-[var(--bg)] text-[12px] text-[var(--muted)]">
              <tr className="text-left">
                <th className="px-3 py-2 font-medium">Pallet</th>
                <th className="px-3 py-2 font-medium text-right" colSpan={2}>{baseLabel}</th>
                <th className="px-3 py-2 font-medium text-right" colSpan={2}>실제</th>
                <th className="px-3 py-2 font-medium text-right">Δ Box / Δ kg</th>
              </tr>
              <tr className="text-left text-[11px] text-[var(--muted)]">
                <th className="px-3 pb-2"></th>
                <th className="px-3 pb-2 font-normal text-right">Box</th>
                <th className="px-3 pb-2 font-normal text-right">중량</th>
                <th className="px-3 pb-2 font-normal text-right">Box</th>
                <th className="px-3 pb-2 font-normal text-right">중량</th>
                <th className="px-3 pb-2"></th>
              </tr>
            </thead>
            <tbody>
              {base.map((c, i) => {
                const a = actual[i];
                const dBox = a.boxes - c.boxes;
                const dW = a.weight - c.weight;
                return (
                  <tr key={c.pallet} className="border-t border-[var(--border)]">
                    <td className="px-3 py-2">#{c.pallet}</td>
                    <td className="px-3 py-2 text-right tabular-nums text-[var(--muted)]">{c.boxes}</td>
                    <td className="px-3 py-2 text-right tabular-nums text-[var(--muted)]">{c.weight}</td>
                    <td className="px-3 py-2 text-right tabular-nums">{a.boxes}</td>
                    <td className="px-3 py-2 text-right tabular-nums">{a.weight}</td>
                    <td className={`px-3 py-2 text-right tabular-nums ${dBox === 0 && dW === 0 ? "text-[var(--muted)]" : "text-amber-700 font-medium"}`}>
                      {dBox === 0 ? "0" : (dBox > 0 ? `+${dBox}` : dBox)} / {dW === 0 ? "0" : (dW > 0 ? `+${dW}` : dW)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        ) : (
          <div className="text-[12px] text-[var(--muted)] border border-dashed border-[var(--border)] rounded p-3">
            패키지 비교 기준이 없습니다. (택배 SG)
          </div>
        )}

        <div className="flex justify-end">
          <Button variant="primary" disabled={done} onClick={onComplete}>
            {done ? "✓ 패키지 확정 완료" : "패키지 확정 → 배차 단계로"}
          </Button>
        </div>
      </div>
    </Card>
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
