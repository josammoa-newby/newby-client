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
} as const;
