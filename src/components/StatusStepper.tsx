"use client";

import type { SgStatus } from "@/lib/types";

const STATUS_FLOW: { key: SgStatus; label: string }[] = [
  { key: "작업대기", label: "작업 대기" },
  { key: "작업중",   label: "작업 중" },
  { key: "작업완료", label: "작업 완료" },
  { key: "출고완료", label: "출고 완료" },
];

function getStepState(
  stepKey: SgStatus,
  currentStatus: SgStatus,
  isFlagged: boolean
): "done" | "current" | "flagged" | "pending" {
  const order: SgStatus[] = ["작업대기", "작업중", "작업완료", "출고완료"];
  const stepIdx    = order.indexOf(stepKey);
  const currentIdx = order.indexOf(currentStatus);

  if (isFlagged && stepKey === currentStatus) return "flagged";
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
  // 보류·오류·취소는 진행 중인 상태 기준 마지막 정상 상태로 매핑
  const displayStatus: SgStatus =
    status === "보류" || status === "오류" || status === "취소"
      ? "작업중"
      : status;

  const isAbnormal = status === "보류" || status === "오류" || status === "취소";

  return (
    <div
      className="flex items-center px-6 py-4 rounded-lg gap-0"
      style={{ background: "#3b4258" }}
    >
      {STATUS_FLOW.map((step, i) => {
        const state = getStepState(step.key, displayStatus, isAbnormal && step.key === displayStatus);
        const isLast = i === STATUS_FLOW.length - 1;

        return (
          <div key={step.key} className="flex items-center flex-1 last:flex-none">
            {/* Step node */}
            <div className="flex flex-col items-center gap-2">
              <StepNode state={state} flagged={isAbnormal && state === "current"} status={status} />
              <span
                className="text-[12px] whitespace-nowrap font-medium"
                style={{
                  color:
                    state === "done" || state === "current" || state === "flagged"
                      ? "#ffffff"
                      : "#8b93a8",
                }}
              >
                {step.label}
              </span>
            </div>

            {/* Connector line */}
            {!isLast && (
              <div
                className="h-[2px] flex-1 mx-2 mb-5 rounded-full"
                style={{
                  background: state === "done" ? "#6b7db5" : "#545d7a",
                }}
              />
            )}
          </div>
        );
      })}

      {/* 보류·오류 배지 */}
      {isAbnormal && (
        <div className="ml-6 shrink-0 flex flex-col items-center gap-2">
          <div
            className="w-8 h-8 rounded-full flex items-center justify-center text-[11px] font-bold border-2"
            style={{
              background: status === "오류" ? "#dc2626" : "#d97706",
              borderColor: status === "오류" ? "#fca5a5" : "#fcd34d",
              color: "#fff",
            }}
          >
            {status === "오류" ? "!" : "⏸"}
          </div>
          <span
            className="text-[12px] font-medium"
            style={{ color: status === "오류" ? "#fca5a5" : "#fcd34d" }}
          >
            {status}
          </span>
        </div>
      )}
    </div>
  );
}

function StepNode({
  state,
  flagged,
  status,
}: {
  state: "done" | "current" | "flagged" | "pending";
  flagged: boolean;
  status: SgStatus;
}) {
  const base =
    "w-8 h-8 rounded-full flex items-center justify-center border-2 transition-all";

  if (state === "done") {
    return (
      <div
        className={base}
        style={{ background: "#4f5e8a", borderColor: "#6b7db5" }}
      >
        {/* checkmark */}
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
          <path d="M2.5 7L5.5 10L11.5 4" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
    );
  }

  if (state === "current") {
    return (
      <div
        className={base}
        style={{ background: "#4f5e8a", borderColor: "#a0aec0" }}
      >
        {/* inner dot */}
        <div className="w-3 h-3 rounded-full" style={{ background: "#ffffff" }} />
      </div>
    );
  }

  if (state === "flagged") {
    const col = status === "오류" ? "#dc2626" : "#d97706";
    return (
      <div className={base} style={{ background: col, borderColor: "#fff" }}>
        <div className="w-3 h-3 rounded-full" style={{ background: "#fff" }} />
      </div>
    );
  }

  // pending
  return (
    <div
      className={base}
      style={{ background: "transparent", borderColor: "#545d7a" }}
    >
      <div className="w-2.5 h-2.5 rounded-full" style={{ background: "#545d7a" }} />
    </div>
  );
}
