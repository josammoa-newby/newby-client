import { fontFamily } from '@/theme';

// 마이페이지 문구·레이아웃 값은 이 파일 한 곳에서만 정의한다. 직급 이름(title)은 서버 값을 그대로 쓰므로 여기에 두지 않는다
export const MYPAGE_LIMITS = {
  nickname: 20,
  statusMessage: 30,
} as const;

export const MYPAGE_PAGE_SIZE = 20;

export const MYPAGE_TEXT = {
  title: '마이페이지',
  statusPlaceholder: '상태 메시지를 입력해보세요',
  comingSoon: '준비 중이에요',
  streak: '연속 기록',
  completedMissions: '완료 미션',
  acceptedAnswers: '채택 답변',
  weekRecords: '이번 주 기록',
  activity: '나의 활동',
  myBoss: '내 상사 관리',
  myDiary: '내가 쓴 일기',
  myPosts: '내가 쓴 질문',
  myComments: '내 답변',
  savedPosts: '저장한 글',
  retry: '다시 시도',
  // 프로필 상세
  detailTitle: '프로필',
  editProfile: '프로필 수정',
  nextLevel: '다음 레벨까지',
  maxLevel: '최고 레벨',
  settings: '설정',
  changeJob: '직무 변경',
  notifications: '알림 설정',
  account: '계정 관리',
  logout: '로그아웃',
  withdraw: '회원 탈퇴',
  logoutTitle: '로그아웃할까요?',
  logoutConfirm: '로그아웃',
  cancel: '취소',
  // 프로필 수정
  editTitle: '프로필 수정',
  nickname: '닉네임',
  nicknamePlaceholder: '닉네임 (1~20자)',
  nicknameHint: '비우면 닉네임이 해제되고 커뮤니티에는 실명이 표시돼요.',
  statusMessage: '상태 메시지',
  statusPlaceholder2: '상태 메시지 (최대 30자)',
  save: '저장',
  saved: '저장했어요',
  leaveTitle: '변경 사항이 사라져요',
  leaveMessage: '나가면 수정한 내용이 저장되지 않아요.',
  leave: '나가기',
  stay: '계속 수정',
  // 직무 변경
  jobTitle: '직무 변경',
  jobQuestion: '어떤 일을 하고 있나요?',
  jobSaved: '직무를 변경했어요',
  // 내 활동 목록
  postsTitle: '내가 쓴 질문',
  savedTitle: '저장한 글',
  commentsTitle: '내가 쓴 답변',
  postsEmpty: '아직 쓴 질문이 없어요',
  savedEmpty: '저장한 글이 없어요',
  commentsEmpty: '아직 쓴 답변이 없어요',
  loadMoreFailed: '더 불러오지 못했어요. 눌러서 다시 시도',
  helpful: '도움돼요',
  reply: '답글',
  // 회원 탈퇴
  withdrawTitle: '회원 탈퇴',
  withdrawWarning: '탈퇴하면 일기, 미션, 커뮤니티 글과 댓글을 포함한 모든 데이터가 영구 삭제돼요. 되돌릴 수 없어요.',
  passwordLabel: '비밀번호',
  passwordPlaceholder: '비밀번호를 입력해주세요',
  withdrawAction: '탈퇴하기',
  withdrawConfirmTitle: '정말 탈퇴할까요?',
  withdrawConfirmMessage: '모든 데이터가 영구 삭제되고 되돌릴 수 없어요.',
  withdrawDone: '탈퇴가 완료됐어요',
  wrongPassword: '비밀번호가 맞지 않아요',
  rateLimited: '너무 빨라요. 잠시 후 다시 시도해주세요',
} as const;

export const WEEKDAY_LABELS = ['일', '월', '화', '수', '목', '금', '토'] as const;

export const mypageLayout = {
  avatar: 64,
  avatarLarge: 120,
  cardGap: 16,
  closeIcon: 24,
  statCardGap: 10,
  dot: 32,
  checkIcon: 19,
  xpBarHeight: 24,
  rowHeight: 50,
  chevron: 20,
  cardPadding: 20,
} as const;

// theme.typography 에 같은 굵기·크기 조합이 없는 마이페이지 전용 글자 스타일 (폰트는 Noto Sans KR)
export const mypageText = {
  name: { fontFamily: fontFamily.bold, fontSize: 20, lineHeight: 28 },
  statValue: { fontFamily: fontFamily.bold, fontSize: 18, lineHeight: 26 },
  cardTitle: { fontFamily: fontFamily.bold, fontSize: 14, lineHeight: 21 },
  row: { fontFamily: fontFamily.medium, fontSize: 16, lineHeight: 24 },
} as const;
