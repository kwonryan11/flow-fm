"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useResetStore } from "@/lib/store";

const items = [
  { href: "/", label: "출고주문관리", match: (p: string) => p === "/" || p.startsWith("/sg") || p.startsWith("/so"), group: "fm" as const },
  { href: "/holds", label: "보류 관리", match: (p: string) => p.startsWith("/holds"), group: "fm" as const },
  { href: "/am-decisions", label: "AM 결정", match: (p: string) => p.startsWith("/am-decisions"), group: "am" as const },
];

export function Sidebar() {
  const pathname = usePathname();
  const reset = useResetStore();
  return (
    <aside className="w-[220px] shrink-0 border-r border-[var(--border)] bg-[var(--surface)] flex flex-col">
      <div className="h-14 flex items-center px-4 border-b border-[var(--border)]">
        <span className="font-semibold text-[15px]">Flow FM</span>
        <span className="ml-2 text-[11px] text-[var(--muted)]">v0.1</span>
      </div>
      <nav className="px-2 flex-1 pt-3">
        <div className="px-2 pb-1.5 text-[10px] text-[var(--muted)] uppercase tracking-wider font-semibold">FM</div>
        {items.filter(it => it.group === "fm").map((it) => {
          const active = it.match(pathname);
          return (
            <Link
              key={it.href}
              href={it.href}
              className={`block px-3 py-2 rounded-md text-[13px] mb-1 ${
                active
                  ? "bg-blue-50 text-[var(--primary)] font-medium"
                  : "text-[var(--text)] hover:bg-[var(--bg)]"
              }`}
            >
              {it.label}
            </Link>
          );
        })}
        <div className="px-2 pb-1.5 pt-3 text-[10px] text-[var(--muted)] uppercase tracking-wider font-semibold flex items-center gap-1.5">
          AM
          <span className="text-[9px] normal-case font-normal text-amber-700 bg-amber-50 border border-amber-200 rounded px-1 py-0.5">데모</span>
        </div>
        {items.filter(it => it.group === "am").map((it) => {
          const active = it.match(pathname);
          return (
            <Link
              key={it.href}
              href={it.href}
              className={`block px-3 py-2 rounded-md text-[13px] mb-1 ${
                active
                  ? "bg-amber-50 text-amber-800 font-medium"
                  : "text-[var(--text)] hover:bg-[var(--bg)]"
              }`}
            >
              {it.label}
            </Link>
          );
        })}
      </nav>
      <div className="p-3 border-t border-[var(--border)] text-[12px] text-[var(--muted)] space-y-2">
        <div>
          <div className="font-medium text-[var(--text)]">김포 1센터</div>
          <div>FM 박서준</div>
        </div>
        <button
          onClick={() => {
            if (confirm("모든 작업 상태를 초기값으로 되돌립니다. 진행할까요?")) {
              reset();
              location.reload();
            }
          }}
          className="text-[11px] text-[var(--muted)] hover:text-red-600 underline-offset-2 hover:underline"
        >
          ↺ 데모 상태 초기화
        </button>
      </div>
    </aside>
  );
}
