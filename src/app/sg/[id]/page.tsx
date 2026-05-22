"use client";

import { useParams } from "next/navigation";
import Link from "next/link";
import { useEffect, useState } from "react";
import { getSg, getSosBySg } from "@/lib/mock";
import { StatusBadge } from "@/components/StatusBadge";
import { FlowStepper } from "@/components/FlowStepper";
import { DispatchPanel } from "@/components/DispatchPanel";
import { Card } from "@/components/Card";
import { useAllSoRuntime, useSgRuntime } from "@/lib/store";
import type { SgStatus, StepKey } from "@/lib/types";
import { StepAssign } from "./_steps/StepAssign";
import { StepDocuments } from "./_steps/StepDocuments";
import { StepInspect } from "./_steps/StepInspect";
import { StepPackage } from "./_steps/StepPackage";
import { StepDispatch } from "./_steps/StepDispatch";
import { StepShip } from "./_steps/StepShip";
import { StepConsigneeReceipt } from "./_steps/StepConsigneeReceipt";

// 순차 메인 흐름 6 step (배차는 병렬 트랙이라 여기 없음)
const STEP_ORDER: StepKey[] = [
  "assign",
  "documents",
  "inspect",
  "package",
  "ship",
  "consigneeReceipt",
];

export default function SgDetail() {
  const params = useParams<{ id: string }>();
  const sg = getSg(params.id);
  const { state: sgRuntime, update } = useSgRuntime(params.id);
  const allSo = useAllSoRuntime();

  // 흐름 상태: store 에서 직접 읽기. dispatch 는 step list 에 없으므로 기본값 fallback.
  const status = sgRuntime?.status ?? sg?.status ?? "작업대기";
  const currentStepRaw = sgRuntime?.currentStep ?? sg?.currentStep ?? "assign";
  const currentStep: StepKey = currentStepRaw === "dispatch" ? "inspect" : currentStepRaw;
  const dispatchStatus = sgRuntime?.dispatchStatus ?? sg?.dispatch.status ?? "Not Started";
  const documentsStale = !!sgRuntime?.documentsStale;

  // activeStep 만 ephemeral. currentStep 이 바뀔 때 따라간다.
  const [activeStep, setActiveStep] = useState<StepKey>(currentStep);
  useEffect(() => {
    setActiveStep(currentStep);
  }, [currentStep]);

  if (!sg) {
    return (
      <div className="text-center py-20">
        <p className="text-[var(--muted)]">SG를 찾을 수 없습니다.</p>
        <Link href="/" className="text-[var(--primary)] mt-3 inline-block">목록으로</Link>
      </div>
    );
  }
  const sos = getSosBySg(sg.id);
  // 보류·오류 판단은 store 의 동적 SO 상태 기준
  const hasHoldOrError = sos.some((s) => {
    const eff = allSo[s.id]?.status ?? s.status;
    return eff === "보류";
  });

  const stepIdx = STEP_ORDER.indexOf(currentStep);
  const isStepDone = (k: StepKey) => STEP_ORDER.indexOf(k) < stepIdx;
  const isStepCurrent = (k: StepKey) => k === currentStep;

  function advance(next: StepKey, newStatus?: SgStatus) {
    update({ currentStep: next, ...(newStatus ? { status: newStatus } : {}) });
  }
  function completeShip() {
    update({ status: "출고완료", currentStep: "consigneeReceipt" });
  }
  function completeConsigneeReceipt() {
    const today = new Date().toISOString().slice(0, 10);
    update({ status: "거래처입고완료", consigneeReceiptAt: today });
  }
  function setDispatchStatus(s: typeof dispatchStatus) {
    update({ dispatchStatus: s });
  }

  return (
    <div className="space-y-5">
      {/* 헤더 */}
      <div className="flex items-start justify-between">
        <div>
          <div className="text-[12px] text-[var(--muted)] mb-1">
            <Link href="/" className="hover:underline">출고주문관리</Link>
            <span className="mx-1">›</span>
            <span>SG 상세</span>
          </div>
          <div className="flex items-center gap-3">
            <h1 className="text-[20px] font-semibold">{sg.id}</h1>
            <StatusBadge status={status} />
            <span
              className={`text-[12px] px-1.5 py-0.5 rounded border ${
                sg.mode === "화물"
                  ? "border-slate-300 text-slate-700"
                  : "border-blue-200 text-blue-700 bg-blue-50"
              }`}
            >
              {sg.mode}
            </span>
          </div>
          <div className="text-[13px] text-[var(--muted)] mt-1.5">
            <span className="font-medium text-[var(--text)]">{sg.customer}</span> · {sg.partner} · {sg.destination} · 출고예정일 {sg.dueDate} · 생성 {sg.createdAt}
          </div>
        </div>
      </div>

      {/* 문서 재출력 안내 */}
      {documentsStale && (
        <div className="bg-amber-50 border border-amber-300 rounded-md px-4 py-3 flex items-start gap-3">
          <div className="shrink-0 w-7 h-7 rounded-full bg-amber-100 border border-amber-300 flex items-center justify-center text-amber-700 text-[14px] font-bold">
            ⚠
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-[13px] font-semibold text-amber-900">
              SO 변경으로 발행 문서가 stale 합니다 — 재출력이 필요합니다.
            </div>
            <div className="text-[12px] text-amber-800 mt-0.5">
              AM 결정으로 일부 SO 가 취소되어, Pickticket·Packing List·Pallet Label 등 SG 의 문서를 다시 발행해야 합니다.
            </div>
          </div>
          <button
            onClick={() => setActiveStep("documents")}
            className="shrink-0 h-8 px-3 rounded bg-amber-600 hover:bg-amber-700 text-white text-[12px] font-medium"
          >
            문서 단계로 이동 →
          </button>
        </div>
      )}

      {/* 통합 Stepper — 상태 phase + 액션 step (메인 흐름) */}
      <FlowStepper
        status={status}
        currentStep={currentStep}
        activeStep={activeStep}
        onSelectStep={setActiveStep}
        isFlagged={status === "보류"}
        blocked={hasHoldOrError && currentStep === "inspect"}
        documentsStale={documentsStale}
      />

      {/* 배차 — 병렬 트랙 (화물 운송에만 표시) */}
      {sg.mode === "화물" ? (
        <DispatchPanel
          status={dispatchStatus}
          assignee={sg.dispatch.assignee}
          transportType={sg.dispatch.transportType}
        >
          <StepDispatch
            sg={sg}
            dispatchStatus={dispatchStatus}
            onDispatchComplete={() => setDispatchStatus("Completed")}
          />
        </DispatchPanel>
      ) : (
        <div className="bg-[var(--surface)] border border-dashed border-[var(--border)] rounded-md px-5 py-3.5 flex items-center gap-3 text-[12px] text-[var(--muted)]">
          <span className="text-[10px] uppercase tracking-wider font-semibold">배차</span>
          <span>택배 운송이므로 배차가 필요하지 않습니다 (택배사 송장 발행으로 대체).</span>
        </div>
      )}

      {/* 2-pane */}
      <div className="grid grid-cols-[1fr_320px] gap-5">
        <div className="space-y-5 min-w-0">
          {activeStep === "assign" && (
            <StepAssign
              sg={sg}
              sos={sos}
              done={isStepDone("assign")}
              isCurrent={isStepCurrent("assign")}
              onComplete={() => advance("documents", "작업중")}
            />
          )}
          {activeStep === "documents" && (
            <StepDocuments
              sg={sg}
              done={isStepDone("documents")}
              isCurrent={isStepCurrent("documents")}
              stale={documentsStale}
              onMarkFresh={() => update({ documentsStale: false })}
              onComplete={() => advance("inspect")}
            />
          )}
          {activeStep === "inspect" && (
            <StepInspect
              sg={sg}
              sos={sos}
              done={isStepDone("inspect")}
              isCurrent={isStepCurrent("inspect")}
              blocked={hasHoldOrError}
              onComplete={() => advance("package")}
            />
          )}
          {activeStep === "package" && (
            <StepPackage
              sg={sg}
              done={isStepDone("package")}
              isCurrent={isStepCurrent("package")}
              onComplete={() => advance("ship", "작업완료")}
            />
          )}
          {activeStep === "ship" && (
            <StepShip
              sg={sg}
              sos={sos}
              dispatchCompleted={sg.mode === "택배" || dispatchStatus === "Completed"}
              done={status === "출고완료" || status === "거래처입고완료"}
              isCurrent={isStepCurrent("ship")}
              onComplete={completeShip}
            />
          )}
          {activeStep === "consigneeReceipt" && (
            <StepConsigneeReceipt
              sg={sg}
              done={status === "거래처입고완료"}
              isCurrent={isStepCurrent("consigneeReceipt")}
              shipped={status === "출고완료" || status === "거래처입고완료"}
              onComplete={completeConsigneeReceipt}
            />
          )}
        </div>

        <aside className="space-y-4">
          <SoListPanel sgId={sg.id} />
          <FamRequestPanel sg={sg} />
        </aside>
      </div>
    </div>
  );
}

function SoListPanel({ sgId }: { sgId: string }) {
  const sos = getSosBySg(sgId);
  const soRuntime = useAllSoRuntime();
  const active = sos.filter((s) => (soRuntime[s.id]?.status ?? s.status) !== "취소");
  const cancelled = sos.filter((s) => (soRuntime[s.id]?.status ?? s.status) === "취소");

  return (
    <Card
      title={`SO 목록 (${active.length}${cancelled.length > 0 ? ` · 취소 ${cancelled.length}` : ""})`}
    >
      <div className="space-y-2">
        {active.map((so) => {
          const effStatus = soRuntime[so.id]?.status ?? so.status;
          const flagged = effStatus === "보류";
          return (
            <Link
              key={so.id}
              href={`/so/${so.id}`}
              className={`flex items-center justify-between p-2.5 rounded border hover:border-[var(--border-strong)] ${
                flagged ? "bg-[#fffaf0] border-amber-200" : "border-[var(--border)]"
              }`}
            >
              <div className="min-w-0">
                <div className="text-[12px] font-medium text-[var(--primary)]">{so.id}</div>
                <div className="text-[11px] text-[var(--muted)] truncate">
                  Item {so.itemQty} · Box {so.boxQty}
                  {so.palletQty > 0 && ` · Pallet ${so.palletQty}`}
                </div>
              </div>
              <StatusBadge status={effStatus} size="sm" />
            </Link>
          );
        })}
      </div>

      {cancelled.length > 0 && (
        <div className="mt-3 pt-3 border-t border-dashed border-[var(--border)]">
          <div className="text-[10px] text-[var(--muted)] uppercase tracking-wider font-semibold mb-1.5">
            취소된 SO ({cancelled.length})
          </div>
          <div className="space-y-1.5">
            {cancelled.map((so) => (
              <Link
                key={so.id}
                href={`/so/${so.id}`}
                className="flex items-center justify-between p-2 rounded border border-dashed border-[var(--border)] bg-slate-50/40 hover:bg-slate-100/60"
              >
                <div className="min-w-0">
                  <div className="text-[11px] font-medium text-slate-500 line-through">
                    {so.id}
                  </div>
                  <div className="text-[10px] text-[var(--muted)] truncate">
                    {so.itemQty} ea · {so.boxQty} CT — 작업 대상 아님
                  </div>
                </div>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200 font-medium">
                  취소
                </span>
              </Link>
            ))}
          </div>
        </div>
      )}
    </Card>
  );
}

function FamRequestPanel({ sg }: { sg: ReturnType<typeof getSg> }) {
  if (!sg?.famRequest) {
    return (
      <Card title="FAM 요청사항">
        <div className="text-[12px] text-[var(--muted)]">전달된 요청사항이 없습니다.</div>
      </Card>
    );
  }
  const r = sg.famRequest;
  return (
    <Card title="FAM 요청사항">
      <div className="text-[11px] text-[var(--muted)] mb-1">
        {r.at} · {r.by}
      </div>
      <div className="text-[13px] whitespace-pre-line leading-relaxed">{r.content}</div>
      {r.attachments && r.attachments.length > 0 && (
        <div className="mt-3 pt-3 border-t border-[var(--border)]">
          <div className="text-[11px] text-[var(--muted)] mb-1.5">첨부파일</div>
          <div className="flex flex-col gap-1">
            {r.attachments.map((a) => (
              <a key={a} className="text-[12px] text-[var(--primary)] hover:underline" href="#">
                📎 {a}
              </a>
            ))}
          </div>
        </div>
      )}
    </Card>
  );
}
