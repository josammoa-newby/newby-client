// 상사 설정 화면. 프로필·문항 화면은 Figma 를 따르고, 등록 방식 선택·결과 화면은 디자인이 없는 임시 UI.
// 길이 제한은 서버 규칙(docs/api.md)을 따른다.
export const NICKNAME_MAX_LENGTH = 20;
export const POSITION_MAX_LENGTH = 50;

// 4점 슬라이더 ↔ 서버 값. 서버는 리커트를 1~5 정수로 받으므로 중립(3)을 뺀 {1, 2, 4, 5} 로 매핑한다.
// UI 인덱스 0~3 → 서버 값. 서버에 이미 3이 저장돼 있어도 UI 에서는 "선택 없음"으로 본다.
export const LIKERT_SERVER_VALUES = [1, 2, 4, 5] as const;
export const LIKERT_LABELS = ['전혀\n아니다', '아니다', '그렇다', '매우\n그렇다'] as const;

export function likertIndexOf(value: unknown): number | null {
  const index = LIKERT_SERVER_VALUES.findIndex((v) => v === value);
  return index === -1 ? null : index;
}

export const supervisorColors = {
  progressFill: '#ffcc53', // 진행 바 채움 (theme.colors.primaryLight 와 같은 연한 노랑)
  duckBg: '#fdebc8', // 슬라이더 오리 아이콘 배경
  resultTint: '#fff0d6', // 결과 화면 코드 칩 배경 (얼룩 이미지와 같은 색)
} as const;

export const supervisorLayout = {
  sectionGap: 20,
  progressHeight: 7,
  sliderDot: 26,
  sliderLine: 3,
  sliderRowHeight: 56,
  duckSize: 48,
  duckRadius: 14,
  optionCardHeight: 76,
} as const;

// 결과 화면 치수 (boss.png, 393 폭 기준 pt)
export const resultLayout = {
  contentTop: 40,
  captionGap: 12,
  chipGap: 20,
  chipPaddingX: 9,
  chipHeight: 26,
  duckGap: 49,
  duckWidth: 135,
  duckHeight: 227,
  blobWidth: 233,
  blobHeight: 172,
  blobLeft: -44,
  blobTop: 49,
  cardGap: 54,
  cardPaddingX: 18,
  cardPaddingTop: 16,
  cardPaddingBottom: 22,
  cardTitleGap: 23,
  bulletGap: 9,
  bulletDot: 3,
  bulletDotGap: 8,
  bulletDotWidth: 12,
  noticeGap: 19,
  noticeIcon: 15,
  noticeIconGap: 6,
} as const;

// 결과 화면 오리 (typeKey → 이미지). 4종 외 값이면 오리 영역을 숨긴다
export const RESULT_DUCKS = {
  DC: require('../../../assets/supervisor/duck-dc.png'),
  DA: require('../../../assets/supervisor/duck-da.png'),
  IC: require('../../../assets/supervisor/duck-ic.png'),
  IA: require('../../../assets/supervisor/duck-ia.png'),
} as const;

// 코드 칩에 영향을 주는 4개 축만 안내 대상으로 본다 (speed, stability 제외)
export const CODE_AXES = ['directness', 'control', 'reporting', 'warmth'] as const;
