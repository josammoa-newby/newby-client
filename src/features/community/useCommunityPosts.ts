import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';

import { apiErrorMessage } from '@/api';
import { listCommunityPosts } from '@/api/community';
import { PAGE_SIZE } from './constants';
import type { CommunityCategory, CommunityPostItem, CommunitySort } from './types';
import { mergeUnique } from './utils';

type Options = {
  category?: CommunityCategory; // 생략하면 전체
  sort?: CommunitySort;
  limit?: number;
};

type FetchMode = 'initial' | 'refresh' | 'silent';

// 글 목록. latest 는 cursor 로 이어 불러오고, popular 는 한 번에 받는다(nextCursor 항상 null).
// 카테고리·정렬이 바뀌면 목록을 비우고 다시 불러오며, 화면이 다시 포커스되면 첫 페이지를 조용히 새로 받는다.
export function useCommunityPosts({ category, sort = 'latest', limit = PAGE_SIZE }: Options = {}) {
  const [items, setItems] = useState<CommunityPostItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loadMoreFailed, setLoadMoreFailed] = useState(false);

  const nextCursor = useRef<string | null>(null);
  const moreBusy = useRef(false);
  // 가장 최근 요청만 반영한다 (카테고리를 빨리 바꿔도 이전 응답이 덮어쓰지 않게)
  const seq = useRef(0);
  const loadedKey = useRef<string | null>(null);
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
        const page = await listCommunityPosts({ category, sort, limit });
        if (!mounted.current || mine !== seq.current) return;
        setItems(mergeUnique([], page.items));
        nextCursor.current = page.nextCursor;
        setLoadMoreFailed(false);
        setError(null);
      } catch (e) {
        if (!mounted.current || mine !== seq.current) return;
        // 조용한 재조회 실패는 보이던 목록을 그대로 둔다
        if (mode !== 'silent') setError(apiErrorMessage(e));
      } finally {
        if (mounted.current && mine === seq.current) {
          setLoading(false);
          setRefreshing(false);
          setLoadingMore(false);
        }
      }
    },
    [category, sort, limit],
  );

  useFocusEffect(
    useCallback(() => {
      const key = `${category ?? 'all'}:${sort}`;
      if (loadedKey.current !== key) {
        loadedKey.current = key;
        setItems([]);
        nextCursor.current = null;
        void fetchFirst('initial');
      } else {
        void fetchFirst('silent');
      }
    }, [category, sort, fetchFirst]),
  );

  const loadMore = useCallback(async () => {
    const cursor = nextCursor.current;
    if (!cursor || moreBusy.current || loading || refreshing) return;
    moreBusy.current = true;
    const mine = seq.current;
    setLoadingMore(true);
    setLoadMoreFailed(false);
    try {
      const page = await listCommunityPosts({ category, sort, limit, cursor });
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
  }, [category, sort, limit, loading, refreshing]);

  const refresh = useCallback(() => fetchFirst('refresh'), [fetchFirst]);
  const retry = useCallback(() => fetchFirst('initial'), [fetchFirst]);

  return { items, loading, refreshing, loadingMore, error, loadMoreFailed, loadMore, refresh, retry };
}
