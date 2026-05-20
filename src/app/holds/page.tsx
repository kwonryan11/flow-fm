"use client";

import Link from "next/link";
import { useState } from "react";
import { sos } from "@/lib/mock";
import { StatusBadge } from "@/components/StatusBadge";

type Filter = "전체" | "Exception" | "On Hold";

export default function HoldsPage() {
  const [filter, setFilter] = useState<Filter>("전체");

  const items = sos
    .filter((s) => !!s.exception)
    .filter((s) => {
      if (filter === "Exception") return !s.exception?.onHold;
      if (filter === "On Hold") return !!s.exception?.onHold;
      return true;
    });

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-[20px] font-semibold">보류 관리</h1>
        <p className="text-[13px] text-[var(--muted)] mt-1">
          Exception·On Hold 상태의 SO 모음. 사유와 FAM 조정 메모를 함께 확인합니다.
        </p>
      </div>

      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-md p-3 flex items-center gap-2 flex-wrap">
        <span className="text-[12px] text-[var(--muted)]">상태</span>
        {(["전체", "Exception", "On Hold"] as Filter[]).map((f) => (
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
      </div>

      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-md overflow-hidden">
        <table className="w-full text-[13px]">
          <thead className="bg-[var(--bg)] text-[12px] text-[var(--muted)]">
            <tr className="text-left">
              <th className="px-4 py-2.5 font-medium w-[120px]">SO</th>
              <th className="px-4 py-2.5 font-medium w-[110px]">SG</th>
              <th className="px-4 py-2.5 font-medium">거래처</th>
              <th className="px-4 py-2.5 font-medium w-[110px]">현재 상태</th>
              <th className="px-4 py-2.5 font-medium">Exception 사유</th>
              <th className="px-4 py-2.5 font-medium w-[120px]">등록</th>
              <th className="px-4 py-2.5 font-medium w-[110px]">FAM 메모</th>
            </tr>
          </thead>
          <tbody>
            {items.map((s) => {
              const isOnHold = !!s.exception?.onHold;
              return (
                <tr
                  key={s.id}
                  className="border-t border-[var(--border)] hover:bg-[var(--bg)] cursor-pointer"
                  style={{ boxShadow: `inset 3px 0 0 ${isOnHold ? "#d97706" : "#dc2626"}` }}
                  onClick={() => (window.location.href = `/so/${s.id}`)}
                >
                  <td className="px-4 py-3">
                    <Link href={`/so/${s.id}`} className="text-[var(--primary)] font-medium">{s.id}</Link>
                  </td>
                  <td className="px-4 py-3">
                    <Link href={`/sg/${s.sgId}`} className="text-[var(--primary)]">{s.sgId}</Link>
                  </td>
                  <td className="px-4 py-3">{s.partner}</td>
                  <td className="px-4 py-3">
                    {isOnHold
                      ? <span className="text-[12px] px-1.5 py-0.5 rounded bg-amber-50 text-amber-800 font-medium">On Hold</span>
                      : <span className="text-[12px] px-1.5 py-0.5 rounded bg-red-50 text-red-700 font-medium">Exception</span>}
                  </td>
                  <td className="px-4 py-3 text-[12px] text-[var(--muted)] truncate max-w-[300px]">
                    {s.exception?.reason}
                  </td>
                  <td className="px-4 py-3 text-[12px] tabular-nums">{s.exception?.at}</td>
                  <td className="px-4 py-3">
                    {s.exception?.famMemo
                      ? <span className="text-[11px] px-1.5 py-0.5 rounded bg-purple-50 text-purple-700">메모 있음</span>
                      : <span className="text-[11px] text-[var(--muted)]">-</span>}
                  </td>
                </tr>
              );
            })}
            {items.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-[var(--muted)]">
                  해당 조건의 보류 건이 없습니다.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
