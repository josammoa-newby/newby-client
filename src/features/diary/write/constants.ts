import type { ImageSource } from 'expo-image';

import { fontFamily } from '@/theme';

// 일기 작성 화면 값. 서버 규칙(docs/api.md)을 따른다.
export const MAX_CONTENT_LENGTH = 2000;
// 서버 title 은 앞뒤 공백 제거 후 1~50자 (비우면 제목 없음)
export const MAX_TITLE_LENGTH = 50;
// 서버 MIN_ANALYZE_LENGTH. 앞뒤 공백을 뺀 길이가 이보다 짧으면 분석할 수 없다
export const MIN_ANALYZE_LENGTH = 20;

// 일기 한 편(그날 첫 일기)에 지급되는 경험치. 서버 diary_xp_reward() 와 같은 값. 실제 지급량은 서버 응답(reward.gainedXp)을 쓴다
export const DIARY_XP_REWARD = 20;

// 서버 mood 는 20자 이하 문자열이라 라벨을 그대로 보낸다. 선택 순서(최고 → 속상)대로 나열한다
export const MOODS: readonly { label: string; icon: ImageSource }[] = [
  { label: '최고', icon: require('../../../../assets/mood-best.png') },
  { label: '좋음', icon: require('../../../../assets/mood-good.png') },
  { label: '보통', icon: require('../../../../assets/mood-normal.png') },
  { label: '지침', icon: require('../../../../assets/mood-tired.png') },
  { label: '속상', icon: require('../../../../assets/mood-sad.png') },
];

// 감정 라벨에 맞는 아이콘. 예전 값(뿌듯, 평온, 불안, 힘듦 등)은 매핑이 없어 undefined (글자 배지로만 보여 준다)
export function moodIcon(label: string | null): ImageSource | undefined {
  return MOODS.find((mood) => mood.label === label)?.icon;
}

export const writeLayout = {
  bodyMinHeight: 180,
  sectionGap: 20,
  moodIconWidth: 45,
  moodIconHeight: 41,
  moodBadgeIconWidth: 22,
  moodBadgeIconHeight: 20,
  savedMascot: 180,
  headerSide: 72, // 헤더 좌우 칸 너비 (제목을 가운데에 두려고 양쪽을 같게)
  noticeIcon: 36,
  xpChipTop: -10, // 기록 완료 버튼 위쪽으로 튀어나오는 양
  xpChipRight: 12,
} as const;

// 임시저장·불러오기 안내 (토스트)
export const WRITE_TEXT = {
  draftEmpty: '저장할 내용이 없어요',
  draftSaved: '임시저장했어요',
  draftFailed: '임시저장하지 못했어요',
  draftLoaded: '임시저장한 글을 불러왔어요',
} as const;

// theme.typography 에 같은 굵기·크기 조합이 없는 작성 화면 전용 글자 스타일 (폰트는 Noto Sans KR)
export const writeText = {
  date: { fontFamily: fontFamily.bold, fontSize: 20, lineHeight: 28 },
  question: { fontFamily: fontFamily.medium, fontSize: 15, lineHeight: 22 },
  savedXp: { fontFamily: fontFamily.bold, fontSize: 40, lineHeight: 52 },
} as const;
