import { router } from 'expo-router';

import { listMyCommunityPosts, listMySavedPosts, listMyCommunityComments, type CursorPage } from '@/api/community';
import type { CommunityPostItem, SavedPostItem, MyCommentItem } from '@/api/community';
import { PostCard } from '@/features/community/PostCard';
import { MYPAGE_PAGE_SIZE, MYPAGE_TEXT } from './constants';
import { MyCommentCard } from './MyCommentCard';
import { MypageList } from './MypageList';
import { useCursorList } from './useCursorList';

// fetchPage 는 렌더마다 바뀌면 안 되므로 모듈 상수로 둔다
const fetchPosts = (cursor: string | null): Promise<CursorPage<CommunityPostItem>> =>
  listMyCommunityPosts({ limit: MYPAGE_PAGE_SIZE, cursor });
const fetchSaved = (cursor: string | null): Promise<CursorPage<SavedPostItem>> =>
  listMySavedPosts({ limit: MYPAGE_PAGE_SIZE, cursor });
const fetchComments = (cursor: string | null): Promise<CursorPage<MyCommentItem>> =>
  listMyCommunityComments({ limit: MYPAGE_PAGE_SIZE, cursor });

const openPost = (id: string) => router.push({ pathname: '/community/[id]', params: { id } });

// 내가 쓴 질문(글). 커뮤니티 PostCard 를 그대로 쓴다
export function MyPostsScreen() {
  const list = useCursorList(fetchPosts);
  return (
    <MypageList
      title={MYPAGE_TEXT.postsTitle}
      emptyText={MYPAGE_TEXT.postsEmpty}
      list={list}
      renderItem={(post) => <PostCard post={post} onPress={openPost} />}
    />
  );
}

// 저장한 글. 상세에서 저장을 취소하고 돌아오면 포커스 재조회로 목록에서 빠진다
export function MySavedScreen() {
  const list = useCursorList(fetchSaved);
  return (
    <MypageList
      title={MYPAGE_TEXT.savedTitle}
      emptyText={MYPAGE_TEXT.savedEmpty}
      list={list}
      renderItem={(post) => <PostCard post={post} onPress={openPost} />}
    />
  );
}

// 내가 쓴 답변(댓글)
export function MyCommentsScreen() {
  const list = useCursorList(fetchComments);
  return (
    <MypageList
      title={MYPAGE_TEXT.commentsTitle}
      emptyText={MYPAGE_TEXT.commentsEmpty}
      list={list}
      renderItem={(comment) => <MyCommentCard comment={comment} />}
    />
  );
}
