"use client";

import { useParams } from "next/navigation";
import Link from "next/link";
import { useState } from "react";
import { getSo } from "@/lib/mock";
import { Card } from "@/components/Card";
import { Button } from "@/components/Button";
import { StatusBadge } from "@/components/StatusBadge";
import { Modal } from "@/components/Modal";

export default function SoDetail() {
  const params = useParams<{ id: string }>();
  const so = getSo(params.id);

  const [exceptionOpen, setExceptionOpen] = useState(false);
  const [holdOpen, setHoldOpen] = useState(false);
  const [reallocOpen, setReallocOpen] = useState(false);
  const [exceptionLogged, setExceptionLogged] = useState(!!so?.exception);
  const [onHold, setOnHold] = useState(!!so?.exception?.onHold);

  if (!so) {
    return (
      <div className="text-center py-20">
        <p className="text-[var(--muted)]">SO를 찾을 수 없습니다.</p>
        <Link href="/" className="text-[var(--primary)] mt-3 inline-block">목록으로</Link>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div>
        <div className="text-[12px] text-[var(--muted)] mb-1">
          <Link href="/" className="hover:underline">출고주문관리</Link>
          <span className="mx-1">›</span>
          <Link href={`/sg/${so.sgId}`} className="hover:underline">{so.sgId}</Link>
          <span className="mx-1">›</span>
          <span>SO 상세</span>
        </div>
        <div className="flex items-center gap-3">
          <h1 className="text-[20px] font-semibold">{so.id}</h1>
          <StatusBadge status={so.status} />
          <span className={`text-[12px] px-1.5 py-0.5 rounded border ${
            so.mode === "화물" ? "border-slate-300 text-slate-700" : "border-blue-200 text-blue-700 bg-blue-50"
          }`}>{so.mode}</span>
        </div>
        <div className="text-[13px] text-[var(--muted)] mt-1.5">
          PO {so.poId} · {so.partner} · {so.destination} · 출고일 {so.dueDate}
        </div>
      </div>

      <div className="grid grid-cols-[1fr_320px] gap-5">
        <div className="space-y-5 min-w-0">
          {/* 기본 정보 / 수량 */}
          <Card title="기본 정보">
            <div className="grid grid-cols-3 gap-3 text-[13px]">
              <Stat label="Item 수량" value={so.itemQty.toLocaleString()} />
              <Stat label="박스 수량" value={so.boxQty.toString()} />
              <Stat label="Pallet 수량" value={so.palletQty.toString()} />
            </div>
          </Card>

          {/* 검수 */}
          <Card title="검수">
            <div className="text-[12px] text-[var(--muted)] mb-3">
              주문 수량 / 피킹 수량 / 누락·구성·실재고 확인 후 피킹 완료 처리합니다.
            </div>
            <table className="w-full text-[13px] border border-[var(--border)] rounded overflow-hidden">
              <thead className="bg-[var(--bg)] text-[12px] text-[var(--muted)]">
                <tr className="text-left">
                  <th className="px-3 py-2 font-medium">SKU</th>
                  <th className="px-3 py-2 font-medium">품명</th>
                  <th className="px-3 py-2 font-medium">로케이션</th>
                  <th className="px-3 py-2 font-medium text-right">주문</th>
                  <th className="px-3 py-2 font-medium text-right">피킹</th>
                  <th className="px-3 py-2 font-medium text-right">차이</th>
                </tr>
              </thead>
              <tbody>
                {so.items.map((it) => {
                  const d = it.pickedQty - it.orderedQty;
                  return (
                    <tr key={it.sku} className="border-t border-[var(--border)]">
                      <td className="px-3 py-2 text-[12px] tabular-nums">{it.sku}</td>
                      <td className="px-3 py-2">{it.name}</td>
                      <td className="px-3 py-2 text-[12px] tabular-nums">{it.location}</td>
                      <td className="px-3 py-2 text-right tabular-nums">{it.orderedQty}</td>
                      <td className="px-3 py-2 text-right tabular-nums">{it.pickedQty}</td>
                      <td className={`px-3 py-2 text-right tabular-nums ${d === 0 ? "text-[var(--muted)]" : "text-red-600 font-medium"}`}>
                        {d === 0 ? "0" : d}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            <div className="mt-3 grid grid-cols-3 gap-2 text-[12px]">
              <label className="flex items-center gap-1.5"><input type="checkbox" /> 누락 없음 확인</label>
              <label className="flex items-center gap-1.5"><input type="checkbox" /> 구성 이상 없음 확인</label>
              <label className="flex items-center gap-1.5"><input type="checkbox" /> 실재고 일치 확인</label>
            </div>

            <div className="flex justify-end gap-2 mt-4 pt-3 border-t border-[var(--border)]">
              <Button variant="danger" onClick={() => setExceptionOpen(true)}>Exception 기록</Button>
              <Button onClick={() => setReallocOpen(true)}>재할당</Button>
              <Button variant="primary">피킹 완료 처리</Button>
            </div>
          </Card>

          {/* 재할당 (히스토리) */}
          <Card title="재할당 / Pickticket">
            <div className="text-[12px] text-[var(--muted)] mb-3">
              로케이션에 재고가 없을 때 같은 전산 피킹 조건의 다른 재고로 재할당할 수 있습니다.
            </div>
            <table className="w-full text-[12px] border border-[var(--border)] rounded overflow-hidden">
              <thead className="bg-[var(--bg)] text-[11px] text-[var(--muted)]">
                <tr className="text-left">
                  <th className="px-3 py-1.5 font-medium">버전</th>
                  <th className="px-3 py-1.5 font-medium">생성 시각</th>
                  <th className="px-3 py-1.5 font-medium">로케이션 변경</th>
                  <th className="px-3 py-1.5 font-medium">상태</th>
                  <th className="px-3 py-1.5"></th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-t border-[var(--border)]">
                  <td className="px-3 py-1.5">v1</td>
                  <td className="px-3 py-1.5 tabular-nums">2026-05-20 08:05</td>
                  <td className="px-3 py-1.5 text-[var(--muted)]">A-12-3 / A-12-4</td>
                  <td className="px-3 py-1.5"><span className="text-[var(--muted)]">이전 버전</span></td>
                  <td className="px-3 py-1.5 text-right"><Button size="sm" variant="ghost">출력</Button></td>
                </tr>
                <tr className="border-t border-[var(--border)] bg-blue-50/40">
                  <td className="px-3 py-1.5 font-medium">v2 (최신)</td>
                  <td className="px-3 py-1.5 tabular-nums">2026-05-20 10:42</td>
                  <td className="px-3 py-1.5">A-12-3 → A-13-1</td>
                  <td className="px-3 py-1.5"><span className="text-blue-700">최신</span></td>
                  <td className="px-3 py-1.5 text-right"><Button size="sm">출력</Button></td>
                </tr>
              </tbody>
            </table>
          </Card>
        </div>

        <aside className="space-y-4">
          <Card title="작업 상태 이력">
            <ol className="space-y-2.5">
              {so.statusHistory.map((h, i) => (
                <li key={i} className="flex gap-2.5 text-[12px]">
                  <span className="tabular-nums text-[var(--muted)] w-[110px] shrink-0">{h.at}</span>
                  <div>
                    <div className="font-medium">{h.status}</div>
                    <div className="text-[var(--muted)]">{h.by}</div>
                  </div>
                </li>
              ))}
            </ol>
          </Card>

          {so.exception && (
            <Card title="Exception / On Hold">
              <div className="text-[11px] text-[var(--muted)] mb-1">
                {so.exception.at} · {so.exception.by}
              </div>
              <div className="text-[13px] mb-3">{so.exception.reason}</div>
              {so.exception.onHold && (
                <div className="bg-amber-50 border border-amber-200 rounded p-2.5 mb-2">
                  <div className="text-[11px] text-amber-700 mb-0.5">
                    On Hold · {so.exception.onHold.at}
                  </div>
                  <div className="text-[12px] text-amber-900">{so.exception.onHold.reason}</div>
                </div>
              )}
              {so.exception.famMemo && (
                <div className="bg-purple-50 border border-purple-200 rounded p-2.5">
                  <div className="text-[11px] text-purple-700 mb-0.5">FAM 메모</div>
                  <div className="text-[12px] text-purple-900">{so.exception.famMemo}</div>
                </div>
              )}
              {!so.exception.onHold && (
                <Button size="sm" className="mt-3 w-full" onClick={() => setHoldOpen(true)}>
                  On Hold로 전환
                </Button>
              )}
            </Card>
          )}
        </aside>
      </div>

      {/* Exception Modal */}
      <Modal
        open={exceptionOpen}
        title="Exception 기록"
        onClose={() => setExceptionOpen(false)}
        footer={
          <>
            <Button onClick={() => setExceptionOpen(false)}>취소</Button>
            <Button variant="primary" onClick={() => { setExceptionLogged(true); setExceptionOpen(false); }}>저장</Button>
          </>
        }
      >
        <div className="space-y-3">
          <label className="block">
            <div className="text-[12px] text-[var(--muted)] mb-1">Exception 사유 (필수)</div>
            <textarea className="w-full h-24 border border-[var(--border)] rounded p-2 text-[13px] outline-none focus:border-[var(--primary)]" placeholder="예: A-08-2 실재고 부족 (요청 200, 실재고 140)" />
          </label>
          <label className="block">
            <div className="text-[12px] text-[var(--muted)] mb-1">첨부파일 (선택)</div>
            <input type="file" className="text-[12px]" />
          </label>
        </div>
      </Modal>

      {/* On Hold Modal */}
      <Modal
        open={holdOpen}
        title="On Hold로 전환"
        onClose={() => setHoldOpen(false)}
        footer={
          <>
            <Button onClick={() => setHoldOpen(false)}>취소</Button>
            <Button variant="primary" onClick={() => { setOnHold(true); setHoldOpen(false); }}>전환</Button>
          </>
        }
      >
        <label className="block">
          <div className="text-[12px] text-[var(--muted)] mb-1">전환 사유 (필수)</div>
          <textarea className="w-full h-24 border border-[var(--border)] rounded p-2 text-[13px] outline-none focus:border-[var(--primary)]" placeholder="고객사·AM 판단이 필요한 사유" />
        </label>
        <div className="mt-3 text-[12px] text-amber-700 bg-amber-50 border border-amber-200 rounded p-2">
          취소는 고객사 또는 AM 최종 확인 후에만 처리되며, FM 단독으로 취소할 수 없습니다.
        </div>
      </Modal>

      {/* Realloc Modal */}
      <Modal
        open={reallocOpen}
        title="재할당"
        onClose={() => setReallocOpen(false)}
        footer={
          <>
            <Button onClick={() => setReallocOpen(false)}>취소</Button>
            <Button variant="primary" onClick={() => setReallocOpen(false)}>재할당 확정</Button>
          </>
        }
      >
        <div className="space-y-3">
          <div>
            <div className="text-[12px] text-[var(--muted)] mb-1">기존 로케이션</div>
            <div className="bg-[var(--bg)] border border-[var(--border)] rounded px-2.5 py-2 text-[13px] tabular-nums">A-12-3</div>
          </div>
          <label className="block">
            <div className="text-[12px] text-[var(--muted)] mb-1">새 로케이션 (같은 피킹 조건)</div>
            <select className="w-full h-9 border border-[var(--border)] rounded px-2 text-[13px]">
              <option>A-13-1 (가용재고 240)</option>
              <option>A-13-2 (가용재고 180)</option>
            </select>
          </label>
          <label className="block">
            <div className="text-[12px] text-[var(--muted)] mb-1">재할당 사유 (필수)</div>
            <textarea className="w-full h-20 border border-[var(--border)] rounded p-2 text-[13px] outline-none focus:border-[var(--primary)]" placeholder="예: 원 로케이션 실재고 부족" />
          </label>
          <div className="text-[12px] text-[var(--muted)]">
            확정 후 Pickticket 재생성 버튼이 활성화되며, 이전 버전과 최신 버전이 구분되어 보관됩니다.
          </div>
        </div>
      </Modal>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-[var(--bg)] border border-[var(--border)] rounded p-3">
      <div className="text-[11px] text-[var(--muted)]">{label}</div>
      <div className="text-[18px] font-semibold mt-1 tabular-nums">{value}</div>
    </div>
  );
}
