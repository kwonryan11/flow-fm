"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { sgs, getSosBySg } from "@/lib/mock";
import { StatusBadge } from "@/components/StatusBadge";
import { Popover, DocumentIcon } from "@/components/Popover";
import { useAllSgRuntime, useAllSoRuntime } from "@/lib/store";
import type { FamRequest, SgStatus, ShippingMode } from "@/lib/types";

const STATUS_FILTERS: (SgStatus | "전체")[] = [
  "전체",
  "작업대기",
  "작업중",
  "작업완료",
  "출고완료",
  "거래처입고완료",
  "보류",
];

const MODE_FILTERS: (ShippingMode | "전체")[] = ["전체", "화물", "택배"];

type DateBasis = "consigneeReceiptAt" | "dueDate" | "createdAt";
const DATE_BASIS_LABEL: Record<DateBasis, string> = {
  consigneeReceiptAt: "거래처입고완료일",
  dueDate: "출고예정일",
  createdAt: "출고지시일",
};

// 앱 기준 오늘 (시뮬레이션 데이터를 기준으로 함)
const TODAY = new Date().toISOString().slice(0, 10);

export default function Page() {
  const [statusFilter, setStatusFilter] = useState<SgStatus | "전체">("전체");
  const [modeFilter, setModeFilter] = useState<ShippingMode | "전체">("전체");
  const [q, setQ] = useState("");
  // 거래처입고완료 SG 의 가시성을 컨트롤하는 날짜 필터
  // - 기본: 거래처입고완료일 = 오늘
  // - "전체 기간" 선택 시 dateBasis = null (날짜 필터 해제)
  const [dateBasis, setDateBasis] = useState<DateBasis | null>("consigneeReceiptAt");
  const [dateValue, setDateValue] = useState<string>(TODAY);
  const sgRuntime = useAllSgRuntime();
  const soRuntime = useAllSoRuntime();

  // store 의 동적 상태를 반영한 effective SG 데이터
  const effective = useMemo(
    () =>
      sgs.map((s) => {
        const rt = sgRuntime[s.id];
        return {
          ...s,
          status: rt?.status ?? s.status,
          dispatch: { ...s.dispatch, status: rt?.dispatchStatus ?? s.dispatch.status },
          documentsStale: !!rt?.documentsStale,
          consigneeReceiptAt: rt?.consigneeReceiptAt ?? s.consigneeReceiptAt,
        };
      }),
    [sgRuntime]
  );

  const counts = useMemo(() => {
    const acc: Record<string, number> = {};
    effective.forEach((s) => (acc[s.status] = (acc[s.status] ?? 0) + 1));
    return acc;
  }, [effective]);

  const filtered = effective.filter((s) => {
    if (statusFilter !== "전체" && s.status !== statusFilter) return false;
    if (modeFilter !== "전체" && s.mode !== modeFilter) return false;
    if (q && !(`${s.id} ${s.customer} ${s.partner} ${s.destination}`.toLowerCase().includes(q.toLowerCase()))) return false;
    // 거래처입고완료 SG 만 날짜 필터 적용 (다른 status SG 는 항상 표시)
    if (s.status === "거래처입고완료" && dateBasis) {
      let target: string | undefined;
      if (dateBasis === "consigneeReceiptAt") target = s.consigneeReceiptAt;
      else if (dateBasis === "dueDate")       target = s.dueDate;
      else if (dateBasis === "createdAt")     target = s.createdAt?.slice(0, 10);
      if (!target || target !== dateValue) return false;
    }
    return true;
  });

  // 거래처입고완료 SG 통계 (필터 안내용)
  const consigneeStats = useMemo(() => {
    const all = effective.filter((s) => s.status === "거래처입고완료");
    const shown = filtered.filter((s) => s.status === "거래처입고완료").length;
    return { total: all.length, shown };
  }, [effective, filtered]);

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
            setDateBasis("consigneeReceiptAt");
            setDateValue(TODAY);
          }}
          className="text-[12px] text-[var(--muted)] hover:text-[var(--text)]"
        >
          초기화
        </button>
      </div>

      {/* 거래처입고완료 날짜 필터 */}
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-md p-3 flex items-center gap-3 flex-wrap">
        <div className="text-[12px] text-[var(--muted)] flex items-center gap-1.5">
          <span className="text-[10px] px-1.5 py-0.5 rounded bg-purple-50 text-purple-700 border border-purple-200 font-medium">
            거래처입고완료
          </span>
          기본은 오늘 입고된 건만 표시
        </div>
        <div className="h-5 w-px bg-[var(--border)]" />
        <label className="text-[12px] flex items-center gap-1.5">
          기준일
          <select
            value={dateBasis ?? "all"}
            onChange={(e) => {
              const v = e.target.value;
              setDateBasis(v === "all" ? null : (v as DateBasis));
            }}
            className="h-7 px-2 text-[12px] border border-[var(--border)] rounded outline-none focus:border-[var(--primary)]"
          >
            <option value="consigneeReceiptAt">거래처입고완료일</option>
            <option value="dueDate">출고예정일</option>
            <option value="createdAt">출고지시일</option>
            <option value="all">전체 기간 (필터 해제)</option>
          </select>
        </label>
        {dateBasis && (
          <>
            <input
              type="date"
              value={dateValue}
              onChange={(e) => setDateValue(e.target.value)}
              className="h-7 px-2 text-[12px] border border-[var(--border)] rounded outline-none focus:border-[var(--primary)]"
            />
            <button
              onClick={() => setDateValue(TODAY)}
              className="h-7 px-2.5 text-[12px] rounded border border-[var(--border)] bg-white hover:bg-[var(--bg)]"
            >
              오늘
            </button>
          </>
        )}
        <div className="flex-1" />
        <div className="text-[11px] text-[var(--muted)] tabular-nums">
          {consigneeStats.shown}/{consigneeStats.total} 건 표시
        </div>
      </div>

      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-md overflow-x-auto">
        <table className="w-full text-[13px] min-w-[1100px]">
          <thead className="bg-[var(--bg)] text-[12px] text-[var(--muted)]">
            <tr className="text-left">
              <th className="px-4 py-2.5 w-[130px] font-medium whitespace-nowrap">SG ID</th>
              <th className="px-3 py-2.5 w-[110px] font-medium whitespace-nowrap">출고예정일</th>
              <th className="px-3 py-2.5 font-medium whitespace-nowrap">고객사</th>
              <th className="px-3 py-2.5 font-medium whitespace-nowrap">거래처</th>
              <th className="px-3 py-2.5 font-medium whitespace-nowrap">착지</th>
              <th className="px-3 py-2.5 w-[60px] font-medium whitespace-nowrap">운송</th>
              <th className="px-3 py-2.5 w-[60px] font-medium text-right whitespace-nowrap">SO</th>
              <th className="px-3 py-2.5 w-[140px] font-medium text-right whitespace-nowrap">수량</th>
              <th className="px-3 py-2.5 w-[110px] font-medium whitespace-nowrap">작업 상태</th>
              <th className="px-3 py-2.5 w-[110px] font-medium whitespace-nowrap">배차 상태</th>
              <th className="px-3 py-2.5 w-[80px] font-medium whitespace-nowrap text-center">요청사항</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((s) => {
              const sos = getSosBySg(s.id);
              const flagged = s.status === "보류";
              // 활성 SO 만 합산 (취소된 SO 는 제외)
              const activeSos = sos.filter((so) => (soRuntime[so.id]?.status ?? so.status) !== "취소");
              const cancelledCount = sos.length - activeSos.length;
              const totalItems   = activeSos.reduce((a, b) => a + b.itemQty, 0);
              const totalBoxes   = activeSos.reduce((a, b) => a + b.boxQty, 0);
              const totalPallets = activeSos.reduce((a, b) => a + b.palletQty, 0);
              return (
                <tr
                  key={s.id}
                  className={`border-t border-[var(--border)] hover:bg-[var(--bg)] cursor-pointer ${
                    flagged ? "bg-[#fffaf0]" : ""
                  }`}
                  style={
                    flagged
                      ? { boxShadow: "inset 3px 0 0 #d97706" }
                      : undefined
                  }
                  onClick={() => (window.location.href = `/sg/${s.id}`)}
                >
                  <td className="px-4 py-3 whitespace-nowrap">
                    <div className="flex items-center gap-1.5">
                      <Link href={`/sg/${s.id}`} className="text-[var(--primary)] font-medium">
                        {s.id}
                      </Link>
                      {s.documentsStale && (
                        <span
                          title="문서 재출력 필요"
                          className="text-[10px] px-1 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200 font-medium"
                        >
                          ⚠ 재출력
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-3 py-3 whitespace-nowrap tabular-nums">{s.dueDate}</td>
                  <td className="px-3 py-3 whitespace-nowrap font-medium">{s.customer}</td>
                  <td className="px-3 py-3 whitespace-nowrap">{s.partner}</td>
                  <td className="px-3 py-3 whitespace-nowrap">{s.destination}</td>
                  <td className="px-3 py-3 whitespace-nowrap">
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
                  <td className="px-3 py-3 text-right tabular-nums">
                    <div className="leading-tight">
                      <div>{activeSos.length}</div>
                      {cancelledCount > 0 && (
                        <div className="text-[10px] text-slate-500 mt-0.5">+{cancelledCount} 취소</div>
                      )}
                    </div>
                  </td>
                  <td className="px-3 py-2 text-right whitespace-nowrap">
                    <div className="leading-tight">
                      <div className="text-[14px] font-semibold tabular-nums">
                        {totalItems.toLocaleString()}{" "}
                        <span className="text-[11px] font-normal text-[var(--muted)]">ea</span>
                      </div>
                      <div className="text-[11px] text-[var(--muted)] tabular-nums mt-0.5">
                        {totalPallets > 0 && <>{totalPallets} PL · </>}
                        {totalBoxes} CT
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-3 whitespace-nowrap">
                    <StatusBadge status={s.status} />
                  </td>
                  <td className="px-3 py-3 whitespace-nowrap">
                    {s.mode === "택배" ? (
                      <span
                        className="text-[11px] text-[var(--muted)]"
                        title="택배 운송은 배차가 필요하지 않습니다"
                      >
                        택배 (불필요)
                      </span>
                    ) : (
                      <StatusBadge status={s.dispatch.status} size="sm" />
                    )}
                  </td>
                  <td className="px-3 py-3 text-center">
                    {s.famRequest ? (
                      <Popover
                        label="FAM 요청사항 보기"
                        icon={<DocumentIcon />}
                      >
                        <RequestPopoverContent request={s.famRequest} />
                      </Popover>
                    ) : (
                      <span className="text-[var(--muted)]">–</span>
                    )}
                  </td>
                </tr>
              );
            })}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={10} className="px-4 py-10 text-center text-[var(--muted)]">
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

function RequestPopoverContent({ request }: { request: FamRequest }) {
  return (
    <div>
      <header className="px-4 py-3 border-b border-[var(--border)] bg-[var(--bg)]">
        <div className="text-[11px] text-[var(--muted)] uppercase tracking-wide">FAM 요청사항</div>
        <div className="text-[11px] text-[var(--muted)] mt-1 tabular-nums">
          {request.at} · {request.by}
        </div>
      </header>
      <div className="px-4 py-3 text-[13px] leading-relaxed whitespace-pre-line text-[var(--text)]">
        {request.content}
      </div>
      {request.attachments && request.attachments.length > 0 && (
        <div className="px-4 py-3 border-t border-[var(--border)]">
          <div className="text-[11px] text-[var(--muted)] mb-1.5">첨부파일</div>
          <div className="flex flex-col gap-1">
            {request.attachments.map((a) => (
              <a
                key={a}
                href="#"
                onClick={(e) => e.preventDefault()}
                className="text-[12px] text-[var(--primary)] hover:underline truncate"
              >
                📎 {a}
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
