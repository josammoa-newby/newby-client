import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';

import { getMyProfile, type MyProfile } from '@/api';
import { getCommunitySummary, type CommunitySummary } from '@/api/community';
import { getProfileOverview, type ProfileOverview } from '@/api/profile';
import { setCachedNickname } from '@/features/community/useNicknameGate';
import { mypageErrorMessage } from './errors';

type Mode = 'initial' | 'refresh' | 'silent';

// 마이페이지 화면들이 함께 쓰는 데이터: 프로필(/auth/me) + 개요(/profile/overview) + 커뮤니티 요약.
// 프로필·개요가 필수이고, 커뮤니티 요약이 실패하면 숫자만 비운다(summary null).
// 화면이 다시 포커스되면 조용히 새로 받고, 받은 닉네임으로 커뮤니티 닉네임 캐시도 맞춘다.
export function useMypageData() {
  const [profile, setProfile] = useState<MyProfile | null>(null);
  const [overview, setOverview] = useState<ProfileOverview | null>(null);
  const [summary, setSummary] = useState<CommunitySummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const seq = useRef(0);
  const firstFocus = useRef(true);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const load = useCallback(async (mode: Mode) => {
    const mine = ++seq.current;
    if (mode === 'initial') {
      setLoading(true);
      setError(null);
    }
    if (mode === 'refresh') setRefreshing(true);
    try {
      const [nextProfile, nextOverview, nextSummary] = await Promise.all([
        getMyProfile(),
        getProfileOverview(),
        getCommunitySummary().catch(() => null),
      ]);
      if (!mounted.current || mine !== seq.current) return;
      setProfile(nextProfile);
      setOverview(nextOverview);
      setSummary(nextSummary);
      setCachedNickname(nextProfile.nickname?.trim() || null);
      setError(null);
    } catch (e) {
      if (!mounted.current || mine !== seq.current) return;
      // 조용한 재조회 실패는 보이던 값을 그대로 둔다
      if (mode !== 'silent') setError(mypageErrorMessage(e));
    } finally {
      if (mounted.current && mine === seq.current) {
        setLoading(false);
        setRefreshing(false);
      }
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      const first = firstFocus.current;
      firstFocus.current = false;
      void load(first ? 'initial' : 'silent');
    }, [load]),
  );

  const refresh = useCallback(() => load('refresh'), [load]);
  const retry = useCallback(() => load('initial'), [load]);

  return { profile, overview, summary, loading, refreshing, error, refresh, retry };
}
