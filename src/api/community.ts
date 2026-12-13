import { request } from './client';

// 커뮤니티 API (읽기 전용 1차). 응답 모양은 서버 계약 기준.
export type CommunityCategory = 'work' | 'company_life' | 'free';
export type CommunitySort = 'latest' | 'popular';

// 닉네임이 없는 사용자는 서버가 실명(name)을 nickname 으로 내려준다
export type CommunityAuthor = {
  nickname: string;
  level: number;
};

export type ReactionPreview = {
  emojis: string[]; // 상위 3개
  reactorCount: number;
  lastReactor: string | null;
};

// 목록 항목. 본문은 포함되지 않는다
export type CommunityPostItem = {
  id: string;
  category: CommunityCategory;
  title: string;
  createdAt: string;
  author: CommunityAuthor;
  commentCount: number;
  reactionPreview: ReactionPreview;
  hasAccepted: boolean;
  isMine: boolean;
};

export type CommunityPostPage = {
  items: CommunityPostItem[];
  // latest 만 페이지네이션한다. popular 는 항상 null
  nextCursor: string | null;
};

export type CommunityReaction = {
  emoji: string;
  count: number;
  mine: boolean;
};

export type CommunityPost = {
  id: string;
  category: CommunityCategory;
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
  author: CommunityAuthor;
  commentCount: number;
  reactions: CommunityReaction[];
  acceptedCommentId: string | null;
  bookmarked: boolean;
  isMine: boolean;
};

// 답글에는 replyCount, replies, isAccepted 가 없다
export type CommunityReply = {
  id: string;
  parentId: string;
  content: string;
  createdAt: string;
  author: CommunityAuthor;
  isMine: boolean;
  helpfulCount: number;
  helpfulMine: boolean;
};

export type CommunityComment = CommunityReply & {
  isAccepted: boolean;
  replyCount: number;
  replies: CommunityReply[];
};

export type ListCommunityPostsParams = {
  category?: CommunityCategory; // 생략하면 전체
  sort?: CommunitySort;
  limit?: number;
  cursor?: string | null;
};

export function listCommunityPosts(params: ListCommunityPostsParams = {}): Promise<CommunityPostPage> {
  const query: string[] = [];
  if (params.category) query.push(`category=${encodeURIComponent(params.category)}`);
  if (params.sort) query.push(`sort=${encodeURIComponent(params.sort)}`);
  if (params.limit !== undefined) query.push(`limit=${params.limit}`);
  if (params.cursor) query.push(`cursor=${encodeURIComponent(params.cursor)}`);
  const qs = query.length > 0 ? `?${query.join('&')}` : '';
  return request<CommunityPostPage>(`/api/community/posts${qs}`, { auth: true });
}

export function getCommunityPost(id: string): Promise<CommunityPost> {
  return request<CommunityPost>(`/api/community/posts/${encodeURIComponent(id)}`, { auth: true });
}

// 최상위 댓글 배열. 채택된 댓글이 맨 앞
export function listCommunityComments(postId: string): Promise<CommunityComment[]> {
  return request<CommunityComment[]>(`/api/community/posts/${encodeURIComponent(postId)}/comments`, {
    auth: true,
  });
}
