"use client";

import Link from "next/link";
import { Card } from "@/components/Card";
import { Button } from "@/components/Button";
import { StatusBadge } from "@/components/StatusBadge";
import type { Sg, So } from "@/lib/types";

interface Props {
  sg: Sg;
  sos: So[];
  done: boolean;
  isCurrent: boolean;
  blocked: boolean;
  onComplete: () => void;
}

export function StepInspect({ sos, done, isCurrent, blocked, onComplete }: Props) {
  return (
    <Card title="③ 검수" action={
      <div className="text-[12px] text-[var(--muted)]">
        {done ? "완료된 단계" : isCurrent ? "SO 행을 클릭해 상세 검수" : "대기 중"}
      </div>
    }>
      <div className="space-y-3">
        <div className="text-[12px] text-[var(--muted)]">
          피킹 수량·누락·구성·실재고를 SO별로 확인합니다. 이상이 있으면 Exception → 필요 시 On Hold.
        </div>
        <table className="w-full text-[13px] border border-[var(--border)] rounded overflow-hidden">
          <thead className="bg-[var(--bg)] text-[12px] text-[var(--muted)]">
            <tr className="text-left">
              <th className="px-3 py-2 font-medium">SO</th>
              <th className="px-3 py-2 font-medium text-right">주문</th>
              <th className="px-3 py-2 font-medium text-right">피킹</th>
              <th className="px-3 py-2 font-medium text-right">차이</th>
              <th className="px-3 py-2 font-medium">상태</th>
              <th className="px-3 py-2 font-medium w-[100px]"></th>
            </tr>
          </thead>
          <tbody>
            {sos.map((so) => {
              const ordered = so.items.reduce((a, b) => a + b.orderedQty, 0);
              const picked = so.items.reduce((a, b) => a + b.pickedQty, 0);
              const diff = picked - ordered;
              return (
                <tr key={so.id} className="border-t border-[var(--border)]">
                  <td className="px-3 py-2 text-[var(--primary)] font-medium">{so.id}</td>
                  <td className="px-3 py-2 text-right tabular-nums">{ordered}</td>
                  <td className="px-3 py-2 text-right tabular-nums">{picked}</td>
                  <td className={`px-3 py-2 text-right tabular-nums ${diff === 0 ? "text-[var(--muted)]" : "text-red-600 font-medium"}`}>
                    {diff === 0 ? "0" : diff}
                  </td>
                  <td className="px-3 py-2"><StatusBadge status={so.status} size="sm" /></td>
                  <td className="px-3 py-2 text-right">
                    <Link href={`/so/${so.id}`}>
                      <Button size="sm">검수</Button>
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {blocked && (
          <div className="border-l-[3px] border-amber-500 bg-amber-50 px-3 py-2.5 rounded">
            <div className="text-[12px] font-medium text-amber-800">
              보류·오류 SO가 포함되어 다음 단계로 진행할 수 없습니다.
            </div>
            <div className="text-[11px] text-amber-700 mt-0.5">
              보류 관리 화면 또는 SO 상세에서 해결한 후 다시 진행하세요.
            </div>
          </div>
        )}

        <div className="flex justify-end pt-2 border-t border-[var(--border)]">
          <Button
            variant="primary"
            disabled={done || blocked}
            onClick={onComplete}
          >
            {done ? "✓ 검수 완료" : "전체 검수 완료 → 패키지 확정으로"}
          </Button>
        </div>
      </div>
    </Card>
  );
}
