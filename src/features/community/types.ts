import type { CommunityCategory } from '@/api/community';

export type {
  CommunityAuthor,
  CommunityCategory,
  CommunityComment,
  CommunityPost,
  CommunityPostItem,
  CommunityPostPage,
  CommunityReaction,
  CommunityReply,
  CommunitySort,
  ReactionPreview,
} from '@/api/community';

// 목록 상단 탭. 'all' 은 category 를 보내지 않는다
export type CategoryFilter = CommunityCategory | 'all';
