"use client";

import { ReactNode, useState } from "react";
import type { DispatchStatus, TransportType } from "@/lib/types";

interface Props {
  status: DispatchStatus;
  assignee: "고객사" | "AM" | "FM" | null;
  transportType?: TransportType;
  children: ReactNode;
  defaultOpen?: boolean;
}

/**
 * 배차 병렬 패널 (펼치기·접기).
 * 메인 흐름과 분리된 트랙임을 시각적으로 명시하고,
 * 본문(자식)을 inline expand 로 노출해 메인 step 작업과 동시에 볼 수 있게 한다.
 */
export function DispatchPanel({
  status,
  assignee,
  transportType,
  children,
  defaultOpen,
}: Props) {
  const [open, setOpen] = useState(defaultOpen ?? false);
  const tone = TONE[status];

  return (
    <section
      className={`bg-white border rounded-md overflow-hidden transition-colors ${
        open ? "border-[var(--border-strong)]" : tone.border
      }`}
    >
      {/* 헤더 (클릭 = 토글) */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="w-full px-5 py-3.5 flex items-center gap-4 text-left hover:bg-[var(--bg)] transition-colors"
      >
        {/* 트랙 라벨 */}
        <div className="shrink-0 flex flex-col items-start gap-0.5">
          <div className="text-[10px] uppercase tracking-wider text-[var(--muted)] font-semibold">
            병렬 트랙
          </div>
          <div className="text-[13px] font-semibold text-[var(--text)]">배차</div>
        </div>

        <div className="h-8 w-px bg-[var(--border)] shrink-0" />

        {/* 상태 */}
        <div className="shrink-0 flex items-center gap-2.5">
          <div
            className={`w-7 h-7 rounded-full flex items-center justify-center border ${tone.iconBg}`}
          >
            <span className={tone.iconColor + " text-[14px] font-bold leading-none"}>
              {tone.icon}
            </span>
          </div>
          <div>
            <div className={`text-[13px] font-semibold ${tone.label}`}>{status}</div>
            {(assignee || transportType) && (
              <div className="text-[11px] text-[var(--muted)] flex items-center gap-1.5 flex-wrap">
                {transportType && (
                  <span className="text-[10px] px-1 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200 font-medium">
                    {transportType}
                  </span>
                )}
                {assignee && <span>담당: {assignee}</span>}
              </div>
            )}
          </div>
        </div>

        <div className="flex-1" />

        {/* 안내 */}
        <div className="shrink-0 text-right">
          <div className="text-[11px] text-[var(--muted)]">
            {status === "Not Started"
              ? "지금 바로 입력 가능"
              : status === "Delayed"
              ? "배차 확보 지연 — 확인 필요"
              : "배차 확정됨"}
          </div>
          <div className="text-[12px] text-[var(--primary)] font-medium mt-0.5 inline-flex items-center gap-1">
            {open ? "접기" : status === "Completed" ? "배차 정보 보기" : "배차 정보 입력"}
            <Chevron open={open} />
          </div>
        </div>
      </button>

      {/* 펼침 영역 */}
      {open && (
        <div className="border-t border-[var(--border)] bg-[var(--bg)] p-5">
          {children}
        </div>
      )}
    </section>
  );
}

function Chevron({ open }: { open: boolean }) {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 12 12"
      fill="none"
      style={{
        transform: open ? "rotate(180deg)" : "rotate(0deg)",
        transition: "transform 150ms ease",
      }}
      aria-hidden
    >
      <path d="M3 4.5L6 7.5L9 4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const TONE: Record<DispatchStatus, {
  icon: string;
  iconBg: string;
  iconColor: string;
  label: string;
  border: string;
}> = {
  "Not Started": {
    icon: "⏱",
    iconBg: "bg-slate-50 border-slate-200",
    iconColor: "text-slate-600",
    label: "text-[var(--text)]",
    border: "border-[var(--border)]",
  },
  Completed: {
    icon: "✓",
    iconBg: "bg-emerald-50 border-emerald-200",
    iconColor: "text-emerald-700",
    label: "text-emerald-700",
    border: "border-emerald-200",
  },
  Delayed: {
    icon: "!",
    iconBg: "bg-red-50 border-red-200",
    iconColor: "text-red-600",
    label: "text-red-700",
    border: "border-red-200",
  },
};
