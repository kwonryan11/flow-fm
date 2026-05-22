"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { sgs as initialSgs, sos as initialSos } from "@/lib/mock";
import { Card } from "@/components/Card";
import { Button } from "@/components/Button";
import { Modal } from "@/components/Modal";
import {
  AmDecisionType,
  POST_DOCUMENT_STEPS,
  deriveSgStatusFromStep,
  useAllSgRuntime,
  useAllSoRuntime,
  useUpdateSg,
  useUpdateSo,
} from "@/lib/store";
import { StatusBadge } from "@/components/StatusBadge";
import type { SgStatus } from "@/lib/types";

/**
 * AM 결정 화면 — FM 부분과 분리된 별도 메뉴.
 * 창고에서 발생한 보류 SO 를 AM 이 검토해
 * 1) 재개 (PO 수정 후 즉시 진행)
 * 2) 출고 취소
 * 3) 다음 윈도우 이월
 * 중 하나를 결정한다.
 */
export default function AmDecisionsPage() {
  const sgRuntime = useAllSgRuntime();
  const soRuntime = useAllSoRuntime();

  // SO 들 중 보류 또는 이미 AM 결정이 기록된 것
  const pending = useMemo(
    () =>
      initialSos
        .map((so) => {
          const rt = soRuntime[so.id];
          const status = rt?.status ?? so.status;
          const onHold =
            rt?.onHold ??
            (so.onHold
              ? { reason: so.onHold.reason, at: so.onHold.at, by: so.onHold.by }
              : null);
          return { so, status, onHold, decision: rt?.amDecision ?? null };
        })
        .filter((row) => row.onHold || row.decision)
        .map((row) => {
          const sg = initialSgs.find((s) => s.id === row.so.sgId);
          const sgStatus = sgRuntime[row.so.sgId]?.status ?? sg?.status;
          return { ...row, sg, sgStatus };
        }),
    [sgRuntime, soRuntime]
  );

  const open = pending.filter((p) => !p.decision);
  const decided = pending.filter((p) => p.decision);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-[20px] font-semibold">AM 결정</h1>
        <p className="text-[13px] text-[var(--muted)] mt-1">
          FM 창고에서 발생한 보류 건을 AM 이 검토해 진행 방향을 결정합니다.
          이 화면은 FM 메뉴와 분리된 AM 전용 화면입니다.
        </p>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <SummaryCard label="처리 대기" value={open.length} tone="amber" />
        <SummaryCard label="결정 완료" value={decided.length} tone="muted" />
        <SummaryCard label="총 보류" value={pending.length} tone="muted" />
      </div>

      <Card title="처리 대기">
        {open.length === 0 ? (
          <div className="text-[12px] text-[var(--muted)] py-2">처리 대기 중인 보류 건이 없습니다.</div>
        ) : (
          <div className="space-y-3">
            {open.map((row) => (
              <DecisionRow key={row.so.id} row={row} />
            ))}
          </div>
        )}
      </Card>

      {decided.length > 0 && (
        <Card title="최근 결정 이력">
          <div className="space-y-2">
            {decided.map((row) => (
              <div key={row.so.id} className="flex items-center justify-between border border-[var(--border)] rounded p-3 text-[13px]">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <Link href={`/so/${row.so.id}`} className="text-[var(--primary)] font-medium">{row.so.id}</Link>
                    <span className="text-[var(--muted)] text-[12px]">{row.so.partner}</span>
                  </div>
                  <div className="text-[11px] text-[var(--muted)] mt-0.5">
                    {row.decision!.at} · {row.decision!.by} · {row.decision!.reason}
                  </div>
                </div>
                <DecisionBadge type={row.decision!.type} />
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}

function SummaryCard({ label, value, tone }: { label: string; value: number; tone: "amber" | "muted" }) {
  const cls =
    tone === "amber"
      ? "border-amber-200 bg-amber-50 text-amber-800"
      : "border-[var(--border)] bg-[var(--surface)]";
  return (
    <div className={`border rounded-md p-3 ${cls}`}>
      <div className="text-[12px]">{label}</div>
      <div className="text-[22px] font-semibold mt-1 leading-none tabular-nums">{value}</div>
    </div>
  );
}

function DecisionBadge({ type }: { type: AmDecisionType }) {
  const map: Record<AmDecisionType, { label: string; cls: string }> = {
    resume: { label: "재개", cls: "bg-emerald-50 text-emerald-700 border-emerald-200" },
    cancel: { label: "취소", cls: "bg-red-50 text-red-700 border-red-200" },
    defer:  { label: "이월", cls: "bg-slate-100 text-slate-700 border-slate-300" },
  };
  const m = map[type];
  return <span className={`text-[12px] px-1.5 py-0.5 rounded border font-medium ${m.cls}`}>{m.label}</span>;
}

interface RowData {
  so: typeof initialSos[number];
  status: string;
  onHold: { reason: string; at: string; by: string } | null;
  decision: { type: AmDecisionType; reason: string; at: string; by: string } | null;
  sg?: typeof initialSgs[number];
  sgStatus?: string;
}

function DecisionRow({ row }: { row: RowData }) {
  const allSo = useAllSoRuntime();
  const allSg = useAllSgRuntime();
  const updateSo = useUpdateSo();
  const updateSg = useUpdateSg();
  const [openModal, setOpenModal] = useState<AmDecisionType | null>(null);
  const [reason, setReason] = useState("");
  // 재개 시 원 SO 의 SKU 별 수정된 수량 (보류 원인 SO 만 편집 가능)
  const [editedQty, setEditedQty] = useState<Record<string, number>>(() =>
    Object.fromEntries(row.so.items.map((it) => [it.sku, it.orderedQty]))
  );

  // 같은 PO 의 모든 SO (이 결정의 적용 대상)
  const poSos = initialSos.filter((s) => s.poId === row.so.poId);

  // 수량이 변경된 SKU 만 override 로 저장
  const itemOverrides: Record<string, number> = {};
  row.so.items.forEach((it) => {
    if (editedQty[it.sku] !== it.orderedQty) {
      itemOverrides[it.sku] = editedQty[it.sku];
    }
  });
  const hasQtyChange = Object.keys(itemOverrides).length > 0;

  function commit(type: AmDecisionType) {
    const at = new Date().toISOString().slice(0, 16).replace("T", " ");
    const decision = { type, reason: reason.trim(), at, by: "AM 이지수" };

    // 1) 같은 PO 의 모든 SO 에 동일 결정 적용
    poSos.forEach((targetSo) => {
      if (type === "resume") {
        // 보류 원인 SO 만 수량 변경 적용 (다른 PO 형제는 단순 재개)
        const isOriginSo = targetSo.id === row.so.id;
        // 수량이 바뀐 SKU 의 picked 는 새 주문값으로 동기화 (기존 picked 가 있어도 덮어씀)
        let resumedPicked: Record<string, number> | undefined;
        if (isOriginSo && hasQtyChange) {
          const curPicked = allSo[targetSo.id]?.picked ?? {};
          resumedPicked = { ...curPicked };
          for (const sku of Object.keys(itemOverrides)) {
            resumedPicked[sku] = itemOverrides[sku];
          }
        }
        updateSo(targetSo.id, {
          amDecision: decision,
          onHold: null,
          status: "작업시작",
          ...(isOriginSo && hasQtyChange
            ? { itemOverrides, picked: resumedPicked }
            : {}),
        });
      } else {
        updateSo(targetSo.id, { amDecision: decision, status: "취소" });
      }
    });

    // 2) 영향받은 SG 들의 상태 재평가
    const affectedSgIds = Array.from(new Set(poSos.map((s) => s.sgId)));
    const poSoIds = new Set(poSos.map((s) => s.id));

    affectedSgIds.forEach((sgId) => {
      const sgSos = initialSos.filter((s) => s.sgId === sgId);
      const sgRt = allSg[sgId];
      const sgInitial = initialSgs.find((s) => s.id === sgId);
      const currentStep = sgRt?.currentStep ?? sgInitial?.currentStep ?? "assign";
      const wasPastDocs = POST_DOCUMENT_STEPS.has(currentStep);

      // 이 결정 적용 후 SG 내 SO 들의 effective 상태 계산
      const effectiveSoStatuses = sgSos.map((s) => {
        if (poSoIds.has(s.id)) return type === "resume" ? "작업시작" : "취소";
        return allSo[s.id]?.status ?? s.status;
      });

      const allCancelled = effectiveSoStatuses.every((st) => st === "취소");
      const stillHasHold = effectiveSoStatuses.some((st) => st === "보류");
      const hasActive = effectiveSoStatuses.some((st) => st !== "취소");

      // 케이스 분기
      if (allCancelled) {
        updateSg(sgId, { status: "취소" });
        return;
      }

      // 남은 보류 SO 가 있으면 SG 는 그대로 보류 유지
      if (stillHasHold) {
        const patch: { status?: SgStatus; documentsStale?: boolean } = { status: "보류" };
        if (wasPastDocs && hasActive) patch.documentsStale = true;
        updateSg(sgId, patch);
        return;
      }

      // 보류 해제 — SG 도 step 기준 정상 상태로 복귀
      const restoredStatus = deriveSgStatusFromStep(currentStep);
      const patch: { status: SgStatus; documentsStale?: boolean } = { status: restoredStatus };
      // 취소·이월·재개 모두 문서 영향 — past-docs 였으면 재출력 필요
      if (wasPastDocs && hasActive) patch.documentsStale = true;
      updateSg(sgId, patch);
    });

    setReason("");
    setOpenModal(null);
  }

  return (
    <div className="border border-[var(--border)] rounded-md p-3">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <Link href={`/so/${row.so.id}`} className="text-[var(--primary)] font-medium text-[14px]">
              {row.so.id}
            </Link>
            <span className="text-[12px] text-[var(--muted)]">·</span>
            <Link href={`/sg/${row.so.sgId}`} className="text-[12px] text-[var(--primary)]">
              {row.so.sgId}
            </Link>
            <StatusBadge status={row.status as never} size="sm" />
          </div>
          <div className="text-[12px] text-[var(--muted)] mt-1">
            {row.so.partner} · {row.so.destination} · 출고예정 {row.so.dueDate}
          </div>

          {row.onHold && (
            <div className="mt-1.5 border-l-[3px] border-amber-400 bg-amber-50/60 px-3 py-2 rounded">
              <div className="text-[11px] text-amber-700">
                On Hold · {row.onHold.at} · {row.onHold.by}
              </div>
              <div className="text-[12px] text-[var(--text)] mt-0.5">{row.onHold.reason}</div>
            </div>
          )}
          {row.so.onHold?.famMemo && (
            <div className="mt-1.5 border-l-[3px] border-purple-400 bg-purple-50/60 px-3 py-2 rounded">
              <div className="text-[11px] text-purple-700">FAM 조정 메모</div>
              <div className="text-[12px] text-[var(--text)] mt-0.5">{row.so.onHold.famMemo}</div>
            </div>
          )}
        </div>
      </div>

      <div className="flex justify-end gap-2 mt-3 pt-3 border-t border-[var(--border)]">
        <Button variant="ghost" onClick={() => setOpenModal("defer")}>
          PO 수정 후 이월
        </Button>
        <Button variant="danger" onClick={() => setOpenModal("cancel")}>
          출고 취소
        </Button>
        <Button variant="primary" onClick={() => setOpenModal("resume")}>
          PO 수정 후 즉시 진행
        </Button>
      </div>

      <Modal
        open={!!openModal}
        title={
          openModal === "resume"
            ? "재개 처리"
            : openModal === "cancel"
            ? "출고 취소"
            : "다음 윈도우 이월"
        }
        onClose={() => { setOpenModal(null); setReason(""); }}
        footer={
          <>
            <Button onClick={() => { setOpenModal(null); setReason(""); }}>취소</Button>
            <Button
              variant={openModal === "cancel" ? "danger" : "primary"}
              disabled={!reason.trim()}
              onClick={() => openModal && commit(openModal)}
            >
              확정
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <div className="text-[12px] text-[var(--muted)]">
            대상 PO: <span className="text-[var(--text)] font-medium">{row.so.poId}</span> · {row.so.partner}
          </div>

          <div className="text-[12px] bg-[var(--bg)] border border-[var(--border)] rounded p-2.5">
            <div className="font-semibold text-[var(--text)] mb-1.5">
              이 결정은 같은 PO 의 {poSos.length} 건 SO 에 모두 적용됩니다.
            </div>
            <ul className="space-y-0.5 pl-3 list-disc text-[var(--muted)]">
              {poSos.map((s) => (
                <li key={s.id} className="tabular-nums">
                  <span className="text-[var(--text)] font-medium">{s.id}</span> · {s.sgId} · {s.destination}
                </li>
              ))}
            </ul>
          </div>

          {openModal === "resume" && (
            <>
              <div className="text-[12px] text-emerald-700 bg-emerald-50 border border-emerald-200 rounded p-2">
                PO 수정 내용을 반영합니다. 필요하면 보류 원인 SO 의 주문 수량을 수정한 뒤 재개하세요.
                PO 내 모든 SO 가 작업 가능 상태로 복귀합니다.
              </div>

              <div className="border border-[var(--border)] rounded overflow-hidden">
                <div className="px-3 py-1.5 bg-[var(--bg)] text-[11px] text-[var(--muted)] flex items-center justify-between">
                  <span>
                    <span className="font-semibold text-[var(--text)]">{row.so.id}</span> 주문 수량 수정
                  </span>
                  {hasQtyChange && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200 font-medium">
                      변경됨
                    </span>
                  )}
                </div>
                <table className="w-full text-[12px]">
                  <thead className="text-[11px] text-[var(--muted)] bg-[var(--bg)]">
                    <tr className="text-left">
                      <th className="px-3 py-1.5 font-medium">SKU</th>
                      <th className="px-3 py-1.5 font-medium">품명</th>
                      <th className="px-3 py-1.5 font-medium text-right">원래 수량</th>
                      <th className="px-3 py-1.5 font-medium text-right w-[110px]">변경 수량</th>
                      <th className="px-3 py-1.5 font-medium text-right">Δ</th>
                    </tr>
                  </thead>
                  <tbody>
                    {row.so.items.map((it) => {
                      const v = editedQty[it.sku] ?? it.orderedQty;
                      const d = v - it.orderedQty;
                      return (
                        <tr key={it.sku} className="border-t border-[var(--border)]">
                          <td className="px-3 py-1.5 tabular-nums">{it.sku}</td>
                          <td className="px-3 py-1.5">{it.name}</td>
                          <td className="px-3 py-1.5 text-right tabular-nums text-[var(--muted)]">
                            {it.orderedQty}
                          </td>
                          <td className="px-3 py-1.5 text-right">
                            <input
                              type="number"
                              min={0}
                              value={v}
                              onChange={(e) =>
                                setEditedQty((cur) => ({
                                  ...cur,
                                  [it.sku]: Math.max(0, Number(e.target.value) || 0),
                                }))
                              }
                              className="w-20 h-7 px-2 border border-[var(--border)] rounded text-right tabular-nums text-[12px] outline-none focus:border-[var(--primary)]"
                            />
                          </td>
                          <td
                            className={`px-3 py-1.5 text-right tabular-nums font-medium ${
                              d === 0
                                ? "text-[var(--muted)]"
                                : d < 0
                                ? "text-red-600"
                                : "text-emerald-700"
                            }`}
                          >
                            {d === 0 ? "0" : d > 0 ? `+${d}` : d}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              {hasQtyChange && poSos.length > 1 && (
                <div className="text-[11px] text-[var(--muted)] bg-amber-50 border border-amber-200 rounded p-2">
                  수량 변경은 보류 원인 <b className="text-[var(--text)]">{row.so.id}</b> 에만
                  적용됩니다. 같은 PO 의 다른 SO 는 단순 재개됩니다.
                </div>
              )}
            </>
          )}
          {openModal === "cancel" && (
            <div className="text-[12px] text-red-700 bg-red-50 border border-red-200 rounded p-2">
              PO 내 모든 SO 가 즉시 취소됩니다. 일부 SO 가 취소된 SG 는 남은 SO 의 문서를 재출력해야 합니다 (FM 화면에 알림 표시).
            </div>
          )}
          {openModal === "defer" && (
            <div className="text-[12px] text-slate-700 bg-slate-50 border border-slate-200 rounded p-2">
              현재 윈도우의 출고는 취소되고, 차기 윈도우에서 재진행됩니다. SG 의 남은 SO 는 문서를 재출력해 진행하세요.
            </div>
          )}
          <label className="block">
            <div className="text-[12px] text-[var(--muted)] mb-1">결정 사유 (필수)</div>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full h-20 border border-[var(--border)] rounded p-2 text-[13px] outline-none focus:border-[var(--primary)]"
              placeholder="고객사 확인 결과·결정 근거 등"
            />
          </label>
        </div>
      </Modal>
    </div>
  );
}
