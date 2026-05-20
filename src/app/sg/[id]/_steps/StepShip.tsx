"use client";

import { useState } from "react";
import { Card } from "@/components/Card";
import { Button } from "@/components/Button";
import { Modal } from "@/components/Modal";
import { StatusBadge } from "@/components/StatusBadge";
import type { Sg, So } from "@/lib/types";

interface Props {
  sg: Sg;
  sos: So[];
  done: boolean;
  isCurrent: boolean;
  onComplete: () => void;
}

export function StepShip({ sg, sos, done, isCurrent, onComplete }: Props) {
  const [showConfirm, setShowConfirm] = useState(false);
  const hasBlocker = sos.some((s) => s.status === "보류" || s.status === "오류");

  return (
    <Card title="⑥ 출고완료 승인" action={
      <div className="text-[12px] text-[var(--muted)]">
        {done ? "완료된 단계" : isCurrent ? "마지막 단계" : "대기 중"}
      </div>
    }>
      <div className="space-y-4">
        <div className="border border-[var(--border)] rounded overflow-hidden">
          <table className="w-full text-[13px]">
            <thead className="bg-[var(--bg)] text-[12px] text-[var(--muted)]">
              <tr className="text-left">
                <th className="px-3 py-2 font-medium">SO</th>
                <th className="px-3 py-2 font-medium">현재 상태</th>
                <th className="px-3 py-2 font-medium">메모</th>
              </tr>
            </thead>
            <tbody>
              {sos.map((so) => (
                <tr key={so.id} className="border-t border-[var(--border)]">
                  <td className="px-3 py-2 text-[var(--primary)]">{so.id}</td>
                  <td className="px-3 py-2"><StatusBadge status={so.status} size="sm" /></td>
                  <td className="px-3 py-2 text-[12px] text-[var(--muted)]">
                    {so.flaggedReason ?? "-"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {hasBlocker && (
          <div className="border-l-[3px] border-red-500 bg-red-50 px-3 py-2.5 rounded">
            <div className="text-[12px] font-medium text-red-800">
              보류·오류 상태의 SO가 포함되어 있어 출고완료 승인 버튼이 비활성됩니다.
            </div>
            <div className="text-[11px] text-red-700 mt-0.5">
              모든 SO가 작업완료 상태가 되어야 출고완료 승인이 가능합니다.
            </div>
          </div>
        )}

        <div className="flex justify-end">
          <Button
            variant="primary"
            disabled={hasBlocker || done}
            onClick={() => setShowConfirm(true)}
          >
            {done ? "✓ 출고완료 승인됨" : "출고완료 승인"}
          </Button>
        </div>
      </div>

      <Modal
        open={showConfirm}
        title="출고완료 승인"
        onClose={() => setShowConfirm(false)}
        footer={
          <>
            <Button onClick={() => setShowConfirm(false)}>취소</Button>
            <Button
              variant="primary"
              onClick={() => {
                onComplete();
                setShowConfirm(false);
              }}
            >
              승인
            </Button>
          </>
        }
      >
        <div className="space-y-2">
          <div className="flex justify-between"><span className="text-[var(--muted)]">SG ID</span><span className="font-medium">{sg.id}</span></div>
          <div className="flex justify-between"><span className="text-[var(--muted)]">포함 SO</span><span className="font-medium">{sos.length}건</span></div>
          <div className="flex justify-between"><span className="text-[var(--muted)]">출고일</span><span className="font-medium">{sg.dueDate}</span></div>
          <div className="mt-3 text-[12px] text-amber-700 bg-amber-50 border border-amber-200 rounded p-2">
            승인 후에는 출고완료 상태로 고정되며, 되돌릴 수 없습니다.
          </div>
        </div>
      </Modal>
    </Card>
  );
}
