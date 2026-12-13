import type { CategoryFilter, CommunityCategory } from './types';

// 카테고리 라벨·목록 탭·화면 문구는 이 파일 한 곳에서만 정의한다
export const CATEGORY_LABELS: Record<CommunityCategory, string> = {
  work: '업무',
  company_life: '회사생활',
  free: '자유',
};

export const CATEGORY_TABS: { key: CategoryFilter; label: string }[] = [
  { key: 'all', label: '전체' },
  { key: 'work', label: CATEGORY_LABELS.work },
  { key: 'company_life', label: CATEGORY_LABELS.company_life },
  { key: 'free', label: CATEGORY_LABELS.free },
];

// 'all' 이면 category 를 보내지 않는다
export function tabToCategory(tab: CategoryFilter): CommunityCategory | undefined {
  return tab === 'all' ? undefined : tab;
}

// 허용 반응 이모지(임시). 디자인이 확정되면 이 배열만 바꾸면 된다 (서버 허용 목록과 같아야 한다)
export const REACTION_EMOJIS = ['👍', '😆', '😢', '😭', '🔥', '👏'] as const;

// 입력 한도 (서버 규칙)
export const COMMUNITY_LIMITS = {
  title: 60,
  content: 3000,
  comment: 1000,
  nickname: 20,
} as const;

export const PAGE_SIZE = 20;
export const POPULAR_TOPIC_COUNT = 5; // 목록 화면 "지금 인기 주제"
export const HOME_POPULAR_COUNT = 3; // 홈 인기글

export const COMMUNITY_TEXT = {
  title: '커뮤니티',
  popularTopics: '지금 인기 주제',
  empty: '아직 올라온 글이 없어요',
  loadMoreFailed: '더 불러오지 못했어요. 눌러서 다시 시도',
  write: '글쓰기',
  comingSoon: '준비 중이에요',
  accepted: '채택',
  postNotFound: '삭제되었거나 없는 글이에요',
  back: '뒤로 가기',
  commentPlaceholder: '따뜻한 조언을 남겨주세요...',
  commentsEmpty: '아직 댓글이 없어요',
  commentsFailed: '댓글을 불러오지 못했어요',
  retry: '다시 시도',
  helpful: '도움돼요',
  mine: '내 글',
} as const;

export const communityLayout = {
  tabBorder: 2,
  avatar: 36,
  avatarSmall: 28,
  reactionChipPaddingY: 4,
  popularCardWidth: 200,
  popularCardGap: 12,
  replyIndent: 36,
  fabBottom: 24,
  fabRight: 16,
  fabHeight: 48,
  inputHeight: 48,
  writeContentMinHeight: 240,
  commentInputMaxHeight: 120,
  headerIcon: 24,
} as const;

// 2차: 글쓰기·댓글·반응 등 쓰기 기능 문구
export const WRITE_TEXT = {
  writeTitle: '글쓰기',
  editTitle: '글 수정',
  category: '카테고리',
  titlePlaceholder: '제목을 입력해주세요',
  contentPlaceholder: '내용을 입력해주세요',
  submit: '등록',
  submitEdit: '수정 완료',
  posted: '등록했어요',
  edited: '수정했어요',
  postDeleted: '글을 삭제했어요',
  leaveTitle: '작성 중인 글이 사라져요',
  leaveMessage: '나가면 입력한 내용이 저장되지 않아요.',
  leave: '나가기',
  stay: '계속 쓰기',
  cancel: '취소',
  nicknameGuide: '커뮤니티에서 보여질 닉네임을 정해주세요. 실명은 공개되지 않아요.',
  nicknamePlaceholder: '닉네임 (1~20자)',
  nicknameConfirm: '확인',
  send: '전송',
  reply: '답글',
  replyCount: '답글',
  replyingTo: '님에게 답글',
  delete: '삭제',
  edit: '수정',
  accept: '채택하기',
  unaccept: '채택 해제',
  accepted: '채택했어요',
  unaccepted: '채택을 해제했어요',
  replaceAcceptTitle: '이미 채택한 답변이 있어요. 바꿀까요?',
  replace: '바꾸기',
  deleteCommentTitle: '댓글을 삭제할까요?',
  deleteCommentWithReplies: '답글도 함께 삭제돼요',
  commentDeleted: '댓글을 삭제했어요',
  deletePostTitle: '글을 삭제할까요?',
  deletePostMessage: '글과 댓글이 모두 삭제돼요',
  bookmarked: '저장했어요',
  unbookmarked: '저장을 취소했어요',
  reactionPickerTitle: '반응 남기기',
  rateLimited: '너무 빨라요. 잠시 후 다시 시도해주세요',
  commentNotFound: '삭제되었거나 없는 댓글이에요',
} as const;
