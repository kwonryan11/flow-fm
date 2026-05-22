"use client";

import type { StepKey } from "@/lib/types";

const STEPS: { key: StepKey; label: string }[] = [
  { key: "assign",    label: "작업 배정" },
  { key: "documents", label: "문서 출력" },
  { key: "inspect",   label: "검수" },
  { key: "package",   label: "패키지 확정" },
  { key: "dispatch",  label: "배차" },
  { key: "ship",      label: "출고완료" },
];

type NodeState = "done" | "current" | "blocked" | "pending";

export function Stepper({
  current,
  active,
  onSelect,
  blocked,
  allDone,
}: {
  current: StepKey;
  active: StepKey;
  onSelect: (k: StepKey) => void;
  blocked?: boolean;
  allDone?: boolean;
}) {
  const currentIdx = allDone ? STEPS.length : STEPS.findIndex((s) => s.key === current);

  return (
    <nav className="bg-white border border-[var(--border)] rounded-md p-1.5 flex items-center gap-1">
      {STEPS.map((s, i) => {
        const isDone = i < currentIdx;
        const isCurrent = i === currentIdx;
        const isActive = s.key === active;
        const state: NodeState =
          blocked && isCurrent ? "blocked" : isDone ? "done" : isCurrent ? "current" : "pending";

        return (
          <button
            key={s.key}
            onClick={() => onSelect(s.key)}
            className={`group flex-1 h-9 px-3 rounded-md text-[12px] font-medium flex items-center gap-2 justify-center transition-colors
              ${
                isActive
                  ? state === "blocked"
                    ? "bg-red-50"
                    : state === "current"
                    ? "bg-blue-50"
                    : state === "done"
                    ? "bg-emerald-50/60"
                    : "bg-[var(--bg)]"
                  : "hover:bg-[var(--bg)]"
              }
            `}
          >
            <span className="shrink-0 w-[18px] h-[18px] inline-flex items-center justify-center">
              <StepIcon state={state} index={i + 1} />
            </span>
            <span
              className={`whitespace-nowrap ${
                state === "done"
                  ? "text-emerald-700"
                  : state === "current"
                  ? "text-blue-700"
                  : state === "blocked"
                  ? "text-red-700"
                  : "text-[var(--muted)]"
              }`}
            >
              {s.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
}

function StepIcon({ state, index }: { state: NodeState; index: number }) {
  if (state === "done") {
    return (
      <span className="w-[18px] h-[18px] rounded-full bg-emerald-600 flex items-center justify-center">
        <svg width="10" height="10" viewBox="0 0 14 14" fill="none" aria-hidden>
          <path
            d="M2.5 7L5.5 10L11.5 4"
            stroke="white"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
    );
  }
  if (state === "current") {
    return (
      <span className="w-[18px] h-[18px] rounded-full border-2 border-[var(--primary)] bg-white flex items-center justify-center">
        <span className="w-1.5 h-1.5 rounded-full bg-[var(--primary)]" />
      </span>
    );
  }
  if (state === "blocked") {
    return (
      <span className="w-[18px] h-[18px] rounded-full bg-red-50 border border-red-300 flex items-center justify-center text-[11px] font-bold text-red-600">
        !
      </span>
    );
  }
  // pending: number bubble
  return (
    <span className="w-[18px] h-[18px] rounded-full border border-[var(--border-strong)] bg-white flex items-center justify-center text-[10px] font-semibold text-[var(--muted)]">
      {index}
    </span>
  );
}
