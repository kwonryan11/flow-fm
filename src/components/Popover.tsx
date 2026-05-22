"use client";

import { ReactNode, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

interface Props {
  icon: ReactNode;
  label?: string;
  children: ReactNode;
  width?: number;
}

/**
 * 트리거 아이콘을 클릭하면 portal로 floating popover 를 렌더한다.
 * 외부 클릭 / ESC 로 닫힘. 부모(예: 테이블 행) 의 click 이벤트는 stopPropagation.
 */
export function Popover({ icon, label, children, width = 320 }: Props) {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const popRef = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  function toggle(e: React.MouseEvent) {
    e.stopPropagation();
    if (open) {
      setOpen(false);
      return;
    }
    const r = btnRef.current!.getBoundingClientRect();
    let left = r.right - width;
    if (left < 8) left = 8;
    if (left + width > window.innerWidth - 8) left = window.innerWidth - width - 8;
    setPos({ top: r.bottom + 6, left });
    setOpen(true);
  }

  useEffect(() => {
    if (!open) return;
    const handleClick = (e: MouseEvent) => {
      if (
        !popRef.current?.contains(e.target as Node) &&
        !btnRef.current?.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", handleClick);
    window.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleClick);
      window.removeEventListener("keydown", handleKey);
    };
  }, [open]);

  return (
    <>
      <button
        ref={btnRef}
        onClick={toggle}
        aria-label={label}
        type="button"
        className={`inline-flex items-center justify-center w-7 h-7 rounded transition-colors ${
          open
            ? "bg-blue-50 text-[var(--primary)]"
            : "text-[var(--muted)] hover:bg-[var(--bg)] hover:text-[var(--primary)]"
        }`}
      >
        {icon}
      </button>
      {mounted && open && pos &&
        createPortal(
          <div
            ref={popRef}
            style={{ position: "fixed", top: pos.top, left: pos.left, width, zIndex: 100 }}
            className="bg-white border border-[var(--border)] rounded-md shadow-lg overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {children}
          </div>,
          document.body
        )}
    </>
  );
}

export function DocumentIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
      <path
        d="M3.5 1.5C3.5 .67157 4.17157 0 5 0H9.29289C9.55811 0 9.81246 .105357 10 .29289L13.7071 4C13.8946 4.18753 14 4.44189 14 4.70711V14.5C14 15.3284 13.3284 16 12.5 16H5C4.17157 16 3.5 15.3284 3.5 14.5V1.5ZM9.5 1.25V4C9.5 4.27614 9.72386 4.5 10 4.5H12.75L9.5 1.25ZM6 7.5C5.72386 7.5 5.5 7.72386 5.5 8C5.5 8.27614 5.72386 8.5 6 8.5H11C11.2761 8.5 11.5 8.27614 11.5 8C11.5 7.72386 11.2761 7.5 11 7.5H6ZM5.5 10.5C5.5 10.2239 5.72386 10 6 10H11C11.2761 10 11.5 10.2239 11.5 10.5C11.5 10.7761 11.2761 11 11 11H6C5.72386 11 5.5 10.7761 5.5 10.5ZM6 12.5C5.72386 12.5 5.5 12.7239 5.5 13C5.5 13.2761 5.72386 13.5 6 13.5H9C9.27614 13.5 9.5 13.2761 9.5 13C9.5 12.7239 9.27614 12.5 9 12.5H6Z"
        fill="currentColor"
      />
    </svg>
  );
}
