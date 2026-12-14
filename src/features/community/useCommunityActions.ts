import { router } from 'expo-router';
import { useCallback, useRef, useState } from 'react';

import { ApiError } from '@/api/errors';
import {
  acceptCommunityComment,
  clearCommunityAccept,
  createCommunityComment,
  deleteCommunityComment,
  deleteCommunityPost,
  toggleCommentHelpful,
  toggleCommunityBookmark,
  toggleCommunityReaction,
} from '@/api/community';
import { WRITE_TEXT } from './constants';
import { communityErrorMessage } from './errors';
import { setFlash } from './flash';
import type { CommunityComment, CommunityPost, CommunityReply } from './types';
import { patchComment, toggleReactionLocal } from './utils';

type Confirm =
  | { kind: 'deleteComment'; commentId: string; hasReplies: boolean }
  | { kind: 'deletePost' }
  | { kind: 'replaceAccept'; commentId: string }
  | { kind: 'accept'; commentId: string; nickname: string }
  | null;

export type ReplyTarget = { parentId: string; nickname: string };

type Params = {
  id: string;
  post: CommunityPost | null;
  comments: CommunityComment[] | null;
  setPost: React.Dispatch<React.SetStateAction<CommunityPost | null>>;
  setComments: React.Dispatch<React.SetStateAction<CommunityComment[] | null>>;
  reload: () => Promise<void>;
  showToast: (message: string) => void;
  ensureNickname: () => Promise<boolean>;
};

// 글 상세의 쓰기 동작 모음. 반응·도움돼요·저장은 낙관적으로 바꾸고 실패하면 되돌린 뒤 토스트로 알린다.
// 서버가 돌려준 값(reactions, helpfulCount, bookmarked)이 오면 그 값으로 맞춘다.
export function useCommunityActions({ id, post, comments, setPost, setComments, reload, showToast, ensureNickname }: Params) {
  const [commentText, setCommentText] = useState('');
  const [replyTo, setReplyTo] = useState<ReplyTarget | null>(null);
  const [sending, setSending] = useState(false);
  const [confirm, setConfirm] = useState<Confirm>(null);
  const [confirmBusy, setConfirmBusy] = useState(false);
  const [confirmError, setConfirmError] = useState<string | null>(null);

  // 상태 반영 전의 연타를 막는 동기 잠금
  const sendBusy = useRef(false);
  const reactionBusy = useRef(false);
  const bookmarkBusy = useRef(false);
  const acceptBusy = useRef(false);
  const confirmLock = useRef(false);
  const helpfulBusy = useRef(new Set<string>());

  const toggleReaction = useCallback(
    async (emoji: string) => {
      if (!post || reactionBusy.current) return;
      reactionBusy.current = true;
      const previous = post.reactions;
      setPost((p) => (p ? { ...p, reactions: toggleReactionLocal(p.reactions, emoji) } : p));
      try {
        const next = await toggleCommunityReaction(id, emoji);
        setPost((p) => (p ? { ...p, reactions: next } : p));
      } catch (e) {
        setPost((p) => (p ? { ...p, reactions: previous } : p));
        showToast(communityErrorMessage(e));
      } finally {
        reactionBusy.current = false;
      }
    },
    [id, post, setPost, showToast],
  );

  const toggleBookmark = useCallback(async () => {
    if (!post || bookmarkBusy.current) return;
    bookmarkBusy.current = true;
    const previous = post.bookmarked;
    setPost((p) => (p ? { ...p, bookmarked: !previous } : p));
    try {
      const { bookmarked } = await toggleCommunityBookmark(id);
      setPost((p) => (p ? { ...p, bookmarked } : p));
      showToast(bookmarked ? WRITE_TEXT.bookmarked : WRITE_TEXT.unbookmarked);
    } catch (e) {
      setPost((p) => (p ? { ...p, bookmarked: previous } : p));
      showToast(communityErrorMessage(e));
    } finally {
      bookmarkBusy.current = false;
    }
  }, [id, post, setPost, showToast]);

  const toggleHelpful = useCallback(
    async (comment: CommunityReply) => {
      // 내 댓글은 서버가 400 을 주므로 누르지 못하게 막는다
      if (comment.isMine || helpfulBusy.current.has(comment.id)) return;
      helpfulBusy.current.add(comment.id);
      const previous = { helpfulMine: comment.helpfulMine, helpfulCount: comment.helpfulCount };
      setComments((list) =>
        list
          ? patchComment(list, comment.id, {
              helpfulMine: !previous.helpfulMine,
              helpfulCount: previous.helpfulCount + (previous.helpfulMine ? -1 : 1),
            })
          : list,
      );
      try {
        const result = await toggleCommentHelpful(comment.id);
        setComments((list) =>
          list ? patchComment(list, comment.id, { helpfulMine: result.mine, helpfulCount: result.helpfulCount }) : list,
        );
      } catch (e) {
        setComments((list) => (list ? patchComment(list, comment.id, previous) : list));
        showToast(communityErrorMessage(e));
      } finally {
        helpfulBusy.current.delete(comment.id);
      }
    },
    [setComments, showToast],
  );

  // 댓글 전송. 닉네임이 없으면 설정 시트를 거친 뒤 이어서 보낸다. 성공하면 true
  const sendComment = useCallback(async (): Promise<boolean> => {
    const text = commentText.trim();
    if (!text || sendBusy.current) return false;
    sendBusy.current = true;
    setSending(true);
    try {
      if (!(await ensureNickname())) return false;
      await createCommunityComment(id, { content: text, parentId: replyTo?.parentId });
      setCommentText('');
      setReplyTo(null);
      await reload();
      return true;
    } catch (e) {
      showToast(communityErrorMessage(e));
      return false;
    } finally {
      sendBusy.current = false;
      setSending(false);
    }
  }, [id, commentText, replyTo, ensureNickname, reload, showToast]);

  // 답글 대상은 항상 최상위 댓글이다 (답글에 답글을 달 수 없어 답글의 "답글" 도 부모를 대상으로 삼는다)
  const startReply = useCallback((parent: CommunityComment) => {
    setReplyTo({ parentId: parent.id, nickname: parent.author.nickname });
  }, []);

  const performAccept = useCallback(
    async (commentId: string) => {
      await acceptCommunityComment(id, commentId);
      await reload(); // 채택된 댓글이 맨 위로 오도록 목록을 다시 받는다
      showToast(WRITE_TEXT.accepted);
    },
    [id, reload, showToast],
  );

  const accept = useCallback(
    async (commentId: string) => {
      if (!post || acceptBusy.current) return;
      // 이미 다른 채택이 있으면 바꿀지 먼저 묻는다
      if (post.acceptedCommentId && post.acceptedCommentId !== commentId) {
        setConfirmError(null);
        setConfirm({ kind: 'replaceAccept', commentId });
        return;
      }
      // 첫 채택은 확인 다이얼로그("예")를 거쳐야 API 를 호출한다
      const target = comments?.find((c) => c.id === commentId);
      setConfirmError(null);
      setConfirm({ kind: 'accept', commentId, nickname: target?.author.nickname ?? '' });
    },
    [post, comments],
  );

  const unaccept = useCallback(async () => {
    if (acceptBusy.current) return;
    acceptBusy.current = true;
    try {
      await clearCommunityAccept(id);
      await reload();
      showToast(WRITE_TEXT.unaccepted);
    } catch (e) {
      showToast(communityErrorMessage(e));
    } finally {
      acceptBusy.current = false;
    }
  }, [id, reload, showToast]);

  const askDeleteComment = useCallback((comment: CommunityComment | CommunityReply) => {
    const hasReplies = 'replies' in comment && comment.replies.length > 0;
    setConfirmError(null);
    setConfirm({ kind: 'deleteComment', commentId: comment.id, hasReplies });
  }, []);

  const askDeletePost = useCallback(() => {
    setConfirmError(null);
    setConfirm({ kind: 'deletePost' });
  }, []);

  const cancelConfirm = useCallback(() => {
    if (!confirmLock.current) setConfirm(null);
  }, []);

  // 확인 다이얼로그의 "확인". 요청 중에는 버튼이 잠기고, 실패하면 다이얼로그에 문구를 보여 준다
  const runConfirm = useCallback(async () => {
    if (!confirm || confirmLock.current) return;
    confirmLock.current = true;
    setConfirmBusy(true);
    setConfirmError(null);
    try {
      if (confirm.kind === 'deletePost') {
        await deleteCommunityPost(id);
        setFlash(WRITE_TEXT.postDeleted);
        setConfirm(null);
        if (router.canGoBack()) router.back();
        else router.replace('/community');
        return;
      }
      if (confirm.kind === 'deleteComment') {
        try {
          await deleteCommunityComment(confirm.commentId);
        } catch (e) {
          // 이미 지워진 댓글이면 목록만 새로 받는다
          if (!(e instanceof ApiError && e.code === 'COMMENT_NOT_FOUND')) throw e;
        }
        setReplyTo((target) => (target?.parentId === confirm.commentId ? null : target));
        setConfirm(null);
        await reload();
        showToast(WRITE_TEXT.commentDeleted);
        return;
      }
      await performAccept(confirm.commentId);
      setConfirm(null);
    } catch (e) {
      if (confirm.kind === 'accept') {
        // 첫 채택 실패는 기존처럼 토스트로 알리고 다이얼로그는 닫는다
        setConfirm(null);
        showToast(communityErrorMessage(e));
      } else {
        setConfirmError(communityErrorMessage(e));
      }
    } finally {
      confirmLock.current = false;
      setConfirmBusy(false);
    }
  }, [confirm, id, performAccept, reload, showToast]);

  return {
    commentText,
    setCommentText,
    replyTo,
    cancelReply: () => setReplyTo(null),
    startReply,
    sending,
    sendComment,
    toggleReaction,
    toggleBookmark,
    toggleHelpful,
    accept,
    unaccept,
    askDeleteComment,
    askDeletePost,
    confirm,
    confirmBusy,
    confirmError,
    cancelConfirm,
    runConfirm,
    commentsLoaded: comments !== null,
  };
}
