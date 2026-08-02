export type Chapter = {
  id: string;
  number: string;
  label: string;
  title: string;
  thesis: string;
  route: string;
  metric: string;
  accent: string;
  slides: string[];
};

const asset = (path: string) => `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}${path}`;

export const chapters: Chapter[] = [
  {
    id: "question",
    number: "01",
    label: "논점",
    title: "무엇이 실제 변수인가",
    thesis: "시각자료의 효과를 묻기 전에, 처리 비용이 어디로 이동하는지 봅니다.",
    route: "핵심 질문 → 세 계보의 수렴",
    metric: "질문의 해상도",
    accent: "#17d7e8",
    slides: [asset("/slides/slide-04.png"), asset("/slides/slide-05.png")],
  },
  {
    id: "cognition",
    number: "02",
    label: "인지",
    title: "인지의 엔진을 들여다보다",
    thesis: "CTML·인지부하·효과크기를 하나의 처리 시스템으로 연결합니다.",
    route: "이중채널 → 작업기억 → 효과크기",
    metric: "처리 비용",
    accent: "#53f2bc",
    slides: [asset("/slides/slide-07.png"), asset("/slides/slide-08.png"), asset("/slides/slide-09.png")],
  },
  {
    id: "methods",
    number: "03",
    label: "기법",
    title: "관계를 만드는 기법",
    thesis: "도구의 이름보다, 어떤 관계를 외부화하는지가 핵심입니다.",
    route: "기법 도감 → 개념도 → 드로잉",
    metric: "관계의 외부화",
    accent: "#60a5fa",
    slides: [asset("/slides/slide-11.png"), asset("/slides/slide-12.png"), asset("/slides/slide-13.png")],
  },
  {
    id: "validation",
    number: "04",
    label: "검증",
    title: "통념을 반증하고 조건을 설계하다",
    thesis: "좋아 보이는 장식과 실제 학습을 돕는 신호를 분리합니다.",
    route: "신화 → 유혹적 디테일 → 조건부 원칙",
    metric: "신호 대 장식",
    accent: "#f6bd44",
    slides: [asset("/slides/slide-15.png"), asset("/slides/slide-16.png"), asset("/slides/slide-17.png")],
  },
  {
    id: "execution",
    number: "05",
    label: "실행",
    title: "완결성과 부하를 함께 다루다",
    thesis: "선택 기준·루브릭·체크리스트로 판단을 실행 가능한 절차로 바꿉니다.",
    route: "트레이드오프 → 선택 → 루브릭 → 체크",
    metric: "실행 가능성",
    accent: "#fb7185",
    slides: [
      asset("/slides/slide-19.png"),
      asset("/slides/slide-20.png"),
      asset("/slides/slide-21.png"),
      asset("/slides/slide-22.png"),
    ],
  },
  {
    id: "conclusion",
    number: "06",
    label: "결론",
    title: "검수하고, 한계를 남기다",
    thesis: "좋은 시각화는 답을 닫지 않고 다음 검증의 좌표를 남깁니다.",
    route: "한계 → 종합 → 참고문헌",
    metric: "다음 검증 좌표",
    accent: "#c4b5fd",
    slides: [asset("/slides/slide-24.png"), asset("/slides/slide-25.png"), asset("/slides/slide-26.png")],
  },
];
