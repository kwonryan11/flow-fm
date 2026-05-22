"use client";

import type { SgStatus } from "@/lib/types";

const STATUS_FLOW: { key: SgStatus; label: string }[] = [
  { key: "작업대기", label: "작업 대기" },
  { key: "작업중",   label: "작업 중" },
  { key: "작업완료", label: "작업 완료" },
  { key: "출고완료", label: "출고 완료" },
];

type NodeState = "done" | "current" | "pending";

function getStepState(stepKey: SgStatus, currentStatus: SgStatus): NodeState {
  const order: SgStatus[] = ["작업대기", "작업중", "작업완료", "출고완료"];
  const stepIdx    = order.indexOf(stepKey);
  const currentIdx = order.indexOf(currentStatus);

  if (stepIdx < currentIdx) return "done";
  if (stepIdx === currentIdx) return "current";
  return "pending";
}

export function StatusStepper({
  status,
  isFlagged = false,
}: {
  status: SgStatus;
  isFlagged?: boolean;
}) {
  // 보류·취소: 진행이 멈춘 시점을 보여주기 위해 "작업중"으로 매핑
  const displayStatus: SgStatus =
    status === "보류" || status === "취소" ? "작업중" : status;

  const allDone = displayStatus === "출고완료";

  return (
    <div className="bg-white border border-[var(--border)] rounded-md px-6 py-4">
      <div className="flex items-start">
        {STATUS_FLOW.map((step, i) => {
          const state = getStepState(step.key, displayStatus);
          const isLast = i === STATUS_FLOW.length - 1;
          // 다음 노드가 done/current 이면 연결선을 채워서 진행 경로 시각화
          const nextState =
            !isLast ? getStepState(STATUS_FLOW[i + 1].key, displayStatus) : null;
          const connectorFilled = state === "done";

          return (
            <div key={step.key} className="flex items-start flex-1 last:flex-none">
              {/* Node + label */}
              <div className="flex flex-col items-center gap-1.5 shrink-0 w-[88px]">
                <StepNode state={state} isFlagged={isFlagged && state === "current"} />
                <div
                  className={`text-[12px] font-medium leading-tight text-center whitespace-nowrap ${
                    state === "done"
                      ? "text-[var(--text)]"
                      : state === "current"
                      ? "text-[var(--primary)]"
                      : "text-[var(--muted)]"
                  }`}
                >
                  {step.label}
                </div>
              </div>

              {/* Connector */}
              {!isLast && (
                <div className="flex-1 mt-[11px] mx-1">
                  <div
                    className="h-[2px] rounded-full"
                    style={{
                      background: connectorFilled ? "var(--primary)" : "#e5e7eb",
                    }}
                  />
                </div>
              )}
            </div>
          );
        })}

        {/* 보류 배지 (우측 분리, 톤다운) */}
        {isFlagged && (
          <div className="flex flex-col items-center gap-1.5 shrink-0 w-[88px] pl-2 border-l border-[var(--border)] ml-2">
            <div className="w-7 h-7 rounded-full flex items-center justify-center text-[12px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
              ⏸
            </div>
            <div className="text-[12px] font-medium leading-tight text-amber-700">{status}</div>
          </div>
        )}

        {/* 완료 시 우측에 작은 마크 */}
        {allDone && (
          <div className="shrink-0 ml-3 mt-1 text-[11px] text-emerald-700 bg-emerald-50 border border-emerald-200 rounded px-2 py-0.5 font-medium">
            ✓ 완료
          </div>
        )}
      </div>
    </div>
  );
}

function StepNode({ state, isFlagged }: { state: NodeState; isFlagged: boolean }) {
  if (state === "done") {
    return (
      <div
        className="w-7 h-7 rounded-full flex items-center justify-center"
        style={{ background: "var(--primary)" }}
      >
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
          <path
            d="M2.5 7L5.5 10L11.5 4"
            stroke="white"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    );
  }

  if (state === "current") {
    return (
      <div
        className={`w-7 h-7 rounded-full flex items-center justify-center bg-white border-2 ${
          isFlagged ? "border-amber-400" : "border-[var(--primary)]"
        }`}
      >
        <div
          className="w-2.5 h-2.5 rounded-full"
          style={{ background: isFlagged ? "#d97706" : "var(--primary)" }}
        />
      </div>
    );
  }

  // pending
  return (
    <div className="w-7 h-7 rounded-full bg-white border-2 border-[var(--border-strong)] flex items-center justify-center">
      <div className="w-2 h-2 rounded-full bg-[var(--border-strong)]" />
    </div>
  );
}
