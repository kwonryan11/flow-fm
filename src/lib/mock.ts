import type { Sg, So } from "./types";

export const sos: So[] = [
  {
    id: "SO-24051",
    sgId: "SG-1042",
    poId: "PO-99123",
    customer: "에이스코스메틱",
    partner: "이마트",
    destination: "이마트 김포물류",
    mode: "화물",
    dueDate: "2026-05-20",
    status: "작업시작",
    itemQty: 480,
    boxQty: 32,
    palletQty: 2,
    items: [
      { sku: "ACE-001", name: "수분크림 50ml", orderedQty: 240, pickedQty: 0, location: "A-12-3" },
      { sku: "ACE-008", name: "토너 200ml", orderedQty: 240, pickedQty: 0, location: "A-12-4" },
    ],
    statusHistory: [
      { status: "작업대기", at: "2026-05-19 09:12", by: "FAM 김지원" },
      { status: "작업시작", at: "2026-05-20 08:04", by: "FM 박서준" },
    ],
  },
  {
    id: "SO-24052",
    sgId: "SG-1042",
    // PO-99123 — SO-24051 과 같은 PO. 하나의 PO 가 점포 단위로 2개 SO 로 분할된 케이스.
    poId: "PO-99123",
    customer: "에이스코스메틱",
    partner: "이마트",
    destination: "이마트 김포물류",
    mode: "화물",
    dueDate: "2026-05-20",
    status: "Picked",
    itemQty: 360,
    boxQty: 24,
    palletQty: 1,
    items: [
      { sku: "ACE-001", name: "수분크림 50ml", orderedQty: 180, pickedQty: 180, location: "A-12-3" },
      { sku: "ACE-014", name: "선크림 60ml", orderedQty: 180, pickedQty: 180, location: "B-04-1" },
    ],
    statusHistory: [
      { status: "작업대기", at: "2026-05-19 09:12", by: "FAM 김지원" },
      { status: "작업시작", at: "2026-05-20 08:04", by: "FM 박서준" },
      { status: "Picked", at: "2026-05-20 09:30", by: "현장 이도윤" },
    ],
  },
  {
    id: "SO-24062",
    sgId: "SG-1043",
    // PO-99201 — SO-24061 과 같은 PO. 1 PO 가 같은 SG 안에서 분할된 케이스 (배송 시 별도 송장).
    poId: "PO-99201",
    customer: "디어푸드",
    partner: "쿠팡",
    destination: "쿠팡 곤지암",
    mode: "택배",
    dueDate: "2026-05-20",
    status: "작업대기",
    itemQty: 40,
    boxQty: 8,
    palletQty: 0,
    items: [
      { sku: "DF-045", name: "건과일믹스 200g", orderedQty: 40, pickedQty: 0, location: "C-02-5" },
    ],
    statusHistory: [{ status: "작업대기", at: "2026-05-19 17:30", by: "FAM 김지원" }],
  },
  {
    id: "SO-24053",
    sgId: "SG-1042",
    // PO-99125 — 같은 SG 안의 다른 PO. SO-24051/24052 가 취소돼도 이 SO 는 진행돼야 함 → 문서 재출력 필요
    poId: "PO-99125",
    customer: "에이스코스메틱",
    partner: "이마트",
    destination: "이마트 김포물류",
    mode: "화물",
    dueDate: "2026-05-20",
    status: "Picked",
    itemQty: 120,
    boxQty: 8,
    palletQty: 1,
    items: [
      { sku: "ACE-022", name: "립밤 3.5g", orderedQty: 120, pickedQty: 120, location: "B-04-2" },
    ],
    statusHistory: [
      { status: "작업대기", at: "2026-05-19 09:12", by: "FAM 김지원" },
      { status: "작업시작", at: "2026-05-20 08:04", by: "FM 박서준" },
      { status: "Picked", at: "2026-05-20 09:45", by: "현장 이도윤" },
    ],
  },
  {
    id: "SO-24061",
    sgId: "SG-1043",
    poId: "PO-99201",
    customer: "디어푸드",
    partner: "쿠팡",
    destination: "쿠팡 곤지암",
    mode: "택배",
    dueDate: "2026-05-20",
    status: "작업대기",
    itemQty: 60,
    boxQty: 12,
    palletQty: 0,
    items: [
      { sku: "DF-021", name: "유기농 견과 250g", orderedQty: 60, pickedQty: 0, location: "C-02-2" },
    ],
    statusHistory: [{ status: "작업대기", at: "2026-05-19 17:30", by: "FAM 김지원" }],
  },
  {
    id: "SO-24071",
    sgId: "SG-1044",
    poId: "PO-99311",
    customer: "한솔식품",
    partner: "롯데마트",
    destination: "롯데마트 양평",
    mode: "화물",
    dueDate: "2026-05-21",
    status: "보류",
    itemQty: 200,
    boxQty: 20,
    palletQty: 1,
    flaggedReason: "재고 부족 확인 필요",
    onHold: {
      reason: "A-08-2 로케이션 실재고 부족 (요청 200ea, 실재고 140ea) — 고객사 부분출고 의사 확인 필요",
      at: "2026-05-20 10:20",
      by: "FM 박서준",
      famMemo: "고객사 회신 대기 중. 11시 전 회신 예정.",
    },
    items: [
      { sku: "HS-301", name: "냉동만두 1kg", orderedQty: 200, pickedQty: 0, location: "A-08-2" },
    ],
    statusHistory: [
      { status: "작업대기", at: "2026-05-19 14:00", by: "FAM 김지원" },
      { status: "작업시작", at: "2026-05-20 09:50", by: "FM 박서준" },
      { status: "보류", at: "2026-05-20 10:20", by: "FM 박서준" },
    ],
  },
  {
    id: "SO-24081",
    sgId: "SG-1045",
    poId: "PO-99412",
    customer: "그린뷰티",
    partner: "올리브영",
    destination: "올리브영 동남권",
    mode: "택배",
    dueDate: "2026-05-19",
    status: "출고완료",
    itemQty: 90,
    boxQty: 15,
    palletQty: 0,
    items: [
      { sku: "GB-010", name: "립밤 4g", orderedQty: 90, pickedQty: 90, location: "D-01-3" },
    ],
    statusHistory: [
      { status: "작업대기", at: "2026-05-18 11:00", by: "FAM 김지원" },
      { status: "작업시작", at: "2026-05-19 08:00", by: "FM 박서준" },
      { status: "Picked", at: "2026-05-19 09:00", by: "현장 이도윤" },
      { status: "작업완료", at: "2026-05-19 11:20", by: "FM 박서준" },
      { status: "출고완료", at: "2026-05-19 14:40", by: "FM 박서준" },
    ],
  },
  {
    id: "SO-24091",
    sgId: "SG-1046",
    poId: "PO-99502",
    customer: "테크파트너스",
    partner: "GS네트웍스",
    destination: "GS네트웍스 부평",
    mode: "화물",
    dueDate: "2026-05-21",
    status: "보류",
    itemQty: 120,
    boxQty: 10,
    palletQty: 1,
    flaggedReason: "Carton Label 미수신",
    onHold: {
      reason: "Carton Label 미수신 — 고객사 재발급 요청 대기",
      at: "2026-05-20 09:00",
      by: "FM 박서준",
    },
    items: [
      { sku: "TP-220", name: "케이블 1m", orderedQty: 120, pickedQty: 0, location: "E-03-1" },
    ],
    statusHistory: [
      { status: "작업대기", at: "2026-05-19 16:00", by: "FAM 김지원" },
      { status: "보류", at: "2026-05-20 09:00", by: "FM 박서준" },
    ],
  },
  // 같은 PO 가 다른 착지·다른 SG 로 분할된 케이스
  // PO-99601 (라이프스토어) 가 신세계 의왕 / 신세계 부천 두 점포로 동시 발주
  {
    id: "SO-24101",
    sgId: "SG-1051",
    poId: "PO-99601",
    customer: "라이프스토어",
    partner: "신세계",
    destination: "신세계 의왕",
    mode: "화물",
    dueDate: "2026-05-22",
    status: "작업대기",
    itemQty: 240,
    boxQty: 20,
    palletQty: 1,
    items: [
      { sku: "LS-110", name: "보온병 500ml", orderedQty: 120, pickedQty: 0, location: "F-01-2" },
      { sku: "LS-205", name: "텀블러 350ml", orderedQty: 120, pickedQty: 0, location: "F-01-3" },
    ],
    statusHistory: [{ status: "작업대기", at: "2026-05-20 10:00", by: "FAM 김지원" }],
  },
  {
    id: "SO-24102",
    sgId: "SG-1052",
    poId: "PO-99601",
    customer: "라이프스토어",
    partner: "신세계",
    destination: "신세계 부천",
    mode: "화물",
    dueDate: "2026-05-22",
    status: "작업대기",
    itemQty: 180,
    boxQty: 15,
    palletQty: 1,
    items: [
      { sku: "LS-110", name: "보온병 500ml", orderedQty: 90, pickedQty: 0, location: "F-01-2" },
      { sku: "LS-205", name: "텀블러 350ml", orderedQty: 90, pickedQty: 0, location: "F-01-3" },
    ],
    statusHistory: [{ status: "작업대기", at: "2026-05-20 10:00", by: "FAM 김지원" }],
  },
  // ─────────────────────────────────────────────────────────────────────
  // 복합 매트릭스 시나리오 — 2개의 PO 가 공통 점포로 동시 발주
  //   PO-99710: A(강남), B(송파)         → 2 SO
  //   PO-99711: A(강남), B(송파), C(분당) → 3 SO
  //   각 SG (강남·송파·분당) 안에는 1~2개의 SO 가 서로 다른 PO 로 묶여 있음.
  //   → AM 이 한 PO 를 취소하면 여러 SG 에 동시 영향 (각 SG 에 남은 SO 가 있어 documentsStale)
  // ─────────────────────────────────────────────────────────────────────
  {
    id: "SO-24201",
    sgId: "SG-1061",
    poId: "PO-99710",
    customer: "커피로스터스",
    partner: "스타벅스",
    destination: "스타벅스 강남",
    mode: "화물",
    dueDate: "2026-05-23",
    status: "작업대기",
    itemQty: 120,
    boxQty: 10,
    palletQty: 1,
    items: [
      { sku: "CR-100", name: "원두 블렌드 500g", orderedQty: 120, pickedQty: 0, location: "G-02-1" },
    ],
    statusHistory: [{ status: "작업대기", at: "2026-05-20 14:00", by: "FAM 김지원" }],
  },
  {
    id: "SO-24202",
    sgId: "SG-1062",
    poId: "PO-99710",
    customer: "커피로스터스",
    partner: "스타벅스",
    destination: "스타벅스 송파",
    mode: "화물",
    dueDate: "2026-05-23",
    status: "작업대기",
    itemQty: 120,
    boxQty: 10,
    palletQty: 1,
    items: [
      { sku: "CR-100", name: "원두 블렌드 500g", orderedQty: 120, pickedQty: 0, location: "G-02-1" },
    ],
    statusHistory: [{ status: "작업대기", at: "2026-05-20 14:00", by: "FAM 김지원" }],
  },
  {
    id: "SO-24203",
    sgId: "SG-1061",
    poId: "PO-99711",
    customer: "커피로스터스",
    partner: "스타벅스",
    destination: "스타벅스 강남",
    mode: "화물",
    dueDate: "2026-05-23",
    status: "작업대기",
    itemQty: 240,
    boxQty: 20,
    palletQty: 1,
    items: [
      { sku: "CR-220", name: "바닐라 시럽 750ml", orderedQty: 120, pickedQty: 0, location: "G-02-4" },
      { sku: "CR-221", name: "캐러멜 시럽 750ml", orderedQty: 120, pickedQty: 0, location: "G-02-5" },
    ],
    statusHistory: [{ status: "작업대기", at: "2026-05-20 14:00", by: "FAM 김지원" }],
  },
  {
    id: "SO-24204",
    sgId: "SG-1062",
    poId: "PO-99711",
    customer: "커피로스터스",
    partner: "스타벅스",
    destination: "스타벅스 송파",
    mode: "화물",
    dueDate: "2026-05-23",
    status: "작업대기",
    itemQty: 240,
    boxQty: 20,
    palletQty: 1,
    items: [
      { sku: "CR-220", name: "바닐라 시럽 750ml", orderedQty: 120, pickedQty: 0, location: "G-02-4" },
      { sku: "CR-221", name: "캐러멜 시럽 750ml", orderedQty: 120, pickedQty: 0, location: "G-02-5" },
    ],
    statusHistory: [{ status: "작업대기", at: "2026-05-20 14:00", by: "FAM 김지원" }],
  },
  {
    id: "SO-24205",
    sgId: "SG-1063",
    poId: "PO-99711",
    customer: "커피로스터스",
    partner: "스타벅스",
    destination: "스타벅스 분당",
    mode: "화물",
    dueDate: "2026-05-23",
    status: "작업대기",
    itemQty: 240,
    boxQty: 20,
    palletQty: 1,
    items: [
      { sku: "CR-220", name: "바닐라 시럽 750ml", orderedQty: 120, pickedQty: 0, location: "G-02-4" },
      { sku: "CR-221", name: "캐러멜 시럽 750ml", orderedQty: 120, pickedQty: 0, location: "G-02-5" },
    ],
    statusHistory: [{ status: "작업대기", at: "2026-05-20 14:00", by: "FAM 김지원" }],
  },
];

export const sgs: Sg[] = [
  {
    id: "SG-1042",
    customer: "에이스코스메틱",
    partner: "이마트",
    destination: "이마트 김포물류",
    mode: "화물",
    dueDate: "2026-05-20",
    createdAt: "2026-05-19 09:12",
    status: "작업중",
    currentStep: "inspect",
    soIds: ["SO-24051", "SO-24052", "SO-24053"],
    customerPalletizing: false,
    famRequest: {
      at: "2026-05-19 09:14",
      by: "FAM 김지원",
      content: "토너는 별도 팔레트로 적재 요청드립니다. 라벨 위치 상단으로.",
      attachments: ["palletizing-spec.pdf"],
    },
    dispatch: { status: "Not Started", assignee: null },
    simulation: {
      expectedPallets: 3,
      composition: [
        { pallet: 1, boxes: 24, weight: 380 },
        { pallet: 2, boxes: 20, weight: 320 },
        { pallet: 3, boxes: 12, weight: 200 },
      ],
    },
  },
  {
    id: "SG-1043",
    customer: "디어푸드",
    partner: "쿠팡",
    destination: "쿠팡 곤지암",
    mode: "택배",
    dueDate: "2026-05-20",
    createdAt: "2026-05-19 17:30",
    status: "작업대기",
    currentStep: "assign",
    soIds: ["SO-24061", "SO-24062"],
    customerPalletizing: false,
    dispatch: { status: "Not Started", assignee: null },
  },
  {
    id: "SG-1044",
    customer: "한솔식품",
    partner: "롯데마트",
    destination: "롯데마트 양평",
    mode: "화물",
    dueDate: "2026-05-21",
    createdAt: "2026-05-19 14:00",
    status: "보류",
    currentStep: "inspect",
    soIds: ["SO-24071"],
    customerPalletizing: true,
    famRequest: {
      at: "2026-05-20 10:25",
      by: "FAM 김지원",
      content: "부분출고 가능 여부 고객사에 확인 요청드립니다.",
    },
    dispatch: { status: "Delayed", assignee: "FM" },
  },
  {
    id: "SG-1045",
    customer: "그린뷰티",
    partner: "올리브영",
    destination: "올리브영 동남권",
    mode: "택배",
    dueDate: "2026-05-19",
    createdAt: "2026-05-18 11:00",
    status: "출고완료",
    currentStep: "consigneeReceipt",
    soIds: ["SO-24081"],
    customerPalletizing: false,
    dispatch: {
      status: "Completed",
      assignee: "FM",
      transportType: "FTL",
      carrier: "CJ대한통운",
      vehicle: "1톤 카고",
      plate: "12가3456",
      driver: "한기수",
      driverPhone: "010-2233-4455",
      loadAt: "2026-05-19 13:00",
    },
  },
  {
    id: "SG-1041",
    customer: "베이커리코",
    partner: "스타벅스",
    destination: "스타벅스 강남",
    mode: "택배",
    dueDate: "2026-05-18",
    createdAt: "2026-05-17 09:00",
    status: "거래처입고완료",
    currentStep: "consigneeReceipt",
    soIds: [],
    customerPalletizing: false,
    dispatch: {
      status: "Completed",
      assignee: "고객사",
      vehicle: "1톤 윙바디",
      plate: "34나5678",
      driver: "박재호",
      driverPhone: "010-9999-1234",
      loadAt: "2026-05-18 10:00",
    },
    consigneeReceiptAt: "2026-05-19",
  },
  {
    id: "SG-1046",
    customer: "테크파트너스",
    partner: "GS네트웍스",
    destination: "GS네트웍스 부평",
    mode: "화물",
    dueDate: "2026-05-21",
    createdAt: "2026-05-19 16:00",
    status: "보류",
    currentStep: "assign",
    soIds: ["SO-24091"],
    customerPalletizing: false,
    famRequest: {
      at: "2026-05-20 09:05",
      by: "FAM 김지원",
      content: "Carton Label 재발급 요청하였습니다. 수신 후 진행 부탁드려요.",
    },
    dispatch: { status: "Not Started", assignee: null },
  },
  // PO-99601 분할 — 같은 PO 가 다른 SG 두 곳에 묶임 (착지 별로 SG 분리)
  {
    id: "SG-1051",
    customer: "라이프스토어",
    partner: "신세계",
    destination: "신세계 의왕",
    mode: "화물",
    dueDate: "2026-05-22",
    createdAt: "2026-05-20 10:00",
    status: "작업대기",
    currentStep: "assign",
    soIds: ["SO-24101"],
    customerPalletizing: false,
    dispatch: { status: "Not Started", assignee: null },
  },
  {
    id: "SG-1052",
    customer: "라이프스토어",
    partner: "신세계",
    destination: "신세계 부천",
    mode: "화물",
    dueDate: "2026-05-22",
    createdAt: "2026-05-20 10:00",
    status: "작업대기",
    currentStep: "assign",
    soIds: ["SO-24102"],
    customerPalletizing: false,
    dispatch: { status: "Not Started", assignee: null },
  },
  // 매트릭스 시나리오 — 각 SG 가 1~2개 SO 를 가지며, 서로 다른 PO 의 SO 가 한 SG 안에 섞임
  {
    id: "SG-1061",
    customer: "커피로스터스",
    partner: "스타벅스",
    destination: "스타벅스 강남",
    mode: "화물",
    dueDate: "2026-05-23",
    createdAt: "2026-05-20 14:00",
    status: "작업대기",
    currentStep: "assign",
    soIds: ["SO-24201", "SO-24203"], // PO-99710 + PO-99711
    customerPalletizing: false,
    dispatch: { status: "Not Started", assignee: null },
  },
  {
    id: "SG-1062",
    customer: "커피로스터스",
    partner: "스타벅스",
    destination: "스타벅스 송파",
    mode: "화물",
    dueDate: "2026-05-23",
    createdAt: "2026-05-20 14:00",
    status: "작업대기",
    currentStep: "assign",
    soIds: ["SO-24202", "SO-24204"], // PO-99710 + PO-99711
    customerPalletizing: false,
    dispatch: { status: "Not Started", assignee: null },
  },
  {
    id: "SG-1063",
    customer: "커피로스터스",
    partner: "스타벅스",
    destination: "스타벅스 분당",
    mode: "화물",
    dueDate: "2026-05-23",
    createdAt: "2026-05-20 14:00",
    status: "작업대기",
    currentStep: "assign",
    soIds: ["SO-24205"], // PO-99711 only (C 점포는 PO-99711 에만)
    customerPalletizing: false,
    dispatch: { status: "Not Started", assignee: null },
  },
];

export function getSg(id: string) {
  return sgs.find((s) => s.id === id);
}
export function getSo(id: string) {
  return sos.find((s) => s.id === id);
}
export function getSosBySg(sgId: string) {
  return sos.filter((s) => s.sgId === sgId);
}
/** 같은 PO 를 공유하는 SO 들 (자기 자신 제외). */
export function getSiblingSosByPo(soId: string) {
  const target = sos.find((s) => s.id === soId);
  if (!target) return [];
  return sos.filter((s) => s.poId === target.poId && s.id !== soId);
}

/**
 * SG 의 effective Palletize 시뮬레이션 결과.
 *  - 택배 → null (파렛트 개념 없음)
 *  - 고객사 지정 팔레타이징인 경우: 고객사가 제공한 데이터(simulation 필드)가 있으면 그것만,
 *    없으면 null (자동 산출하지 않음 — 고객사 데이터 수신 대기)
 *  - 고객사 지정이 아닌 경우: simulation 있으면 그대로, 없으면 SO 들의 boxQty/palletQty 로 자동 산출
 */
export function getEffectiveSimulation(
  sg: { id: string; mode: "화물" | "택배"; customerPalletizing?: boolean; simulation?: { expectedPallets: number; composition: { pallet: number; boxes: number; weight: number }[] } }
): { expectedPallets: number; composition: { pallet: number; boxes: number; weight: number }[]; auto: boolean } | null {
  if (sg.mode !== "화물") return null;
  if (sg.simulation) {
    return { ...sg.simulation, auto: false };
  }
  // 고객사 지정 팔레타이징인데 데이터가 없으면 자동 산출하지 않음 (수신 대기)
  if (sg.customerPalletizing) return null;
  // 시스템 자동 산출 (고객사 지정 없을 때만)
  const sgSos = sos.filter((s) => s.sgId === sg.id);
  const totalBox = sgSos.reduce((a, s) => a + s.boxQty, 0);
  const totalPallet = Math.max(1, sgSos.reduce((a, s) => a + s.palletQty, 0));
  const avgBoxPerPallet = Math.ceil(totalBox / totalPallet);
  const weightPerBox = 16; // 가정 (kg)
  const composition: { pallet: number; boxes: number; weight: number }[] = [];
  let remaining = totalBox;
  for (let i = 1; i <= totalPallet; i++) {
    const boxes = i < totalPallet ? avgBoxPerPallet : remaining;
    composition.push({ pallet: i, boxes, weight: boxes * weightPerBox });
    remaining -= boxes;
  }
  return { expectedPallets: totalPallet, composition, auto: true };
}

/** SO 의 SKU 별 effective 주문 수량 (AM 이 PO 수정한 경우 override 반영). */
export function effectiveOrderedQty(
  so: { items: { sku: string; orderedQty: number }[] },
  sku: string,
  itemOverrides?: Record<string, number>
): number {
  if (itemOverrides && sku in itemOverrides) return itemOverrides[sku];
  return so.items.find((i) => i.sku === sku)?.orderedQty ?? 0;
}

/** SO 의 effective 전체 주문 수량 (override 반영). */
export function effectiveTotalOrderedQty(
  so: { items: { sku: string; orderedQty: number }[] },
  itemOverrides?: Record<string, number>
): number {
  return so.items.reduce(
    (acc, it) => acc + (itemOverrides?.[it.sku] ?? it.orderedQty),
    0
  );
}
