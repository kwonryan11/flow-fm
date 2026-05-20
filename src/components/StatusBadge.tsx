import type { SgStatus, SoStatus, DispatchStatus } from "@/lib/types";

type AnyStatus = SgStatus | SoStatus | DispatchStatus;

const colors: Record<string, { bg: string; fg: string; dot: string }> = {
  작업대기:   { bg: "#f1f5f9", fg: "#475569", dot: "#64748b" },
  작업중:     { bg: "#eff6ff", fg: "#1d4ed8", dot: "#2563eb" },
  작업시작:   { bg: "#eff6ff", fg: "#1d4ed8", dot: "#2563eb" },
  Picked:    { bg: "#ecfeff", fg: "#0e7490", dot: "#06b6d4" },
  작업완료:   { bg: "#ecfdf5", fg: "#047857", dot: "#16a34a" },
  출고완료:   { bg: "#ccfbf1", fg: "#115e59", dot: "#0f766e" },
  보류:       { bg: "#fffbeb", fg: "#b45309", dot: "#d97706" },
  오류:       { bg: "#fef2f2", fg: "#b91c1c", dot: "#dc2626" },
  취소:       { bg: "#f4f4f5", fg: "#52525b", dot: "#71717a" },
  "Not Started": { bg: "#f1f5f9", fg: "#475569", dot: "#94a3b8" },
  Completed: { bg: "#ecfdf5", fg: "#047857", dot: "#16a34a" },
  Delayed:   { bg: "#fef2f2", fg: "#b91c1c", dot: "#dc2626" },
};

export function StatusBadge({ status, size = "md" }: { status: AnyStatus; size?: "sm" | "md" }) {
  const c = colors[status] ?? { bg: "#f4f4f5", fg: "#52525b", dot: "#71717a" };
  const sz = size === "sm" ? "px-1.5 py-0.5 text-[11px]" : "px-2 py-1 text-[12px]";
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded ${sz} font-medium leading-none`}
      style={{ background: c.bg, color: c.fg }}
    >
      <span className="w-1.5 h-1.5 rounded-full" style={{ background: c.dot }} />
      {status}
    </span>
  );
}
