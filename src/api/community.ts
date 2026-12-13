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

// ---- 쓰기 API ----
export type CommunityPostInput = {
  category: CommunityCategory;
  title: string; // 1~60자
  content: string; // 1~3000자
};

// 바뀐 필드만 보낸다 (category 도 변경 가능)
export type CommunityPostPatch = Partial<CommunityPostInput>;

export function createCommunityPost(input: CommunityPostInput): Promise<CommunityPost> {
  return request<CommunityPost>('/api/community/posts', { method: 'POST', body: input, auth: true });
}

export function updateCommunityPost(id: string, patch: CommunityPostPatch): Promise<CommunityPost> {
  return request<CommunityPost>(`/api/community/posts/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: patch,
    auth: true,
  });
}

export function deleteCommunityPost(id: string): Promise<{ id: string }> {
  return request<{ id: string }>(`/api/community/posts/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    auth: true,
  });
}

// 토글. 응답은 갱신된 reactions 전체 배열
export function toggleCommunityReaction(postId: string, emoji: string): Promise<CommunityReaction[]> {
  return request<CommunityReaction[]>(`/api/community/posts/${encodeURIComponent(postId)}/reactions`, {
    method: 'POST',
    body: { emoji },
    auth: true,
  });
}

export type CommunityCommentInput = {
  content: string; // 1~1000자
  parentId?: string; // 답글은 1단계만: 최상위 댓글 id
};

export function createCommunityComment(postId: string, input: CommunityCommentInput): Promise<CommunityReply> {
  return request<CommunityReply>(`/api/community/posts/${encodeURIComponent(postId)}/comments`, {
    method: 'POST',
    body: input,
    auth: true,
  });
}

export function deleteCommunityComment(commentId: string): Promise<{ id: string }> {
  return request<{ id: string }>(`/api/community/comments/${encodeURIComponent(commentId)}`, {
    method: 'DELETE',
    auth: true,
  });
}

// 토글. 본인 댓글이면 400
export function toggleCommentHelpful(commentId: string): Promise<{ helpfulCount: number; mine: boolean }> {
  return request<{ helpfulCount: number; mine: boolean }>(
    `/api/community/comments/${encodeURIComponent(commentId)}/helpful`,
    { method: 'POST', auth: true },
  );
}

// 글쓴이만. 이미 채택된 댓글이 있으면 교체된다
export function acceptCommunityComment(postId: string, commentId: string): Promise<{ acceptedCommentId: string }> {
  return request<{ acceptedCommentId: string }>(`/api/community/posts/${encodeURIComponent(postId)}/accept`, {
    method: 'POST',
    body: { commentId },
    auth: true,
  });
}

export function clearCommunityAccept(postId: string): Promise<{ acceptedCommentId: null }> {
  return request<{ acceptedCommentId: null }>(`/api/community/posts/${encodeURIComponent(postId)}/accept`, {
    method: 'DELETE',
    auth: true,
  });
}

// 토글
export function toggleCommunityBookmark(postId: string): Promise<{ bookmarked: boolean }> {
  return request<{ bookmarked: boolean }>(`/api/community/posts/${encodeURIComponent(postId)}/bookmark`, {
    method: 'POST',
    auth: true,
  });
}

// ---- 내 활동 (마이페이지) ----
export type CommunitySummary = {
  postCount: number;
  commentCount: number;
  acceptedCount: number;
  savedCount: number;
};

// 저장한 글은 목록 항목에 savedAt 이 더 붙는다
export type SavedPostItem = CommunityPostItem & { savedAt: string };

// 내가 쓴 댓글. 원글 정보가 함께 온다
export type MyCommentItem = {
  id: string;
  content: string;
  createdAt: string;
  parentId: string | null;
  post: { id: string; title: string; category: CommunityCategory };
  helpfulCount: number;
};

export type CursorPage<T> = { items: T[]; nextCursor: string | null };

export type CursorParams = { limit?: number; cursor?: string | null };

function cursorQuery({ limit, cursor }: CursorParams): string {
  const query: string[] = [];
  if (limit !== undefined) query.push(`limit=${limit}`);
  if (cursor) query.push(`cursor=${encodeURIComponent(cursor)}`);
  return query.length > 0 ? `?${query.join('&')}` : '';
}

export function getCommunitySummary(): Promise<CommunitySummary> {
  return request<CommunitySummary>('/api/community/me/summary', { auth: true });
}

export function listMyCommunityPosts(params: CursorParams = {}): Promise<CursorPage<CommunityPostItem>> {
  return request<CursorPage<CommunityPostItem>>(`/api/community/me/posts${cursorQuery(params)}`, { auth: true });
}

export function listMySavedPosts(params: CursorParams = {}): Promise<CursorPage<SavedPostItem>> {
  return request<CursorPage<SavedPostItem>>(`/api/community/me/saved${cursorQuery(params)}`, { auth: true });
}

export function listMyCommunityComments(params: CursorParams = {}): Promise<CursorPage<MyCommentItem>> {
  return request<CursorPage<MyCommentItem>>(`/api/community/me/comments${cursorQuery(params)}`, { auth: true });
}
