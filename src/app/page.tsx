"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { sgs, getSosBySg } from "@/lib/mock";
import { StatusBadge } from "@/components/StatusBadge";
import type { SgStatus, ShippingMode } from "@/lib/types";

const STATUS_FILTERS: (SgStatus | "전체")[] = [
  "전체",
  "작업대기",
  "작업중",
  "작업완료",
  "출고완료",
  "보류",
  "오류",
];

const MODE_FILTERS: (ShippingMode | "전체")[] = ["전체", "화물", "택배"];

export default function Page() {
  const [statusFilter, setStatusFilter] = useState<SgStatus | "전체">("전체");
  const [modeFilter, setModeFilter] = useState<ShippingMode | "전체">("전체");
  const [q, setQ] = useState("");

  const counts = useMemo(() => {
    const acc: Record<string, number> = {};
    sgs.forEach((s) => (acc[s.status] = (acc[s.status] ?? 0) + 1));
    return acc;
  }, []);

  const filtered = sgs.filter((s) => {
    if (statusFilter !== "전체" && s.status !== statusFilter) return false;
    if (modeFilter !== "전체" && s.mode !== modeFilter) return false;
    if (q && !(`${s.id} ${s.partner} ${s.destination}`.toLowerCase().includes(q.toLowerCase()))) return false;
    return true;
  });

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-[20px] font-semibold">출고주문관리</h1>
        <p className="text-[13px] text-[var(--muted)] mt-1">
          담당 창고로 전달된 SG 목록입니다. 행을 클릭하면 상세 작업 화면으로 이동합니다.
        </p>
      </div>

      <div className="grid grid-cols-7 gap-3">
        {STATUS_FILTERS.map((s) => {
          const v = s === "전체" ? sgs.length : counts[s] ?? 0;
          const active = statusFilter === s;
          return (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`text-left bg-[var(--surface)] border rounded-md p-3 transition-colors ${
                active
                  ? "border-[var(--primary)] ring-1 ring-blue-200"
                  : "border-[var(--border)] hover:border-[var(--border-strong)]"
              }`}
            >
              <div className="text-[12px] text-[var(--muted)]">{s}</div>
              <div className="text-[22px] font-semibold mt-1 leading-none">{v}</div>
            </button>
          );
        })}
      </div>

      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-md p-3 flex items-center gap-3 flex-wrap">
        <div className="flex items-center gap-1.5">
          <span className="text-[12px] text-[var(--muted)]">운송</span>
          {MODE_FILTERS.map((m) => (
            <button
              key={m}
              onClick={() => setModeFilter(m)}
              className={`h-7 px-2.5 rounded text-[12px] border ${
                modeFilter === m
                  ? "bg-blue-50 text-blue-700 border-blue-200"
                  : "bg-white text-[var(--text)] border-[var(--border)] hover:bg-[var(--bg)]"
              }`}
            >
              {m}
            </button>
          ))}
        </div>
        <div className="h-5 w-px bg-[var(--border)]" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="SG/거래처/착지 검색"
          className="h-7 px-2.5 text-[12px] border border-[var(--border)] rounded outline-none focus:border-[var(--primary)] w-[260px]"
        />
        <div className="flex-1" />
        <button
          onClick={() => {
            setStatusFilter("전체");
            setModeFilter("전체");
            setQ("");
          }}
          className="text-[12px] text-[var(--muted)] hover:text-[var(--text)]"
        >
          초기화
        </button>
      </div>

      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-md overflow-hidden">
        <table className="w-full text-[13px]">
          <thead className="bg-[var(--bg)] text-[12px] text-[var(--muted)]">
            <tr className="text-left">
              <th className="px-4 py-2.5 w-[110px] font-medium">SG ID</th>
              <th className="px-4 py-2.5 w-[100px] font-medium">출고일</th>
              <th className="px-4 py-2.5 font-medium">착지</th>
              <th className="px-4 py-2.5 w-[80px] font-medium">운송</th>
              <th className="px-4 py-2.5 font-medium">거래처</th>
              <th className="px-4 py-2.5 w-[80px] font-medium text-right">SO 수</th>
              <th className="px-4 py-2.5 w-[110px] font-medium">작업 상태</th>
              <th className="px-4 py-2.5 w-[120px] font-medium">배차 상태</th>
              <th className="px-4 py-2.5 w-[100px] font-medium">표시</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((s) => {
              const sos = getSosBySg(s.id);
              const flagged = s.status === "보류" || s.status === "오류";
              return (
                <tr
                  key={s.id}
                  className={`border-t border-[var(--border)] hover:bg-[var(--bg)] cursor-pointer ${
                    flagged ? "bg-[#fffaf0]" : ""
                  }`}
                  style={
                    flagged
                      ? { boxShadow: `inset 3px 0 0 ${s.status === "오류" ? "#dc2626" : "#d97706"}` }
                      : undefined
                  }
                  onClick={() => (window.location.href = `/sg/${s.id}`)}
                >
                  <td className="px-4 py-3">
                    <Link href={`/sg/${s.id}`} className="text-[var(--primary)] font-medium">
                      {s.id}
                    </Link>
                  </td>
                  <td className="px-4 py-3">{s.dueDate}</td>
                  <td className="px-4 py-3">{s.destination}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`text-[11px] px-1.5 py-0.5 rounded border ${
                        s.mode === "화물"
                          ? "border-slate-300 text-slate-700"
                          : "border-blue-200 text-blue-700 bg-blue-50"
                      }`}
                    >
                      {s.mode}
                    </span>
                  </td>
                  <td className="px-4 py-3">{s.partner}</td>
                  <td className="px-4 py-3 text-right tabular-nums">{sos.length}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={s.status} />
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={s.dispatch.status} size="sm" />
                  </td>
                  <td className="px-4 py-3 text-[11px] text-[var(--muted)]">
                    <div className="flex gap-1">
                      {s.famRequest && (
                        <span title="FAM 요청사항" className="px-1.5 py-0.5 rounded bg-purple-50 text-purple-700">
                          요청
                        </span>
                      )}
                      {flagged && (
                        <span className="px-1.5 py-0.5 rounded bg-amber-50 text-amber-700">
                          {s.status === "오류" ? "오류" : "보류"}
                        </span>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={9} className="px-4 py-10 text-center text-[var(--muted)]">
                  조건에 맞는 SG가 없습니다.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
