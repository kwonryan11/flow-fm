"use client";

import type { SgStatus, StepKey } from "@/lib/types";

/**
 * 통합 Stepper (메인 흐름 전용 — 배차는 병렬 트랙으로 분리되어 여기 없음):
 *   상위(상태 phase)와 하위(액션 step)를 한 카드 안에 위·아래 정렬해
 *   "이 액션은 어떤 상태 phase 에 속하며, 완료 시 어디로 전환되는지" 가
 *   공간적으로 자명해지도록 시각화한다.
 *
 * 매핑:
 *   작업대기 phase     : 1.주문 확인       (확정 시 → 작업중 전환, 문서 출력 진입)
 *   작업중   phase     : 2.문서 → 3.검수 → 4.패키지 (패키지 완료 시 → 작업완료 전환)
 *   작업완료 phase     : 5.출고승인        (출고승인 시 → 출고완료 전환, 운송 시작)
 *   출고완료 phase     : 6.입고확인        (거래처가 입고 확인 시 → 거래처입고완료)
 *   거래처입고완료 phase : 종료 상태
 *
 * 배차는 시뮬레이션 후 언제든 병렬로 진행 가능하므로 sequential step에서 제외.
 */

type PhaseKey = SgStatus & ("작업대기" | "작업중" | "작업완료" | "출고완료" | "거래처입고완료");

interface PhaseDef {
  key: PhaseKey;
  label: string;
  steps: { key: StepKey; label: string; num: number }[];
}

const PHASES: PhaseDef[] = [
  {
    key: "작업대기",
    label: "작업 대기",
    steps: [
      { key: "assign", label: "주문 확인", num: 1 },
    ],
  },
  {
    key: "작업중",
    label: "작업 중",
    steps: [
      { key: "documents", label: "문서",   num: 2 },
      { key: "inspect",   label: "검수",   num: 3 },
      { key: "package",   label: "패키지", num: 4 },
    ],
  },
  {
    key: "작업완료",
    label: "작업 완료",
    steps: [
      { key: "ship", label: "출고 승인", num: 5 },
    ],
  },
  {
    key: "출고완료",
    label: "출고 완료",
    steps: [
      { key: "consigneeReceipt", label: "입고 확인", num: 6 },
    ],
  },
  {
    key: "거래처입고완료",
    label: "거래처 입고",
    steps: [], // 종료 상태
  },
];

// 순차 메인 흐름 6 step (배차는 병렬 트랙이라 여기 포함되지 않는다).
const STEP_ORDER: StepKey[] = ["assign", "documents", "inspect", "package", "ship", "consigneeReceipt"];

type NodeState = "done" | "current" | "pending";

export function FlowStepper({
  status,
  currentStep,
  activeStep,
  onSelectStep,
  isFlagged = false,
  blocked = false,
  documentsStale = false,
}: {
  status: SgStatus;
  currentStep: StepKey;
  activeStep: StepKey;
  onSelectStep: (k: StepKey) => void;
  isFlagged?: boolean;
  blocked?: boolean;
  documentsStale?: boolean;
}) {
  // 보류·취소는 진행이 멈춘 phase로 매핑
  const displayStatus =
    status === "보류" || status === "취소" ? "작업중" : status;

  function phaseState(p: PhaseKey): NodeState {
    const order: SgStatus[] = ["작업대기", "작업중", "작업완료", "출고완료", "거래처입고완료"];
    const idx = order.indexOf(p);
    const cur = order.indexOf(displayStatus);
    if (idx < cur) return "done";
    if (idx === cur) return "current";
    return "pending";
  }

  const allDone = status === "거래처입고완료";
  const currentIdx = allDone ? STEP_ORDER.length : STEP_ORDER.indexOf(currentStep);

  function stepState(stepKey: StepKey): NodeState {
    const idx = STEP_ORDER.indexOf(stepKey);
    if (idx < currentIdx) return "done";
    if (idx === currentIdx) return "current";
    return "pending";
  }

  const gridCols = `repeat(${PHASES.length}, minmax(0, 1fr))`;

  return (
    <div className="bg-white border border-[var(--border)] rounded-md px-6 pt-5 pb-3 overflow-x-auto">
      <div className="min-w-[720px]">
        {/* 상위: 상태 phase — 각 컬럼 중앙에 노드, 연결선은 컬럼 경계를 가로지름 */}
        <div className="grid" style={{ gridTemplateColumns: gridCols }}>
          {PHASES.map((phase, i) => {
            const ps = phaseState(phase.key);
            const prevState = i > 0 ? phaseState(PHASES[i - 1].key) : null;
            // 들어오는 선: 이전 phase 가 done 이면 채움
            const incomingFilled = prevState === "done";
            // 나가는 선: 이번 phase 가 done 이면 채움
            const outgoingFilled = ps === "done";

            return (
              <div key={phase.key} className="relative flex flex-col items-center pt-0">
                {/* 가로 연결선 — 노드 중심 높이에 절대 위치 */}
                {i > 0 && (
                  <div
                    className="absolute top-[13px] h-[2px] rounded-full"
                    style={{
                      left: 0,
                      right: "50%",
                      background: incomingFilled ? "var(--primary)" : "#e5e7eb",
                    }}
                  />
                )}
                {i < PHASES.length - 1 && (
                  <div
                    className="absolute top-[13px] h-[2px] rounded-full"
                    style={{
                      left: "50%",
                      right: 0,
                      background: outgoingFilled ? "var(--primary)" : "#e5e7eb",
                    }}
                  />
                )}

                {/* 노드 + 라벨 */}
                <div className="relative z-10 flex flex-col items-center gap-1.5 bg-white px-2">
                  <PhaseNode state={ps} isFlagged={isFlagged && ps === "current"} />
                  <div
                    className={`text-[12px] font-semibold leading-tight whitespace-nowrap ${
                      ps === "done"
                        ? "text-[var(--text)]"
                        : ps === "current"
                        ? isFlagged
                          ? "text-amber-700"
                          : "text-[var(--primary)]"
                        : "text-[var(--muted)]"
                    }`}
                  >
                    {phase.label}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* 보류 배지 (상태가 보류일 때만 노출, 우측 분리) */}
        {isFlagged && (
          <div className="mt-3 flex justify-end">
            <div className="flex items-center gap-2 pl-3 border-l border-[var(--border)]">
              <div className="w-7 h-7 rounded-full flex items-center justify-center text-[12px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                ⏸
              </div>
              <div className="text-[12px] font-medium text-amber-700">{status}</div>
            </div>
          </div>
        )}

        {/* 하위 액션 step — 같은 grid 컬럼 정렬 */}
        <div className="grid mt-3" style={{ gridTemplateColumns: gridCols }}>
          {PHASES.map((phase, i) => {
            const ps = phaseState(phase.key);
            const isLast = i === PHASES.length - 1;

            return (
              <div key={phase.key} className={`px-2 ${!isLast ? "border-r border-dashed border-[var(--border)]" : ""}`}>
              {phase.steps.length === 0 ? (
                <div className="px-2 pt-1 text-center">
                  <span className="text-[11px] text-[var(--muted)] italic">종료 상태</span>
                </div>
              ) : (
                <div className="px-2 pt-1 flex items-center justify-center gap-1.5">
                  {phase.steps.map((step, j) => {
                    const ss = stepState(step.key);
                    const isActive = step.key === activeStep;
                    const isLastInPhase = j === phase.steps.length - 1;
                    const triggersTransition = isLastInPhase && phase.key !== "거래처입고완료";
                    const isStale = documentsStale && step.key === "documents";

                    return (
                      <button
                        key={step.key}
                        onClick={() => onSelectStep(step.key)}
                        className={`group flex-1 h-9 px-2.5 rounded text-[12px] font-medium flex items-center justify-center gap-1.5 transition-colors
                          ${isActive ? "ring-2 ring-offset-1 ring-blue-200" : ""}
                          ${
                            isStale
                              ? "bg-amber-50 text-amber-800 border border-amber-300 hover:bg-amber-100"
                              : blocked && ss === "current"
                              ? "bg-red-50 text-red-700"
                              : ss === "done"
                              ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                              : ss === "current"
                              ? "bg-blue-50 text-blue-700 hover:bg-blue-100"
                              : "bg-white text-[var(--muted)] hover:bg-[var(--bg)] border border-[var(--border)]"
                          }
                        `}
                        title={
                          isStale
                            ? "문서 재출력 필요"
                            : triggersTransition
                            ? `완료 시 ${nextPhaseLabel(phase.key)} 상태로 전환`
                            : undefined
                        }
                      >
                        {isStale ? (
                          <span className="w-[16px] h-[16px] rounded-full bg-amber-100 border border-amber-400 flex items-center justify-center text-[10px] font-bold text-amber-700 shrink-0">
                            ⚠
                          </span>
                        ) : (
                          <StepIcon
                            state={blocked && ss === "current" ? "blocked" : ss}
                            num={step.num}
                          />
                        )}
                        <span className="whitespace-nowrap">{step.label}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
        </div>
      </div>
    </div>
  );
}

function nextPhaseLabel(p: PhaseKey): string {
  if (p === "작업대기") return "작업 중";
  if (p === "작업중")   return "작업 완료";
  if (p === "작업완료") return "출고 완료";
  if (p === "출고완료") return "거래처 입고";
  return "";
}

function PhaseNode({ state, isFlagged }: { state: NodeState; isFlagged: boolean }) {
  if (state === "done") {
    return (
      <div
        className="w-7 h-7 rounded-full flex items-center justify-center"
        style={{ background: "var(--primary)" }}
      >
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
          <path d="M2.5 7L5.5 10L11.5 4" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
    );
  }
  if (state === "current") {
    return (
      <div
        className={`w-7 h-7 rounded-full flex items-center justify-center bg-white border-2 ${
          isFlagged ? "border-amber-400" : "border-[var(--primary)]"
        }`}
      >
        <div
          className="w-2.5 h-2.5 rounded-full"
          style={{ background: isFlagged ? "#d97706" : "var(--primary)" }}
        />
      </div>
    );
  }
  return (
    <div className="w-7 h-7 rounded-full bg-white border-2 border-[var(--border-strong)] flex items-center justify-center">
      <div className="w-2 h-2 rounded-full bg-[var(--border-strong)]" />
    </div>
  );
}

function StepIcon({
  state,
  num,
}: {
  state: NodeState | "blocked";
  num: number;
}) {
  if (state === "done") {
    return (
      <span className="w-[16px] h-[16px] rounded-full bg-emerald-600 flex items-center justify-center shrink-0">
        <svg width="9" height="9" viewBox="0 0 14 14" fill="none" aria-hidden>
          <path d="M2.5 7L5.5 10L11.5 4" stroke="white" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
    );
  }
  if (state === "current") {
    return (
      <span className="w-[16px] h-[16px] rounded-full border-2 border-[var(--primary)] bg-white flex items-center justify-center shrink-0">
        <span className="w-1.5 h-1.5 rounded-full bg-[var(--primary)]" />
      </span>
    );
  }
  if (state === "blocked") {
    return (
      <span className="w-[16px] h-[16px] rounded-full bg-red-50 border border-red-300 flex items-center justify-center text-[10px] font-bold text-red-600 shrink-0">
        !
      </span>
    );
  }
  return (
    <span className="w-[16px] h-[16px] rounded-full border border-[var(--border-strong)] bg-white flex items-center justify-center text-[9px] font-semibold text-[var(--muted)] shrink-0">
      {num}
    </span>
  );
}
