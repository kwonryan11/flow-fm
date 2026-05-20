"use client";

import { useState } from "react";
import { Card } from "@/components/Card";
import { Button } from "@/components/Button";
import { StatusBadge } from "@/components/StatusBadge";
import type { Sg } from "@/lib/types";

interface Props {
  sg: Sg;
  done: boolean;
  isCurrent: boolean;
  onComplete: () => void;
}

export function StepDispatch({ sg, done, isCurrent, onComplete }: Props) {
  const [assignee, setAssignee] = useState<"고객사" | "AM" | "FM">(sg.dispatch.assignee ?? "FM");
  const dispatchStatus = done ? "Completed" : sg.dispatch.status;

  return (
    <div className="space-y-5">
      <Card title="⑤ 배차 정보 입력" action={
        <div className="flex items-center gap-3">
          <span className="text-[12px] text-[var(--muted)]">
            {done ? "완료된 단계" : isCurrent ? "지금 해야 할 작업" : "대기 중"}
          </span>
          <StatusBadge status={dispatchStatus} />
        </div>
      }>
        <div className="space-y-4">
          <div className="text-[12px] text-[var(--muted)]">
            배차는 패킹·상차 준비와 병렬로 진행할 수 있습니다. 메인 작업 상태와는 별도로 관리됩니다.
          </div>

          <div>
            <div className="text-[12px] text-[var(--muted)]">배차 주체</div>
            <div className="flex gap-1.5 mt-1.5">
              {(["고객사", "AM", "FM"] as const).map((a) => (
                <button
                  key={a}
                  onClick={() => setAssignee(a)}
                  disabled={done}
                  className={`h-8 px-3 rounded text-[12px] border ${
                    assignee === a
                      ? "bg-blue-50 text-blue-700 border-blue-200"
                      : "bg-white text-[var(--text)] border-[var(--border)]"
                  } disabled:opacity-50`}
                >
                  {a}
                </button>
              ))}
            </div>
          </div>

          {assignee === "FM" && (
            <div className="grid grid-cols-2 gap-3">
              <Field label="차량 종류"><input className={inputCls} defaultValue={sg.dispatch.vehicle ?? ""} placeholder="예: 11톤 윙바디" disabled={done} /></Field>
              <Field label="차량 번호"><input className={inputCls} defaultValue={sg.dispatch.plate ?? ""} placeholder="12가3456" disabled={done} /></Field>
              <Field label="기사명"><input className={inputCls} defaultValue={sg.dispatch.driver ?? ""} placeholder="이름" disabled={done} /></Field>
              <Field label="기사 연락처"><input className={inputCls} defaultValue={sg.dispatch.driverPhone ?? ""} placeholder="010-0000-0000" disabled={done} /></Field>
              <Field label="상차 예정 시각"><input className={inputCls} defaultValue={sg.dispatch.loadAt ?? ""} placeholder="2026-05-20 14:00" disabled={done} /></Field>
              <Field label="외부 참조값"><input className={inputCls} defaultValue={sg.dispatch.externalRef ?? ""} placeholder="거래처 배차번호 등" disabled={done} /></Field>
              <div className="col-span-2">
                <Field label="배차 메모">
                  <textarea className={`${inputCls} h-16 py-1.5`} defaultValue={sg.dispatch.memo ?? ""} placeholder="특이사항" disabled={done} />
                </Field>
              </div>
            </div>
          )}

          {assignee !== "FM" && (
            <div className="border border-[var(--border)] rounded p-3 bg-[var(--bg)]">
              <div className="text-[13px] font-medium mb-2">{assignee} 배차 요청 토스</div>
              <div className="text-[12px] text-[var(--muted)] mb-3">
                확정 수량, 착지, 출고일, 예상 Pallet/Carton 수, 특이사항, 사전 배차 여부가 함께 전달됩니다.
              </div>
              <div className="grid grid-cols-3 gap-2 text-[12px] mb-3">
                <Mini label="착지" value={sg.destination} />
                <Mini label="출고일" value={sg.dueDate} />
                <Mini label="예상 Pallet" value={String(sg.simulation?.expectedPallets ?? "-")} />
              </div>
              <div className="flex gap-2">
                <Button variant="primary" size="sm" disabled={done}>배차 요청 토스</Button>
                <Button size="sm" disabled={done}>사전 배차 연결</Button>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between pt-2 border-t border-[var(--border)]">
            <div className="text-[12px] text-[var(--muted)]">
              {done ? "Completed 이후 수정 시 변경 이력이 저장됩니다." : "Completed 전까지 자유롭게 수정 가능합니다."}
            </div>
            <div className="flex gap-2">
              {sg.mode === "화물" && (
                <Button disabled={!done}>BOL 출력</Button>
              )}
              <Button variant="primary" disabled={done} onClick={onComplete}>
                {done ? "✓ 배차 완료" : "배차 완료 처리 → 출고완료 단계로"}
              </Button>
            </div>
          </div>
        </div>
      </Card>

      <Card title="배차 변경 이력">
        <div className="text-[12px] text-[var(--muted)]">
          아직 기록된 변경 이력이 없습니다. Completed 이후 변경 시 변경자·시각·항목·전후값·사유가 기록됩니다.
        </div>
      </Card>
    </div>
  );
}

const inputCls = "w-full h-8 px-2.5 text-[12px] border border-[var(--border)] rounded outline-none focus:border-[var(--primary)] disabled:bg-slate-50 disabled:text-slate-500";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <div className="text-[11px] text-[var(--muted)] mb-1">{label}</div>
      {children}
    </label>
  );
}
function Mini({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-white border border-[var(--border)] rounded px-2 py-1.5">
      <div className="text-[11px] text-[var(--muted)]">{label}</div>
      <div className="text-[12px] font-medium">{value}</div>
    </div>
  );
}
