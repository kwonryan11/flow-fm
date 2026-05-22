"use client";

import { useState } from "react";
import { Card } from "@/components/Card";
import { Button } from "@/components/Button";
import { Modal } from "@/components/Modal";
import { getEffectiveSimulation, getSosBySg } from "@/lib/mock";
import type { Sg, So } from "@/lib/types";

interface Props {
  sg: Sg;
  sos: So[];
  done: boolean;
  isCurrent: boolean;
  onComplete: () => void;
}

/**
 * ① 주문 확인 — 출고 준비 점검 + 확정 (수정 불가 시점)
 *
 * - 고객사 지정 팔레타이징이면 → 고객사 지정 결과대로 적재 계획 표시
 * - 그렇지 않으면 → 시스템이 자동으로 Palletize 시뮬레이션 실행 (결과 자동 표시)
 * - Carton Label 사전 전달 확인
 * - 확정 시: SG 가 다음 단계로 진입, 이후 주문 내용 수정 불가능
 *   (수정이 필요하면 검수 → 보류 처리 → AM 결정 흐름으로)
 */
export function StepAssign({ sg, done, isCurrent, onComplete }: Props) {
  const [showConfirm, setShowConfirm] = useState(false);
  const cartonReady = sg.id !== "SG-1046"; // 데모용 — SG-1046 만 미수신
  const showPalletPlan = sg.mode === "화물"; // 화물이면 적재 계획 표시
  const allReady = cartonReady; // 시뮬레이션은 자동 실행되므로 사용자 액션 불필요

  const allSos = getSosBySg(sg.id);
  const activeSos = allSos; // (취소 SO 도 주문 확인 단계에선 의미가 없으므로 그대로 사용)
  const totalItem = activeSos.reduce((a, b) => a + b.itemQty, 0);
  const totalBox = activeSos.reduce((a, b) => a + b.boxQty, 0);
  const totalPallet = activeSos.reduce((a, b) => a + b.palletQty, 0);

  // 항상 제공되는 시뮬레이션 (mock 시드 또는 자동 계산)
  const effSim = getEffectiveSimulation(sg);

  return (
    <Card
      title="① 주문 확인"
      action={
        <div className="text-[12px] text-[var(--muted)]">
          {done ? "완료된 단계" : isCurrent ? "준비 상태 확인 후 확정" : "대기 중"}
        </div>
      }
    >
      <div className="space-y-4">
        <div className="text-[12px] text-[var(--muted)] leading-relaxed">
          출고 작업을 시작하기 전 SG 의 주문 준비 상태를 점검하고 확정하는 단계입니다.{" "}
          <span className="text-[var(--text)] font-medium">
            확정 후에는 주문 내용을 수정할 수 없으며
          </span>
          , 이상이 있을 경우 검수 단계에서 보류 처리 → AM 결정으로 진행해야 합니다.
        </div>

        {/* Carton Label 준비 상태 */}
        <ReadyBox
          label="Carton Label 사전 전달"
          value={cartonReady ? "수신 완료" : "미수신"}
          ready={cartonReady}
          note={cartonReady ? "고객사 / API 수신 확인" : "고객사 재발급 요청 후 진행 필요"}
        />

        {/* 적재 계획 — 운송 방식별 분기 */}
        {sg.mode === "택배" && (
          <div className="text-[12px] text-[var(--muted)] bg-[var(--bg)] rounded p-2.5 border border-dashed border-[var(--border)]">
            택배 운송이므로 Palletize 시뮬레이션 단계는 표시되지 않습니다.
          </div>
        )}

        {showPalletPlan && (
          <div className="border border-[var(--border)] rounded overflow-hidden">
            <div className="px-3 py-2 bg-[var(--bg)] flex items-center justify-between">
              <div className="text-[13px] font-medium flex items-center gap-2">
                <span className="text-emerald-600">✓</span>
                {sg.customerPalletizing ? "고객사 지정 적재 계획" : "Palletize 시뮬레이션 결과"}
              </div>
              <span
                className={`text-[10px] px-1.5 py-0.5 rounded border font-medium ${
                  sg.customerPalletizing
                    ? "bg-blue-50 text-blue-700 border-blue-200"
                    : "bg-slate-100 text-slate-700 border-slate-300"
                }`}
              >
                {sg.customerPalletizing ? "고객사 지정" : "시스템 자동"}
              </span>
            </div>
            {effSim ? (
              <>
                <div className="px-3 py-2 text-[12px] text-[var(--muted)] border-b border-[var(--border)] flex items-center gap-1.5">
                  <span>예상 Pallet 수 <b className="text-[var(--text)]">{effSim.expectedPallets}</b></span>
                  {effSim.auto && (
                    <span
                      className="text-[10px] px-1 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200"
                      title="SO 박스/파렛트 수량에서 자동 산출된 추정 적재"
                    >
                      자동 산출
                    </span>
                  )}
                </div>
                <table className="w-full text-[12px]">
                  <thead className="text-[11px] text-[var(--muted)] bg-[var(--bg)]">
                    <tr className="text-left">
                      <th className="px-3 py-1.5 font-medium">Pallet</th>
                      <th className="px-3 py-1.5 font-medium text-right">Boxes</th>
                      <th className="px-3 py-1.5 font-medium text-right">중량(kg)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {effSim.composition.map((c) => (
                      <tr key={c.pallet} className="border-t border-[var(--border)]">
                        <td className="px-3 py-1.5">#{c.pallet}</td>
                        <td className="px-3 py-1.5 text-right tabular-nums">{c.boxes}</td>
                        <td className="px-3 py-1.5 text-right tabular-nums">{c.weight}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </>
            ) : (
              // 고객사 지정인데 데이터 미수신 케이스
              <div className="px-3 py-3 text-[12px] text-[var(--muted)] flex items-center gap-2">
                <span className="text-amber-700">⚠</span>
                고객사 지정 적재 데이터가 아직 수신되지 않았습니다.
              </div>
            )}
          </div>
        )}

        {!allReady && (
          <div className="border-l-[3px] border-amber-500 bg-amber-50 px-3 py-2.5 rounded">
            <div className="text-[12px] font-medium text-amber-800">
              아직 모든 준비 항목이 완료되지 않았습니다.
            </div>
            <div className="text-[11px] text-amber-700 mt-0.5">
              {!cartonReady && "Carton Label 수신 후 진행 가능"}
            </div>
          </div>
        )}

        <div className="flex justify-end pt-2 border-t border-[var(--border)]">
          <Button
            variant="primary"
            disabled={done || !allReady}
            onClick={() => setShowConfirm(true)}
          >
            {done ? "✓ 주문 확인 완료" : "주문 확인 → 작업 시작 (문서 출력)"}
          </Button>
        </div>
      </div>

      <Modal
        open={showConfirm}
        title="주문 확인"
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
        <div className="space-y-3 text-[13px]">
          <div className="space-y-1.5">
            <div className="flex justify-between">
              <span className="text-[var(--muted)]">SG ID</span>
              <span className="font-medium">{sg.id}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--muted)]">거래처 · 착지</span>
              <span className="font-medium">
                {sg.partner} · {sg.destination}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--muted)]">SO 수</span>
              <span className="font-medium tabular-nums">{activeSos.length}건</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--muted)]">총 수량</span>
              <span className="font-medium tabular-nums">
                {totalItem.toLocaleString()} ea
                {" · "}
                {totalPallet > 0 ? `${totalPallet} PL · ` : ""}
                {totalBox} CT
              </span>
            </div>
          </div>
          <div className="text-[12px] text-amber-800 bg-amber-50 border border-amber-200 rounded p-2.5 leading-relaxed">
            <span className="font-semibold">확정 후에는 주문 내용을 수정할 수 없습니다.</span>{" "}
            확정과 동시에 SG 상태가 <b className="text-[var(--text)]">작업 중</b> 으로 전환되며,
            문서 출력 단계로 이동합니다.
          </div>
        </div>
      </Modal>
    </Card>
  );
}

function ReadyBox({
  label,
  value,
  ready,
  note,
}: {
  label: string;
  value: string;
  ready: boolean;
  note: string;
}) {
  return (
    <div
      className={`border rounded px-3 py-2.5 ${
        ready ? "border-emerald-200 bg-emerald-50/60" : "border-amber-300 bg-amber-50"
      }`}
    >
      <div className="flex items-center gap-1.5 mb-0.5">
        <span className={ready ? "text-emerald-600" : "text-amber-700"}>
          {ready ? "✓" : "⚠"}
        </span>
        <div className={`text-[11px] ${ready ? "text-emerald-700" : "text-amber-800"}`}>
          {label}
        </div>
      </div>
      <div
        className={`text-[14px] font-semibold ${
          ready ? "text-[var(--text)]" : "text-amber-900"
        }`}
      >
        {value}
      </div>
      <div className={`text-[11px] mt-1 ${ready ? "text-[var(--muted)]" : "text-amber-700"}`}>
        {note}
      </div>
    </div>
  );
}
