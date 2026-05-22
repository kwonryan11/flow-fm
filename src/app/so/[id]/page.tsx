"use client";

import { useParams } from "next/navigation";
import Link from "next/link";
import { useMemo, useState } from "react";
import { effectiveOrderedQty, getSiblingSosByPo, getSo } from "@/lib/mock";
import { Card } from "@/components/Card";
import { Button } from "@/components/Button";
import { StatusBadge } from "@/components/StatusBadge";
import { Modal } from "@/components/Modal";
import { useAllSoRuntime, useSoRuntime, useUpdateSg, useUpdateSo } from "@/lib/store";

export default function SoDetail() {
  const params = useParams<{ id: string }>();
  const so = getSo(params.id);
  const { state: soRuntime, update } = useSoRuntime(params.id);
  const allSo = useAllSoRuntime();
  const updateAnySo = useUpdateSo();
  const updateAnySg = useUpdateSg();
  const siblings = getSiblingSosByPo(params.id);

  // PO 연쇄 대상: 같은 PO 의 다른 SO 중 아직 진행 가능한 상태(취소/출고완료/거래처입고완료 제외)
  const cascadeTargets = siblings.filter((sib) => {
    const st = allSo[sib.id]?.status ?? sib.status;
    return st !== "취소" && st !== "출고완료";
  });

  const status = soRuntime?.status ?? so?.status ?? "작업대기";
  const picked = soRuntime?.picked ?? Object.fromEntries((so?.items ?? []).map((it) => [it.sku, it.pickedQty]));
  const checks = soRuntime?.checks ?? { missing: false, composition: false, realStock: false };
  const onHold = soRuntime?.onHold ?? null;
  const amDecision = soRuntime?.amDecision ?? null;
  const initialOnHold = so?.onHold ? true : false;

  function setStatus(s: typeof status) { update({ status: s }); }
  function setPicked(updater: (cur: Record<string, number>) => Record<string, number>) {
    update({ picked: updater(picked) });
  }
  function setChecks(updater: (cur: typeof checks) => typeof checks) {
    update({ checks: updater(checks) });
  }
  function setOnHold(rec: typeof onHold) { update({ onHold: rec }); }

  const [holdOpen, setHoldOpen] = useState(false);
  const [reallocOpen, setReallocOpen] = useState(false);

  // 모달 입력 임시 상태 (모달 닫히면 의미 없으니 local)
  const [holdInput, setHoldInput] = useState("");
  const [reallocLocation, setReallocLocation] = useState("A-13-1 (가용재고 240)");
  const [reallocReason, setReallocReason] = useState("");

  const itemOverrides = soRuntime?.itemOverrides;
  const totals = useMemo(() => {
    if (!so) return { ordered: 0, picked: 0, diff: 0 };
    const ordered = so.items.reduce(
      (a, b) => a + (itemOverrides?.[b.sku] ?? b.orderedQty),
      0
    );
    const pickedT = so.items.reduce((a, b) => a + (picked[b.sku] ?? 0), 0);
    return { ordered, picked: pickedT, diff: pickedT - ordered };
  }, [so, picked, itemOverrides]);

  if (!so) {
    return (
      <div className="text-center py-20">
        <p className="text-[var(--muted)]">SO를 찾을 수 없습니다.</p>
        <Link href="/" className="text-[var(--primary)] mt-3 inline-block">
          목록으로
        </Link>
      </div>
    );
  }

  const allChecked = checks.missing && checks.composition && checks.realStock;
  const quantityMatch = totals.diff === 0;
  const isBlocked = status === "보류" || !!onHold;
  const canCompletePicking = allChecked && quantityMatch && !isBlocked && status !== "Picked" && status !== "작업완료" && status !== "출고완료";

  function nowIso() {
    return new Date().toISOString().slice(0, 16).replace("T", " ");
  }

  function handleConvertOnHold() {
    if (!holdInput.trim()) return;
    const at = nowIso();
    const by = "FM 박서준";
    const reason = holdInput.trim();
    // 1) 본 SO On Hold
    setOnHold({ reason, at, by });
    setStatus("보류");
    // 2) 같은 PO 의 형제 SO 들 PO 연쇄 On Hold
    cascadeTargets.forEach((sib) => {
      updateAnySo(sib.id, {
        status: "보류",
        onHold: {
          reason: `PO 연쇄 보류 — ${params.id} On Hold (${reason})`,
          at,
          by: `${by} (PO 연쇄)`,
          cascadeFromSoId: params.id,
        },
      });
    });
    // 3) 영향받은 SG 들 모두 보류로 전파 (본 SG + cascade target 의 SG)
    const affectedSgIds = new Set<string>([so!.sgId, ...cascadeTargets.map((t) => t.sgId)]);
    affectedSgIds.forEach((sgId) => updateAnySg(sgId, { status: "보류" }));
    setHoldInput("");
    setHoldOpen(false);
  }
  function handleConfirmRealloc() {
    if (!reallocReason.trim()) return;
    // 프로토타입: 모달 닫기 + 안내 (실제로는 pickticket 새 버전 생성 필요)
    setReallocReason("");
    setReallocOpen(false);
  }
  function handleCompletePicking() {
    setStatus("Picked");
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
          <StatusBadge status={status} />
          <span
            className={`text-[12px] px-1.5 py-0.5 rounded border ${
              so.mode === "화물"
                ? "border-slate-300 text-slate-700"
                : "border-blue-200 text-blue-700 bg-blue-50"
            }`}
          >
            {so.mode}
          </span>
        </div>
        <div className="text-[13px] text-[var(--muted)] mt-1.5 flex items-center gap-1.5 flex-wrap">
          <span>
            PO <span className="font-medium text-[var(--text)]">{so.poId}</span>
          </span>
          {siblings.length > 0 && (
            <span className="text-[11px] px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200">
              PO 분할 {siblings.length + 1}건
            </span>
          )}
          <span>· <span className="font-medium text-[var(--text)]">{so.customer}</span> · {so.partner} · {so.destination} · 출고예정일 {so.dueDate}</span>
        </div>
      </div>

      <div className="grid grid-cols-[1fr_320px] gap-5">
        <div className="space-y-5 min-w-0">
          {/* 기본 정보 */}
          <Card title="기본 정보">
            <div className="grid grid-cols-3 gap-3 text-[13px]">
              <Stat label="Item 수량" value={so.itemQty.toLocaleString()} />
              <Stat label="박스 수량" value={so.boxQty.toString()} />
              <Stat label="Pallet 수량" value={so.palletQty.toString()} />
            </div>
          </Card>

          {/* 검수 */}
          <Card
            title="검수"
            action={
              <div className="text-[12px] text-[var(--muted)]">
                {status === "Picked" || status === "작업완료" || status === "출고완료"
                  ? "검수 완료"
                  : isBlocked
                  ? "보류 처리 중"
                  : "피킹 수량을 입력하세요"}
              </div>
            }
          >
            <div className="text-[12px] text-[var(--muted)] mb-3">
              SKU별 실제 피킹 수량을 입력합니다. 차이가 발생하면 보류 처리 또는 재할당으로 처리하세요.
            </div>
            <table className="w-full text-[13px] border border-[var(--border)] rounded overflow-hidden">
              <thead className="bg-[var(--bg)] text-[12px] text-[var(--muted)]">
                <tr className="text-left">
                  <th className="px-3 py-2 font-medium">SKU</th>
                  <th className="px-3 py-2 font-medium">품명</th>
                  <th className="px-3 py-2 font-medium">로케이션</th>
                  <th className="px-3 py-2 font-medium text-right">주문</th>
                  <th className="px-3 py-2 font-medium text-right w-[120px]">피킹</th>
                  <th className="px-3 py-2 font-medium text-right w-[80px]">차이</th>
                </tr>
              </thead>
              <tbody>
                {so.items.map((it) => {
                  const p = picked[it.sku] ?? 0;
                  const effOrdered = effectiveOrderedQty(so, it.sku, itemOverrides);
                  const wasOverridden = itemOverrides && it.sku in itemOverrides;
                  const d = p - effOrdered;
                  return (
                    <tr key={it.sku} className="border-t border-[var(--border)]">
                      <td className="px-3 py-2 text-[12px] tabular-nums">{it.sku}</td>
                      <td className="px-3 py-2">{it.name}</td>
                      <td className="px-3 py-2 text-[12px] tabular-nums">{it.location}</td>
                      <td className="px-3 py-2 text-right tabular-nums">
                        {wasOverridden ? (
                          <span title={`AM 수정 (원래 ${it.orderedQty})`}>
                            <span className="text-[10px] text-slate-400 line-through mr-1">
                              {it.orderedQty}
                            </span>
                            <span className="text-blue-700 font-medium">{effOrdered}</span>
                          </span>
                        ) : (
                          effOrdered
                        )}
                      </td>
                      <td className="px-3 py-2 text-right">
                        <input
                          type="number"
                          min={0}
                          value={p}
                          disabled={status === "Picked" || status === "작업완료" || status === "출고완료"}
                          onChange={(e) =>
                            setPicked((cur) => ({ ...cur, [it.sku]: Math.max(0, Number(e.target.value) || 0) }))
                          }
                          className="w-24 h-8 px-2 border border-[var(--border)] rounded text-right tabular-nums text-[13px] outline-none focus:border-[var(--primary)] disabled:bg-slate-50 disabled:text-slate-500"
                        />
                      </td>
                      <td
                        className={`px-3 py-2 text-right tabular-nums font-medium ${
                          d === 0
                            ? "text-emerald-700"
                            : d < 0
                            ? "text-red-600"
                            : "text-amber-700"
                        }`}
                      >
                        {d === 0 ? "0" : d > 0 ? `+${d}` : d}
                      </td>
                    </tr>
                  );
                })}
                <tr className="border-t-2 border-[var(--border-strong)] bg-[var(--bg)] text-[13px] font-semibold">
                  <td className="px-3 py-2" colSpan={3}>합계</td>
                  <td className="px-3 py-2 text-right tabular-nums">{totals.ordered}</td>
                  <td className="px-3 py-2 text-right tabular-nums">{totals.picked}</td>
                  <td
                    className={`px-3 py-2 text-right tabular-nums ${
                      totals.diff === 0
                        ? "text-emerald-700"
                        : totals.diff < 0
                        ? "text-red-600"
                        : "text-amber-700"
                    }`}
                  >
                    {totals.diff === 0 ? "0" : totals.diff > 0 ? `+${totals.diff}` : totals.diff}
                  </td>
                </tr>
              </tbody>
            </table>

            <div className="mt-3 grid grid-cols-3 gap-2 text-[12px]">
              <label className="flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={checks.missing}
                  onChange={(e) => setChecks((s) => ({ ...s, missing: e.target.checked }))}
                  disabled={status === "Picked"}
                />
                누락 없음 확인
              </label>
              <label className="flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={checks.composition}
                  onChange={(e) => setChecks((s) => ({ ...s, composition: e.target.checked }))}
                  disabled={status === "Picked"}
                />
                구성 이상 없음 확인
              </label>
              <label className="flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={checks.realStock}
                  onChange={(e) => setChecks((s) => ({ ...s, realStock: e.target.checked }))}
                  disabled={status === "Picked"}
                />
                실재고 일치 확인
              </label>
            </div>

            {!quantityMatch && (
              <div className="mt-3 border-l-[3px] border-amber-500 bg-amber-50 px-3 py-2 rounded text-[12px] text-amber-800">
                주문/피킹 수량이 일치하지 않습니다 ({totals.diff > 0 ? `+${totals.diff}` : totals.diff}).
                재할당으로 해결되지 않으면 보류 처리하세요.
              </div>
            )}

            <div className="flex justify-end gap-2 mt-4 pt-3 border-t border-[var(--border)]">
              <Button
                variant="danger"
                disabled={isBlocked}
                onClick={() => setHoldOpen(true)}
              >
                보류 처리
              </Button>
              <Button onClick={() => setReallocOpen(true)}>재할당</Button>
              <Button
                variant="primary"
                disabled={!canCompletePicking}
                onClick={handleCompletePicking}
                title={
                  !allChecked
                    ? "3가지 확인 항목을 모두 체크해주세요"
                    : !quantityMatch
                    ? "수량이 일치하지 않으면 처리할 수 없습니다"
                    : isBlocked
                    ? "보류 상태에서는 처리할 수 없습니다"
                    : undefined
                }
              >
                {status === "Picked" ? "✓ 피킹 완료됨" : "피킹 완료 처리"}
              </Button>
            </div>
          </Card>

          {/* 재할당 / Pickticket */}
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
              {onHold && !initialOnHold && (
                <li className="flex gap-2.5 text-[12px]">
                  <span className="tabular-nums text-[var(--muted)] w-[110px] shrink-0">{onHold.at}</span>
                  <div>
                    <div className="font-medium text-amber-700">보류 (On Hold)</div>
                    <div className="text-[var(--muted)]">{onHold.by}</div>
                  </div>
                </li>
              )}
              {status === "Picked" && (
                <li className="flex gap-2.5 text-[12px]">
                  <span className="tabular-nums text-[var(--muted)] w-[110px] shrink-0">{nowIso()}</span>
                  <div>
                    <div className="font-medium text-cyan-700">Picked</div>
                    <div className="text-[var(--muted)]">FM 박서준</div>
                  </div>
                </li>
              )}
              {amDecision && (
                <li className="flex gap-2.5 text-[12px]">
                  <span className="tabular-nums text-[var(--muted)] w-[110px] shrink-0">{amDecision.at}</span>
                  <div>
                    <div className={`font-medium ${
                      amDecision.type === "resume" ? "text-emerald-700"
                      : amDecision.type === "cancel" ? "text-red-700"
                      : "text-slate-700"
                    }`}>
                      AM {amDecision.type === "resume" ? "재개" : amDecision.type === "cancel" ? "취소" : "이월"}
                    </div>
                    <div className="text-[var(--muted)]">{amDecision.by}</div>
                  </div>
                </li>
              )}
            </ol>
          </Card>

          {siblings.length > 0 && (
            <Card title={`같은 PO 의 다른 SO (${siblings.length})`}>
              <div className="text-[11px] text-[var(--muted)] mb-2">
                PO <span className="text-[var(--text)] font-medium">{so.poId}</span> 가
                여러 SO 로 분할되었습니다.
              </div>
              <div className="space-y-1.5">
                {siblings.map((sib) => {
                  const st = allSo[sib.id]?.status ?? sib.status;
                  return (
                    <Link
                      key={sib.id}
                      href={`/so/${sib.id}`}
                      className="flex items-center justify-between p-2 rounded border border-[var(--border)] hover:border-[var(--border-strong)]"
                    >
                      <div className="min-w-0">
                        <div className="text-[12px] font-medium text-[var(--primary)]">{sib.id}</div>
                        <div className="text-[11px] text-[var(--muted)] truncate">
                          {sib.sgId === so.sgId ? "같은 SG" : `SG ${sib.sgId}`} · {sib.destination}
                        </div>
                        <div className="text-[11px] text-[var(--muted)] tabular-nums">
                          Item {sib.itemQty} · Box {sib.boxQty}
                          {sib.palletQty > 0 && ` · Pallet ${sib.palletQty}`}
                        </div>
                      </div>
                      <StatusBadge status={st} size="sm" />
                    </Link>
                  );
                })}
              </div>
            </Card>
          )}

          {amDecision && (
            <Card title="AM 결정">
              <div className="text-[11px] text-[var(--muted)] mb-1">
                {amDecision.at} · {amDecision.by}
              </div>
              <div className="flex items-center gap-2 mb-2">
                <span className={`text-[12px] px-1.5 py-0.5 rounded border font-medium ${
                  amDecision.type === "resume" ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                  : amDecision.type === "cancel" ? "bg-red-50 text-red-700 border-red-200"
                  : "bg-slate-100 text-slate-700 border-slate-300"
                }`}>
                  {amDecision.type === "resume" ? "재개" : amDecision.type === "cancel" ? "출고 취소" : "다음 윈도우 이월"}
                </span>
              </div>
              <div className="text-[12px] text-[var(--text)] whitespace-pre-line">{amDecision.reason}</div>
            </Card>
          )}

          {onHold && (
            <Card title="보류">
              {onHold.cascadeFromSoId && (
                <div className="border border-blue-200 bg-blue-50 rounded p-2.5 mb-3">
                  <div className="text-[11px] text-blue-700 font-semibold flex items-center gap-1.5">
                    <span>⛓</span>
                    PO 연쇄 보류
                  </div>
                  <div className="text-[12px] text-blue-900 mt-1">
                    같은 PO 의{" "}
                    <Link
                      href={`/so/${onHold.cascadeFromSoId}`}
                      className="font-medium underline underline-offset-2"
                    >
                      {onHold.cascadeFromSoId}
                    </Link>{" "}
                    보류 처리로 자동 보류된 SO 입니다. 원 SO 가 해소돼야 본 SO 도 함께
                    해소됩니다.
                  </div>
                </div>
              )}
              <div className="bg-amber-50 border border-amber-200 rounded p-2.5 mb-2">
                <div className="text-[11px] text-amber-700 mb-0.5">
                  보류 · {onHold.at} · {onHold.by}
                </div>
                <div className="text-[12px] text-amber-900 whitespace-pre-line">{onHold.reason}</div>
              </div>
              {so.onHold?.famMemo && (
                <div className="bg-purple-50 border border-purple-200 rounded p-2.5">
                  <div className="text-[11px] text-purple-700 mb-0.5">FAM 메모</div>
                  <div className="text-[12px] text-purple-900">{so.onHold.famMemo}</div>
                </div>
              )}
            </Card>
          )}
        </aside>
      </div>

      {/* 보류 처리 Modal */}
      <Modal
        open={holdOpen}
        title="보류 처리"
        onClose={() => setHoldOpen(false)}
        footer={
          <>
            <Button onClick={() => setHoldOpen(false)}>취소</Button>
            <Button variant="primary" disabled={!holdInput.trim()} onClick={handleConvertOnHold}>
              보류 처리
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <label className="block">
            <div className="text-[12px] text-[var(--muted)] mb-1">보류 사유 (필수)</div>
            <textarea
              value={holdInput}
              onChange={(e) => setHoldInput(e.target.value)}
              className="w-full h-24 border border-[var(--border)] rounded p-2 text-[13px] outline-none focus:border-[var(--primary)]"
              placeholder="예: A-08-2 실재고 부족, 고객사 부분출고 의사 확인 필요"
            />
          </label>
          <label className="block">
            <div className="text-[12px] text-[var(--muted)] mb-1">첨부파일 (선택)</div>
            <input type="file" className="text-[12px]" />
          </label>
        </div>
        {cascadeTargets.length > 0 && (
          <div className="mt-3 text-[12px] text-blue-800 bg-blue-50 border border-blue-200 rounded p-3 space-y-1.5">
            <div className="font-semibold flex items-center gap-1.5">
              <span>⛓</span>
              <span>PO 연쇄 보류 안내</span>
            </div>
            <div>
              <span className="font-medium text-[var(--text)]">PO {so.poId}</span> 의 다른{" "}
              <span className="font-medium text-[var(--text)]">{cascadeTargets.length}건</span> SO 도
              함께 On Hold 처리됩니다:
            </div>
            <ul className="text-[11px] pl-3 list-disc text-blue-900 space-y-0.5">
              {cascadeTargets.map((t) => (
                <li key={t.id} className="tabular-nums">{t.id} · {t.partner} · {t.destination}</li>
              ))}
            </ul>
          </div>
        )}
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
            <Button variant="primary" disabled={!reallocReason.trim()} onClick={handleConfirmRealloc}>
              재할당 확정
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <div>
            <div className="text-[12px] text-[var(--muted)] mb-1">기존 로케이션</div>
            <div className="bg-[var(--bg)] border border-[var(--border)] rounded px-2.5 py-2 text-[13px] tabular-nums">
              {so.items[0]?.location ?? "-"}
            </div>
          </div>
          <label className="block">
            <div className="text-[12px] text-[var(--muted)] mb-1">새 로케이션 (같은 피킹 조건)</div>
            <select
              value={reallocLocation}
              onChange={(e) => setReallocLocation(e.target.value)}
              className="w-full h-9 border border-[var(--border)] rounded px-2 text-[13px]"
            >
              <option>A-13-1 (가용재고 240)</option>
              <option>A-13-2 (가용재고 180)</option>
            </select>
          </label>
          <label className="block">
            <div className="text-[12px] text-[var(--muted)] mb-1">재할당 사유 (필수)</div>
            <textarea
              value={reallocReason}
              onChange={(e) => setReallocReason(e.target.value)}
              className="w-full h-20 border border-[var(--border)] rounded p-2 text-[13px] outline-none focus:border-[var(--primary)]"
              placeholder="예: 원 로케이션 실재고 부족"
            />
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
