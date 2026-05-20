"use client";

import { useParams } from "next/navigation";
import Link from "next/link";
import { useEffect, useState } from "react";
import { getSg, getSosBySg } from "@/lib/mock";
import { StatusBadge } from "@/components/StatusBadge";
import { Stepper } from "@/components/Stepper";
import { StatusStepper } from "@/components/StatusStepper";
import { Card } from "@/components/Card";
import type { SgStatus, StepKey } from "@/lib/types";
import { StepAssign } from "./_steps/StepAssign";
import { StepDocuments } from "./_steps/StepDocuments";
import { StepInspect } from "./_steps/StepInspect";
import { StepPackage } from "./_steps/StepPackage";
import { StepDispatch } from "./_steps/StepDispatch";
import { StepShip } from "./_steps/StepShip";

const STEP_ORDER: StepKey[] = [
  "assign",
  "documents",
  "inspect",
  "package",
  "dispatch",
  "ship",
];

export default function SgDetail() {
  const params = useParams<{ id: string }>();
  const sg = getSg(params.id);

  // 작업 흐름 단계 & 주문 상태를 SgDetail에서 일원 관리
  const [currentStep, setCurrentStep] = useState<StepKey>(sg?.currentStep ?? "assign");
  const [status, setStatus] = useState<SgStatus>(sg?.status ?? "작업대기");
  const [activeStep, setActiveStep] = useState<StepKey>(sg?.currentStep ?? "assign");

  // currentStep 이 변하면 activeStep 도 따라가도록 (사용자가 자유 이동한 직후가 아니라면)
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
  const hasHoldOrError = sos.some((s) => s.status === "보류" || s.status === "오류");

  const stepIdx = STEP_ORDER.indexOf(currentStep);
  const isStepDone = (k: StepKey) => STEP_ORDER.indexOf(k) < stepIdx;
  const isStepCurrent = (k: StepKey) => k === currentStep;

  function advance(next: StepKey, newStatus?: SgStatus) {
    setCurrentStep(next);
    if (newStatus) setStatus(newStatus);
  }
  function completeShip() {
    setStatus("출고완료");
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
            {sg.partner} · {sg.destination} · 출고일 {sg.dueDate} · 생성 {sg.createdAt}
          </div>
        </div>
      </div>

      {/* 주문 상태 Stepper */}
      <StatusStepper
        status={status}
        isFlagged={status === "보류" || status === "오류"}
      />

      {/* 작업 단계 Stepper */}
      <Stepper
        current={currentStep}
        active={activeStep}
        onSelect={setActiveStep}
        blocked={hasHoldOrError && currentStep === "inspect"}
        allDone={status === "출고완료"}
      />

      {/* 2-pane */}
      <div className="grid grid-cols-[1fr_320px] gap-5">
        <div className="space-y-5 min-w-0">
          {activeStep === "assign" && (
            <StepAssign
              sg={sg}
              sos={sos}
              done={isStepDone("assign")}
              isCurrent={isStepCurrent("assign")}
              onComplete={() => advance("documents")}
            />
          )}
          {activeStep === "documents" && (
            <StepDocuments
              sg={sg}
              done={isStepDone("documents")}
              isCurrent={isStepCurrent("documents")}
              onComplete={() => advance("inspect", "작업중")}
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
              onComplete={() => advance("dispatch", "작업완료")}
            />
          )}
          {activeStep === "dispatch" && (
            <StepDispatch
              sg={sg}
              done={isStepDone("dispatch")}
              isCurrent={isStepCurrent("dispatch")}
              onComplete={() => advance("ship")}
            />
          )}
          {activeStep === "ship" && (
            <StepShip
              sg={sg}
              sos={sos}
              done={status === "출고완료"}
              isCurrent={isStepCurrent("ship")}
              onComplete={completeShip}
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
  return (
    <Card title={`SO 목록 (${sos.length})`}>
      <div className="space-y-2">
        {sos.map((so) => {
          const flagged = so.status === "보류" || so.status === "오류";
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
              <StatusBadge status={so.status} size="sm" />
            </Link>
          );
        })}
      </div>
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
