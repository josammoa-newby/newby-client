import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';

import { apiErrorMessage } from '@/api';
import { ApiError } from '@/api/errors';
import { getCommunityPost, listCommunityComments } from '@/api/community';
import type { CommunityComment, CommunityPost } from './types';

// 글 상세 + 댓글. 글과 댓글은 따로 불러서, 댓글이 실패해도 글은 보여 준다.
// 화면이 다시 포커스되면 조용히 새로 받는다.
export function useCommunityPostDetail(id: string) {
  const [post, setPost] = useState<CommunityPost | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(false);

  const [comments, setComments] = useState<CommunityComment[] | null>(null);
  const [commentsError, setCommentsError] = useState<string | null>(null);

  const mounted = useRef(true);
  const seq = useRef(0);
  const loadedPost = useRef(false);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const load = useCallback(
    async (silent: boolean) => {
      const mine = ++seq.current;
      if (!silent) {
        setLoading(true);
        setError(null);
        setNotFound(false);
        setCommentsError(null);
      }
      const isCurrent = () => mounted.current && mine === seq.current;

      const postTask = getCommunityPost(id)
        .then((result) => {
          if (!isCurrent()) return;
          setPost(result);
          loadedPost.current = true;
          setError(null);
          setNotFound(false);
        })
        .catch((e: unknown) => {
          if (!isCurrent()) return;
          if (e instanceof ApiError && e.code === 'POST_NOT_FOUND') {
            setNotFound(true);
            setPost(null);
          } else if (!silent || !loadedPost.current) {
            setError(apiErrorMessage(e));
          }
        })
        .finally(() => {
          if (isCurrent()) setLoading(false);
        });

      const commentsTask = listCommunityComments(id)
        .then((result) => {
          if (!isCurrent()) return;
          setComments(result);
          setCommentsError(null);
        })
        .catch((e: unknown) => {
          if (!isCurrent()) return;
          if (!silent || comments === null) setCommentsError(apiErrorMessage(e));
        });

      await Promise.all([postTask, commentsTask]);
    },
    // comments 는 조용한 재조회 실패 판단에만 쓰므로 의존성에서 뺀다
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [id],
  );

  const firstFocus = useRef(true);
  useFocusEffect(
    useCallback(() => {
      const first = firstFocus.current;
      firstFocus.current = false;
      void load(!first);
    }, [load]),
  );

  const retry = useCallback(() => load(false), [load]);
  // 쓰기 동작 후 글(댓글 수·채택)과 댓글을 조용히 다시 받는다
  const reload = useCallback(() => load(true), [load]);

  return { post, setPost, loading, error, notFound, comments, setComments, commentsError, retry, reload };
}
