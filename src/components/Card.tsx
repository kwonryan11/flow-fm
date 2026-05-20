import { ReactNode } from "react";

export function Card({
  title,
  action,
  children,
  className = "",
}: {
  title?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`bg-[var(--surface)] border border-[var(--border)] rounded-md ${className}`}
    >
      {(title || action) && (
        <header className="flex items-center justify-between px-4 py-3 border-b border-[var(--border)]">
          <h3 className="text-[14px] font-semibold">{title}</h3>
          <div>{action}</div>
        </header>
      )}
      <div className="p-4">{children}</div>
    </section>
  );
}
