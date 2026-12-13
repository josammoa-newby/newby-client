import { useCallback, useEffect, useRef, useState } from 'react';

import { getMyProfile, type MyProfile } from '@/api';
import { mypageErrorMessage } from './errors';

// 프로필 수정·직무 변경처럼 현재 프로필 값만 필요한 화면용. 한 번 불러오고 실패하면 재시도할 수 있다
export function useProfileLoad() {
  const [profile, setProfile] = useState<MyProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await getMyProfile();
      if (mounted.current) setProfile(result);
    } catch (e) {
      if (mounted.current) setError(mypageErrorMessage(e));
    } finally {
      if (mounted.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return { profile, loading, error, retry: load };
}
