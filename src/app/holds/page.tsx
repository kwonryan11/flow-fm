"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { sos } from "@/lib/mock";
import { useAllSoRuntime } from "@/lib/store";

type Filter = "전체" | "원 보류" | "PO 연쇄";

interface HoldRow {
  id: string;
  sgId: string;
  poId: string;
  customer: string;
  partner: string;
  destination: string;
  _onHold: { reason: string; at: string; by: string; cascadeFromSoId?: string } | null;
  famMemo?: string | null;
}

interface PoGroup {
  poId: string;
  customer: string;
  partner: string;
  rows: HoldRow[];
}

export default function HoldsPage() {
  const [filter, setFilter] = useState<Filter>("전체");
  const soRuntime = useAllSoRuntime();
  const [openPo, setOpenPo] = useState<Record<string, boolean>>({});

  const items: HoldRow[] = useMemo(
    () =>
      sos
        .map((s) => {
          const rt = soRuntime[s.id];
          const onHold =
            rt?.onHold ??
            (s.onHold
              ? { reason: s.onHold.reason, at: s.onHold.at, by: s.onHold.by }
              : null);
          return {
            id: s.id,
            sgId: s.sgId,
            poId: s.poId,
            customer: s.customer,
            partner: s.partner,
            destination: s.destination,
            _onHold: onHold,
            famMemo: s.onHold?.famMemo,
          };
        })
        .filter((s) => !!s._onHold)
        .filter((s) => {
          if (filter === "원 보류") return !s._onHold?.cascadeFromSoId;
          if (filter === "PO 연쇄") return !!s._onHold?.cascadeFromSoId;
          return true;
        }),
    [soRuntime, filter]
  );

  const groups: PoGroup[] = useMemo(() => {
    const map: Record<string, HoldRow[]> = {};
    items.forEach((s) => {
      (map[s.poId] ??= []).push(s);
    });
    return Object.entries(map).map(([poId, rows]) => ({
      poId,
      customer: rows[0].customer,
      partner: rows[0].partner,
      rows,
    }));
  }, [items]);

  function toggle(poId: string) {
    setOpenPo((s) => ({ ...s, [poId]: !(s[poId] ?? true) }));
  }
  const isOpen = (poId: string) => openPo[poId] ?? true;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-[20px] font-semibold">보류 관리</h1>
        <p className="text-[13px] text-[var(--muted)] mt-1">
          보류 처리된 SO 를 PO 단위로 그룹화해 표시합니다.
          같은 PO 의 SO 는 함께 처리되어야 하므로 한 그룹에서 검토하세요.
        </p>
      </div>

      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-md p-3 flex items-center gap-2 flex-wrap">
        <span className="text-[12px] text-[var(--muted)]">유형</span>
        {(["전체", "원 보류", "PO 연쇄"] as Filter[]).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`h-7 px-2.5 rounded text-[12px] border ${
              filter === f
                ? "bg-blue-50 text-blue-700 border-blue-200"
                : "bg-white text-[var(--text)] border-[var(--border)] hover:bg-[var(--bg)]"
            }`}
          >
            {f}
          </button>
        ))}
        <div className="flex-1" />
        <button
          onClick={() => {
            const allClose: Record<string, boolean> = {};
            groups.forEach((g) => (allClose[g.poId] = false));
            setOpenPo(allClose);
          }}
          className="text-[11px] text-[var(--muted)] hover:text-[var(--text)]"
        >
          전체 접기
        </button>
        <button
          onClick={() => {
            const allOpen: Record<string, boolean> = {};
            groups.forEach((g) => (allOpen[g.poId] = true));
            setOpenPo(allOpen);
          }}
          className="text-[11px] text-[var(--muted)] hover:text-[var(--text)]"
        >
          전체 펼치기
        </button>
      </div>

      {groups.length === 0 ? (
        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-md py-12 text-center text-[var(--muted)] text-[13px]">
          해당 조건의 보류 건이 없습니다.
        </div>
      ) : (
        <div className="space-y-3">
          {groups.map((g) => (
            <PoGroupCard
              key={g.poId}
              group={g}
              open={isOpen(g.poId)}
              onToggle={() => toggle(g.poId)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function PoGroupCard({
  group,
  open,
  onToggle,
}: {
  group: PoGroup;
  open: boolean;
  onToggle: () => void;
}) {
  const onHoldCount = group.rows.filter((r) => r._onHold && !r._onHold.cascadeFromSoId).length;
  const cascadeCount = group.rows.filter((r) => r._onHold?.cascadeFromSoId).length;

  return (
    <section className="bg-[var(--surface)] border border-[var(--border)] rounded-md overflow-hidden">
      <button
        onClick={onToggle}
        className="w-full px-4 py-3 flex items-center gap-3 hover:bg-[var(--bg)] transition-colors text-left"
        aria-expanded={open}
      >
        <div className="shrink-0 w-8 h-8 rounded-full bg-[var(--bg)] border border-[var(--border)] flex items-center justify-center font-semibold text-[12px] tabular-nums">
          {group.rows.length}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[13px] font-semibold tabular-nums">{group.poId}</span>
            <span className="text-[13px] text-[var(--muted)]">·</span>
            <span className="text-[13px] font-semibold text-[var(--text)]">{group.customer}</span>
            <span className="text-[12px] text-[var(--muted)]">·</span>
            <span className="text-[12px] text-[var(--muted)]">{group.partner}</span>
          </div>
          <div className="flex items-center gap-1.5 mt-1 flex-wrap">
            {onHoldCount > 0 && (
              <Chip color="amber">보류 {onHoldCount}</Chip>
            )}
            {cascadeCount > 0 && (
              <Chip color="blue">⛓ PO 연쇄 {cascadeCount}</Chip>
            )}
          </div>
        </div>
        <Chevron open={open} />
      </button>

      {open && (
        <div className="border-t border-[var(--border)]">
          <table className="w-full text-[13px]">
            <thead className="bg-[var(--bg)] text-[12px] text-[var(--muted)]">
              <tr className="text-left">
                <th className="px-4 py-2 font-medium w-[120px]">SO</th>
                <th className="px-4 py-2 font-medium w-[110px]">SG</th>
                <th className="px-4 py-2 font-medium">착지</th>
                <th className="px-4 py-2 font-medium w-[130px]">상태</th>
                <th className="px-4 py-2 font-medium">사유</th>
                <th className="px-4 py-2 font-medium w-[120px]">등록</th>
                <th className="px-4 py-2 font-medium w-[100px]">FAM 메모</th>
              </tr>
            </thead>
            <tbody>
              {group.rows.map((s) => {
                const cascadeFrom = s._onHold?.cascadeFromSoId;
                const isCascade = !!cascadeFrom;
                const displayReason = s._onHold?.reason ?? "";
                const displayAt = s._onHold?.at;
                return (
                  <tr
                    key={s.id}
                    className="border-t border-[var(--border)] hover:bg-[var(--bg)] cursor-pointer"
                    style={{ boxShadow: "inset 3px 0 0 #d97706" }}
                    onClick={() => (window.location.href = `/so/${s.id}`)}
                  >
                    <td className="px-4 py-2.5">
                      <Link href={`/so/${s.id}`} className="text-[var(--primary)] font-medium">
                        {s.id}
                      </Link>
                    </td>
                    <td className="px-4 py-2.5">
                      <Link href={`/sg/${s.sgId}`} className="text-[var(--primary)] text-[12px]">
                        {s.sgId}
                      </Link>
                    </td>
                    <td className="px-4 py-2.5 text-[12px]">{s.destination}</td>
                    <td className="px-4 py-2.5">
                      <div className="flex items-center gap-1 flex-wrap">
                        <Chip color="amber">보류</Chip>
                        {isCascade && <Chip color="blue">⛓ 연쇄</Chip>}
                      </div>
                    </td>
                    <td className="px-4 py-2.5 text-[12px] text-[var(--muted)] truncate max-w-[280px]">
                      {isCascade ? (
                        <span>
                          <span className="text-blue-700 font-medium">
                            [{cascadeFrom}]
                          </span>{" "}
                          {s._onHold?.reason?.replace(/^PO 연쇄 보류 — .+? On Hold \(/, "").replace(/\)$/, "")}
                        </span>
                      ) : (
                        displayReason
                      )}
                    </td>
                    <td className="px-4 py-2.5 text-[12px] tabular-nums">{displayAt}</td>
                    <td className="px-4 py-2.5">
                      {s.famMemo ? (
                        <Chip color="purple">메모 있음</Chip>
                      ) : (
                        <span className="text-[11px] text-[var(--muted)]">-</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

function Chip({
  children,
  color,
}: {
  children: React.ReactNode;
  color: "red" | "amber" | "blue" | "purple";
}) {
  const map = {
    red: "bg-red-50 text-red-700 border-red-200",
    amber: "bg-amber-50 text-amber-800 border-amber-200",
    blue: "bg-blue-50 text-blue-700 border-blue-200",
    purple: "bg-purple-50 text-purple-700 border-purple-200",
  } as const;
  return (
    <span className={`text-[11px] px-1.5 py-0.5 rounded border font-medium whitespace-nowrap ${map[color]}`}>
      {children}
    </span>
  );
}

function Chevron({ open }: { open: boolean }) {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 12 12"
      fill="none"
      style={{
        transform: open ? "rotate(180deg)" : "rotate(0deg)",
        transition: "transform 150ms ease",
      }}
      aria-hidden
      className="text-[var(--muted)] shrink-0"
    >
      <path
        d="M3 4.5L6 7.5L9 4.5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
