"use client";

import { useState } from "react";
import { Card } from "@/components/Card";
import { Button } from "@/components/Button";
import { Modal } from "@/components/Modal";
import { getEffectiveSimulation, getSosBySg } from "@/lib/mock";
import { useAllSoRuntime, useSgRuntime } from "@/lib/store";
import type { Sg } from "@/lib/types";

interface Props {
  sg: Sg;
  done: boolean;
  isCurrent: boolean;
  onComplete: () => void;
}

export function StepPackage({ sg, done, isCurrent, onComplete }: Props) {
  const [tab, setTab] = useState<"sg" | "so">("sg");
  const [showConfirm, setShowConfirm] = useState(false);
  const { state: sgRuntime, update: updateSg } = useSgRuntime(sg.id);
  const evidence = sgRuntime?.packageEvidence ?? [];

  function addEvidence(files: FileList | null) {
    if (!files || files.length === 0) return;
    const names = Array.from(files).map((f) => f.name);
    updateSg({ packageEvidence: [...evidence, ...names] });
  }
  function removeEvidence(idx: number) {
    updateSg({
      packageEvidence: evidence.filter((_, i) => i !== idx),
    });
  }

  const effSim = getEffectiveSimulation(sg);
  const composition = effSim?.composition ?? [];
  const totalBox = composition.reduce((a, c) => a + c.boxes, 0);
  const totalWeight = composition.reduce((a, c) => a + c.weight, 0);
  const allSosRaw = getSosBySg(sg.id);
  const soRuntime = useAllSoRuntime();
  const sos = allSosRaw.filter((s) => (soRuntime[s.id]?.status ?? s.status) !== "취소");
  const cancelledCount = allSosRaw.length - sos.length;
  const soTotalItem   = sos.reduce((a, b) => a + b.itemQty, 0);
  const soTotalBox    = sos.reduce((a, b) => a + b.boxQty, 0);
  const soTotalPallet = sos.reduce((a, b) => a + b.palletQty, 0);

  const baseLabel = sg.customerPalletizing ? "고객사 지정 기준" : "시뮬레이션 결과";

  return (
    <Card
      title="④ 패키지 확정"
      action={
        <div className="flex items-center gap-3">
          <span className="text-[12px] text-[var(--muted)]">
            {done ? "완료된 단계" : isCurrent ? "내용 확인 후 확정" : "대기 중"}
          </span>
          <div className="flex gap-1">
            <TabBtn active={tab === "sg"} onClick={() => setTab("sg")}>SG 기준</TabBtn>
            <TabBtn active={tab === "so"} onClick={() => setTab("so")}>SO 기준</TabBtn>
          </div>
        </div>
      }
    >
      <div className="space-y-4">
        <div className="text-[12px] text-[var(--muted)] leading-relaxed">
          피킹·패킹이 완료된 박스/파렛트 구성을 확인합니다. 실제 적재 내역은 변경할 수 없으며,
          내용을 점검하고 확정만 처리하면 됩니다. 확정 시 라벨 매칭 상태도 함께 기록됩니다.
        </div>
        {cancelledCount > 0 && (
          <div className="text-[11px] text-[var(--muted)] bg-slate-50 border border-dashed border-[var(--border)] rounded px-2.5 py-1.5">
            취소된 SO {cancelledCount} 건은 합계·내역에서 제외되었습니다.
          </div>
        )}

        {tab === "sg" ? (
          composition.length > 0 ? (
            <div className="border border-[var(--border)] rounded overflow-hidden">
              <div className="px-3 py-2 bg-[var(--bg)] text-[11px] text-[var(--muted)] font-medium uppercase tracking-wide">
                SG 전체 파렛트 구성 ({baseLabel})
              </div>
              <table className="w-full text-[13px]">
                <thead className="bg-[var(--bg)] text-[12px] text-[var(--muted)]">
                  <tr className="text-left">
                    <th className="px-3 py-2 font-medium">Pallet</th>
                    <th className="px-3 py-2 font-medium text-right">Box</th>
                    <th className="px-3 py-2 font-medium text-right">중량(kg)</th>
                  </tr>
                </thead>
                <tbody>
                  {composition.map((c) => (
                    <tr key={c.pallet} className="border-t border-[var(--border)]">
                      <td className="px-3 py-2">#{c.pallet}</td>
                      <td className="px-3 py-2 text-right tabular-nums">{c.boxes}</td>
                      <td className="px-3 py-2 text-right tabular-nums">{c.weight}</td>
                    </tr>
                  ))}
                  <tr className="border-t-2 border-[var(--border-strong)] bg-[var(--bg)] font-semibold">
                    <td className="px-3 py-2">합계</td>
                    <td className="px-3 py-2 text-right tabular-nums">{totalBox}</td>
                    <td className="px-3 py-2 text-right tabular-nums">{totalWeight}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-[12px] text-[var(--muted)] border border-dashed border-[var(--border)] rounded p-3">
              파렛트 구성 정보가 없습니다. (택배 SG)
            </div>
          )
        ) : (
          /* SO 기준 */
          <div className="border border-[var(--border)] rounded overflow-hidden">
            <div className="px-3 py-2 bg-[var(--bg)] text-[11px] text-[var(--muted)] font-medium uppercase tracking-wide">
              SO별 패키지 내역
            </div>
            <table className="w-full text-[13px]">
              <thead className="bg-[var(--bg)] text-[12px] text-[var(--muted)]">
                <tr className="text-left">
                  <th className="px-3 py-2 font-medium">SO</th>
                  <th className="px-3 py-2 font-medium">PO</th>
                  <th className="px-3 py-2 font-medium text-right">Item</th>
                  <th className="px-3 py-2 font-medium text-right">Box</th>
                  <th className="px-3 py-2 font-medium text-right">Pallet</th>
                </tr>
              </thead>
              <tbody>
                {sos.map((so) => {
                  const sharedCount = sos.filter((s) => s.poId === so.poId).length;
                  return (
                    <tr key={so.id} className="border-t border-[var(--border)]">
                      <td className="px-3 py-2 text-[var(--primary)] font-medium">{so.id}</td>
                      <td className="px-3 py-2 text-[12px] text-[var(--muted)]">
                        <span className="tabular-nums">{so.poId}</span>
                        {sharedCount > 1 && (
                          <span
                            className="ml-1.5 text-[10px] px-1 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200"
                            title={`이 SG 안에서 같은 PO 가 ${sharedCount} 건으로 분할`}
                          >
                            분할 {sharedCount}
                          </span>
                        )}
                      </td>
                      <td className="px-3 py-2 text-right tabular-nums">{so.itemQty.toLocaleString()}</td>
                      <td className="px-3 py-2 text-right tabular-nums">{so.boxQty}</td>
                      <td className="px-3 py-2 text-right tabular-nums">
                        {so.palletQty > 0 ? so.palletQty : <span className="text-[var(--muted)]">–</span>}
                      </td>
                    </tr>
                  );
                })}
                <tr className="border-t-2 border-[var(--border-strong)] bg-[var(--bg)] font-semibold">
                  <td className="px-3 py-2" colSpan={2}>합계 ({sos.length} SO)</td>
                  <td className="px-3 py-2 text-right tabular-nums">{soTotalItem.toLocaleString()}</td>
                  <td className="px-3 py-2 text-right tabular-nums">{soTotalBox}</td>
                  <td className="px-3 py-2 text-right tabular-nums">
                    {soTotalPallet > 0 ? soTotalPallet : <span className="text-[var(--muted)]">–</span>}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        )}

        {/* 라벨 매칭 */}
        <div className="border border-[var(--border)] rounded px-3 py-2.5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700 text-[12px]">
              ✓
            </span>
            <div>
              <div className="text-[12px] font-medium">라벨 매칭</div>
              <div className="text-[11px] text-[var(--muted)]">발행 라벨이 박스·파렛트에 모두 부착됨</div>
            </div>
          </div>
          <div className="text-[13px] font-semibold text-emerald-700 tabular-nums">
            {totalBox > 0 ? `${totalBox}/${totalBox}` : "0/0"}
          </div>
        </div>

        {/* 사진/증빙 자료 (선택) */}
        <div className="border border-[var(--border)] rounded">
          <div className="px-3 py-2 bg-[var(--bg)] flex items-center justify-between">
            <div className="text-[12px] font-medium flex items-center gap-1.5">
              사진/증빙 자료
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200 font-normal">
                선택
              </span>
            </div>
            <span className="text-[11px] text-[var(--muted)] tabular-nums">
              {evidence.length}개 첨부
            </span>
          </div>
          <div className="p-3 space-y-2">
            <div className="text-[11px] text-[var(--muted)] leading-relaxed">
              패킹·라벨 부착 결과 사진, 적재 상태 영상 등을 첨부할 수 있습니다.
              출고 후 클레임이 발생할 경우 책임 입증 자료로 사용됩니다.
            </div>

            {evidence.length > 0 && (
              <div className="space-y-1">
                {evidence.map((name, i) => (
                  <div
                    key={`${name}-${i}`}
                    className="flex items-center justify-between bg-[var(--bg)] border border-[var(--border)] rounded px-2.5 py-1.5"
                  >
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className="text-[var(--muted)]">📎</span>
                      <span className="text-[12px] truncate">{name}</span>
                    </div>
                    {!done && (
                      <button
                        type="button"
                        onClick={() => removeEvidence(i)}
                        className="text-[11px] text-[var(--muted)] hover:text-red-600 shrink-0"
                      >
                        제거
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}

            {!done && (
              <label className="block">
                <span className="sr-only">파일 선택</span>
                <input
                  type="file"
                  multiple
                  accept="image/*,video/*,.pdf"
                  onChange={(e) => {
                    addEvidence(e.target.files);
                    e.target.value = ""; // 같은 파일 재선택 허용
                  }}
                  className="block w-full text-[11px] text-[var(--muted)]
                    file:mr-2 file:px-2.5 file:py-1.5 file:rounded file:border file:border-[var(--border-strong)]
                    file:bg-white file:text-[var(--text)] file:text-[12px] file:font-medium
                    hover:file:bg-[var(--bg)] file:cursor-pointer"
                />
              </label>
            )}
          </div>
        </div>

        <div className="flex justify-end pt-2 border-t border-[var(--border)]">
          <Button variant="primary" disabled={done} onClick={() => setShowConfirm(true)}>
            {done ? "✓ 패키지 확정 완료" : "패키지 확정"}
          </Button>
        </div>
      </div>

      <Modal
        open={showConfirm}
        title="패키지 확정"
        onClose={() => setShowConfirm(false)}
        footer={
          <>
            <Button onClick={() => setShowConfirm(false)}>취소</Button>
            <Button
              variant="primary"
              onClick={() => {
                onComplete();
                setShowConfirm(false);
              }}
            >
              확정
            </Button>
          </>
        }
      >
        <div className="space-y-2 text-[13px]">
          <div className="flex justify-between"><span className="text-[var(--muted)]">SG ID</span><span className="font-medium">{sg.id}</span></div>
          <div className="flex justify-between"><span className="text-[var(--muted)]">파렛트 수</span><span className="font-medium tabular-nums">{composition.length}</span></div>
          <div className="flex justify-between"><span className="text-[var(--muted)]">총 박스 수</span><span className="font-medium tabular-nums">{totalBox}</span></div>
          <div className="flex justify-between"><span className="text-[var(--muted)]">총 중량(kg)</span><span className="font-medium tabular-nums">{totalWeight}</span></div>
          <div className="flex justify-between">
            <span className="text-[var(--muted)]">증빙 자료</span>
            <span className={`font-medium tabular-nums ${evidence.length === 0 ? "text-[var(--muted)]" : ""}`}>
              {evidence.length === 0 ? "첨부 없음" : `${evidence.length}개 첨부`}
            </span>
          </div>
          <div className="mt-3 text-[12px] text-amber-700 bg-amber-50 border border-amber-200 rounded p-2">
            확정 후에는 박스·파렛트 구성을 변경할 수 없으며, SG 상태가 ‘작업 완료’로 전환됩니다.
          </div>
        </div>
      </Modal>
    </Card>
  );
}

function TabBtn({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={`h-7 px-2.5 rounded text-[12px] border ${
        active ? "bg-blue-50 text-blue-700 border-blue-200" : "bg-white text-[var(--text)] border-[var(--border)]"
      }`}
    >
      {children}
    </button>
  );
}
