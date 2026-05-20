"use client";

import type { StepKey } from "@/lib/types";

const STEPS: { key: StepKey; label: string }[] = [
  { key: "assign", label: "1. 작업 배정" },
  { key: "documents", label: "2. 문서 출력" },
  { key: "inspect", label: "3. 검수" },
  { key: "package", label: "4. 패키지 확정" },
  { key: "dispatch", label: "5. 배차" },
  { key: "ship", label: "6. 출고완료" },
];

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
    <div className="flex items-center gap-1 bg-white border border-[var(--border)] rounded-md p-1.5">
      {STEPS.map((s, i) => {
        const isDone = i < currentIdx;
        const isCurrent = i === currentIdx;
        const isActive = s.key === active;
        const state = blocked && isCurrent ? "blocked" : isDone ? "done" : isCurrent ? "current" : "pending";
        return (
          <button
            key={s.key}
            onClick={() => onSelect(s.key)}
            className={`flex-1 h-9 px-3 rounded text-[12px] font-medium text-center border transition-colors
              ${isActive ? "ring-2 ring-blue-200" : ""}
              ${
                state === "done"
                  ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                  : state === "current"
                  ? "bg-blue-50 border-blue-200 text-blue-700"
                  : state === "blocked"
                  ? "bg-red-50 border-red-200 text-red-700"
                  : "bg-white border-[var(--border)] text-[var(--muted)]"
              }
            `}
          >
            {s.label}
          </button>
        );
      })}
    </div>
  );
}
