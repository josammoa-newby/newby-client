import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';

import type { CursorPage } from '@/api/community';
import { mergeUnique } from '@/features/community/utils';
import { mypageErrorMessage } from './errors';

type FetchMode = 'initial' | 'refresh' | 'silent';

// cursor 로 이어 받는 목록 (내 글·저장한 글·내 댓글 공용. 커뮤니티 useCommunityPosts 와 같은 방식).
// fetchPage 는 렌더마다 바뀌지 않는 함수여야 한다 (모듈 상수). 화면이 다시 포커스되면 첫 페이지를 조용히 새로 받는다.
export function useCursorList<T extends { id: string }>(fetchPage: (cursor: string | null) => Promise<CursorPage<T>>) {
  const [items, setItems] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loadMoreFailed, setLoadMoreFailed] = useState(false);

  const nextCursor = useRef<string | null>(null);
  const moreBusy = useRef(false);
  const seq = useRef(0);
  const firstFocus = useRef(true);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const fetchFirst = useCallback(
    async (mode: FetchMode) => {
      const mine = ++seq.current;
      moreBusy.current = false;
      if (mode === 'initial') {
        setLoading(true);
        setError(null);
      }
      if (mode === 'refresh') setRefreshing(true);
      try {
        const page = await fetchPage(null);
        if (!mounted.current || mine !== seq.current) return;
        setItems(mergeUnique<T>([], page.items));
        nextCursor.current = page.nextCursor;
        setLoadMoreFailed(false);
        setError(null);
      } catch (e) {
        if (!mounted.current || mine !== seq.current) return;
        // 조용한 재조회 실패는 보이던 목록을 그대로 둔다
        if (mode !== 'silent') setError(mypageErrorMessage(e));
      } finally {
        if (mounted.current && mine === seq.current) {
          setLoading(false);
          setRefreshing(false);
          setLoadingMore(false);
        }
      }
    },
    [fetchPage],
  );

  useFocusEffect(
    useCallback(() => {
      const first = firstFocus.current;
      firstFocus.current = false;
      void fetchFirst(first ? 'initial' : 'silent');
    }, [fetchFirst]),
  );

  const loadMore = useCallback(async () => {
    const cursor = nextCursor.current;
    if (!cursor || moreBusy.current || loading || refreshing) return;
    moreBusy.current = true;
    const mine = seq.current;
    setLoadingMore(true);
    setLoadMoreFailed(false);
    try {
      const page = await fetchPage(cursor);
      if (!mounted.current || mine !== seq.current) return;
      setItems((prev) => mergeUnique(prev, page.items));
      nextCursor.current = page.nextCursor;
    } catch {
      if (mounted.current && mine === seq.current) setLoadMoreFailed(true);
    } finally {
      if (mine === seq.current) {
        moreBusy.current = false;
        if (mounted.current) setLoadingMore(false);
      }
    }
  }, [fetchPage, loading, refreshing]);

  const refresh = useCallback(() => fetchFirst('refresh'), [fetchFirst]);
  const retry = useCallback(() => fetchFirst('initial'), [fetchFirst]);

  return { items, loading, refreshing, loadingMore, error, loadMoreFailed, loadMore, refresh, retry };
}
