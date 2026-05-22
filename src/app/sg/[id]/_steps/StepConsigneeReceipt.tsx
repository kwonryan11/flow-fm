"use client";

import { useState } from "react";
import { Card } from "@/components/Card";
import { Button } from "@/components/Button";
import { Modal } from "@/components/Modal";
import { useSgRuntime } from "@/lib/store";
import type { Sg } from "@/lib/types";

interface Props {
  sg: Sg;
  done: boolean;
  isCurrent: boolean;
  shipped: boolean; // 출고완료 또는 그 이후
  onComplete: () => void;
}

export function StepConsigneeReceipt({ sg, done, isCurrent, shipped, onComplete }: Props) {
  const [showConfirm, setShowConfirm] = useState(false);
  const { state: sgRuntime, update: updateSg } = useSgRuntime(sg.id);
  const evidence = sgRuntime?.consigneeReceiptEvidence ?? [];

  function addEvidence(files: FileList | null) {
    if (!files || files.length === 0) return;
    const names = Array.from(files).map((f) => f.name);
    updateSg({ consigneeReceiptEvidence: [...evidence, ...names] });
  }
  function removeEvidence(idx: number) {
    updateSg({ consigneeReceiptEvidence: evidence.filter((_, i) => i !== idx) });
  }

  // 시뮬레이션용: 출고 후 거래처 입고 확인 가능
  const canConfirm = shipped && !done;

  return (
    <Card
      title="⑥ 거래처 입고 확인"
      action={
        <div className="text-[12px] text-[var(--muted)]">
          {done
            ? "거래처 입고 완료"
            : isCurrent
            ? shipped
              ? "운송 중 — 거래처 입고 확인 대기"
              : "출고완료 승인 후 활성화"
            : "대기 중"}
        </div>
      }
    >
      <div className="space-y-4">
        <div className="text-[12px] text-[var(--muted)] leading-relaxed">
          거래처에서 화물을 인수받고 입고 확인하면 SG 흐름이 종료됩니다. 거래처가 직접
          확인하거나, 거래처로부터 받은 인수증을 기준으로 FM이 대리 등록할 수 있습니다.
        </div>

        {/* 진행 정보 */}
        <div className="grid grid-cols-3 gap-3 text-[12px]">
          <InfoCell label="출고일" value={sg.dueDate} />
          <InfoCell label="착지" value={sg.destination} />
          <InfoCell
            label="배차 상차 예정"
            value={sg.dispatch.loadAt ?? "미입력"}
            muted={!sg.dispatch.loadAt}
          />
        </div>

        {/* 거래처 입고 증빙 자료 (선택) */}
        <div className="border border-[var(--border)] rounded">
          <div className="px-3 py-2 bg-[var(--bg)] flex items-center justify-between">
            <div className="text-[12px] font-medium flex items-center gap-1.5">
              거래처 입고 증빙 자료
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
              거래처 인수증, 입고 사진, 서명 스캔본 등을 첨부할 수 있습니다.
              POD(Proof of Delivery) 분쟁 시 입증 자료로 사용됩니다.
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
                    e.target.value = "";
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

        {done && (
          <div className="border-l-[3px] border-purple-500 bg-purple-50 px-3 py-2.5 rounded">
            <div className="text-[12px] font-medium text-purple-800">
              ✓ 거래처 입고 확인됨 — SG가 종료되었습니다.
            </div>
          </div>
        )}

        {!shipped && !done && (
          <div className="border border-dashed border-[var(--border)] bg-[var(--bg)] px-3 py-3 rounded text-[12px] text-[var(--muted)]">
            출고완료 승인 전입니다. 5번 단계(출고 승인)를 먼저 완료하세요.
          </div>
        )}

        <div className="flex justify-end gap-2">
          <Button
            variant="primary"
            disabled={!canConfirm}
            onClick={() => setShowConfirm(true)}
          >
            {done ? "✓ 입고 확인됨" : "거래처 입고 확인 처리"}
          </Button>
        </div>
      </div>

      <Modal
        open={showConfirm}
        title="거래처 입고 확인 처리"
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
              확인 처리
            </Button>
          </>
        }
      >
        <div className="space-y-2 text-[13px]">
          <div className="flex justify-between">
            <span className="text-[var(--muted)]">SG ID</span>
            <span className="font-medium">{sg.id}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[var(--muted)]">착지</span>
            <span className="font-medium">{sg.destination}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[var(--muted)]">거래처</span>
            <span className="font-medium">{sg.partner}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[var(--muted)]">증빙 자료</span>
            <span className={`font-medium tabular-nums ${evidence.length === 0 ? "text-[var(--muted)]" : ""}`}>
              {evidence.length === 0 ? "첨부 없음" : `${evidence.length}개 첨부`}
            </span>
          </div>
          <div className="mt-3 text-[12px] text-purple-700 bg-purple-50 border border-purple-200 rounded p-2">
            확인 처리하면 SG 상태가 ‘거래처 입고 완료’로 전환되며 흐름이 종료됩니다.
          </div>
        </div>
      </Modal>
    </Card>
  );
}

function InfoCell({ label, value, muted }: { label: string; value: string; muted?: boolean }) {
  return (
    <div className="bg-[var(--bg)] border border-[var(--border)] rounded px-3 py-2">
      <div className="text-[11px] text-[var(--muted)]">{label}</div>
      <div className={`text-[13px] font-medium mt-0.5 ${muted ? "text-[var(--muted)]" : ""}`}>
        {value}
      </div>
    </div>
  );
}
