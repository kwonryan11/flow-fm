"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  { href: "/", label: "출고주문관리", match: (p: string) => p === "/" || p.startsWith("/sg") || p.startsWith("/so") },
  { href: "/holds", label: "보류 관리", match: (p: string) => p.startsWith("/holds") },
];

export function Sidebar() {
  const pathname = usePathname();
  return (
    <aside className="w-[220px] shrink-0 border-r border-[var(--border)] bg-[var(--surface)] flex flex-col">
      <div className="h-14 flex items-center px-4 border-b border-[var(--border)]">
        <span className="font-semibold text-[15px]">Flow FM</span>
        <span className="ml-2 text-[11px] text-[var(--muted)]">v0.1</span>
      </div>
      <div className="px-3 py-3 text-[11px] text-[var(--muted)] uppercase tracking-wide">메뉴</div>
      <nav className="px-2 flex-1">
        {items.map((it) => {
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
      </nav>
      <div className="p-3 border-t border-[var(--border)] text-[12px] text-[var(--muted)]">
        <div className="font-medium text-[var(--text)]">김포 1센터</div>
        <div>FM 박서준</div>
      </div>
    </aside>
  );
}
