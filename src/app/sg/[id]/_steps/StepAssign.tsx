"use client";

import { useState } from "react";
import { Card } from "@/components/Card";
import { Button } from "@/components/Button";
import type { Sg, So } from "@/lib/types";
import { StatusBadge } from "@/components/StatusBadge";

interface Props {
  sg: Sg;
  sos: So[];
  done: boolean;
  isCurrent: boolean;
  onComplete: () => void;
}

export function StepAssign({ sg, sos, done, isCurrent, onComplete }: Props) {
  const [simRun, setSimRun] = useState(!!sg.simulation);
  const showSim = sg.mode === "화물" && !sg.customerPalletizing;

  return (
    <Card
      title="① 작업 배정"
      action={
        <div className="text-[12px] text-[var(--muted)]">
          {done ? "완료된 단계" : isCurrent ? "지금 해야 할 작업" : "대기 중"}
        </div>
      }
    >
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <InfoBox
            label="고객사 지정 팔레타이징"
            value={sg.customerPalletizing ? "있음" : "없음"}
            tone={sg.customerPalletizing ? "info" : "muted"}
          />
          <InfoBox
            label="Carton Label 사전 전달"
            value={sg.id === "SG-1046" ? "미수신" : "수신 완료"}
            tone={sg.id === "SG-1046" ? "danger" : "ok"}
          />
        </div>

        {sg.mode === "택배" && (
          <div className="text-[12px] text-[var(--muted)] bg-[var(--bg)] rounded p-2.5 border border-dashed border-[var(--border)]">
            택배 운송이므로 Palletize 시뮬레이션 단계는 표시되지 않습니다.
          </div>
        )}

        {showSim && (
          <div className="border border-[var(--border)] rounded p-3 bg-[var(--bg)]">
            <div className="flex items-center justify-between mb-2">
              <div className="text-[13px] font-medium">Palletize 시뮬레이션</div>
              <Button size="sm" variant={simRun ? "secondary" : "primary"} onClick={() => setSimRun(true)} disabled={done}>
                {simRun ? "재실행" : "시뮬레이션 실행"}
              </Button>
            </div>
            {!simRun && (
              <div className="text-[12px] text-[var(--muted)]">
                시뮬레이션 미실행. 실행 후 예상 Pallet 구성을 확인할 수 있습니다.
              </div>
            )}
            {simRun && sg.simulation && (
              <div>
                <div className="text-[12px] text-[var(--muted)] mb-1.5">
                  예상 Pallet 수 <b className="text-[var(--text)]">{sg.simulation.expectedPallets}</b>
                </div>
                <table className="w-full text-[12px]">
                  <thead className="text-[var(--muted)]">
                    <tr className="text-left">
                      <th className="py-1.5 font-normal">Pallet</th>
                      <th className="py-1.5 font-normal text-right">Boxes</th>
                      <th className="py-1.5 font-normal text-right">중량(kg)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sg.simulation.composition.map((c) => (
                      <tr key={c.pallet} className="border-t border-[var(--border)]">
                        <td className="py-1.5">#{c.pallet}</td>
                        <td className="py-1.5 text-right tabular-nums">{c.boxes}</td>
                        <td className="py-1.5 text-right tabular-nums">{c.weight}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        <div>
          <div className="text-[13px] font-medium mb-2">작업 단위 / 작업자 배정</div>
          <table className="w-full text-[13px] border border-[var(--border)] rounded overflow-hidden">
            <thead className="bg-[var(--bg)] text-[12px] text-[var(--muted)]">
              <tr className="text-left">
                <th className="px-3 py-2 font-medium">SO</th>
                <th className="px-3 py-2 font-medium">수량</th>
                <th className="px-3 py-2 font-medium">현재 상태</th>
                <th className="px-3 py-2 font-medium w-[180px]">담당 작업자</th>
              </tr>
            </thead>
            <tbody>
              {sos.map((so) => (
                <tr key={so.id} className="border-t border-[var(--border)]">
                  <td className="px-3 py-2 text-[var(--primary)]">{so.id}</td>
                  <td className="px-3 py-2 text-[12px]">Item {so.itemQty} · Box {so.boxQty}</td>
                  <td className="px-3 py-2"><StatusBadge status={so.status} size="sm" /></td>
                  <td className="px-3 py-2">
                    <select className="h-7 text-[12px] border border-[var(--border)] rounded px-1.5 w-full" disabled={done}>
                      <option>이도윤</option>
                      <option>최지안</option>
                      <option>윤하준</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex justify-end gap-2 pt-1">
          <Button variant="ghost" disabled={done}>임시저장</Button>
          <Button
            variant="primary"
            disabled={done || (showSim && !simRun)}
            onClick={onComplete}
          >
            {done ? "✓ 배정 확정 완료 · Pickticket 생성됨" : "배정 확정 → Pickticket 생성"}
          </Button>
        </div>
      </div>
    </Card>
  );
}

function InfoBox({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone: "ok" | "info" | "muted" | "danger";
}) {
  const tones: Record<typeof tone, string> = {
    ok: "border-emerald-200 bg-emerald-50 text-emerald-700",
    info: "border-blue-200 bg-blue-50 text-blue-700",
    muted: "border-[var(--border)] bg-[var(--bg)] text-[var(--muted)]",
    danger: "border-red-200 bg-red-50 text-red-700",
  };
  return (
    <div className={`border rounded px-3 py-2.5 ${tones[tone]}`}>
      <div className="text-[11px]">{label}</div>
      <div className="text-[14px] font-semibold mt-0.5">{value}</div>
    </div>
  );
}
