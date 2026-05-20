export function Topbar() {
  return (
    <header className="h-14 border-b border-[var(--border)] bg-[var(--surface)] flex items-center px-6 gap-4">
      <div className="text-[13px] text-[var(--muted)]">2026-05-20 (수)</div>
      <div className="flex-1" />
      <div className="text-[12px] text-[var(--muted)]">
        <kbd className="px-1.5 py-0.5 border border-[var(--border)] rounded">/</kbd> 검색 ·{" "}
        <kbd className="px-1.5 py-0.5 border border-[var(--border)] rounded">j/k</kbd> 행 이동
      </div>
    </header>
  );
}
