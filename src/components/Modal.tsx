"use client";

import { ReactNode, useEffect } from "react";

export function Modal({
  open,
  title,
  children,
  onClose,
  footer,
}: {
  open: boolean;
  title: string;
  children: ReactNode;
  onClose: () => void;
  footer?: ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const h = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/30" onClick={onClose} />
      <div className="relative bg-white rounded-lg shadow-lg w-[480px] max-w-[92vw] overflow-hidden">
        <header className="px-5 py-4 border-b border-[var(--border)]">
          <h2 className="text-[15px] font-semibold">{title}</h2>
        </header>
        <div className="px-5 py-4 text-[13px]">{children}</div>
        {footer && (
          <footer className="px-5 py-3 border-t border-[var(--border)] bg-[var(--bg)] flex justify-end gap-2">
            {footer}
          </footer>
        )}
      </div>
    </div>
  );
}
