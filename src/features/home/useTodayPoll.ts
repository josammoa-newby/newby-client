import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';

import { apiErrorMessage } from '@/api';
import { getTodayPoll, voteToday, type Poll, type PollChoice } from '@/api/polls';

type Options = {
  // 투표 실패를 알릴 토스트 함수
  showToast: (message: string) => void;
};

// 홈 "오늘의 투표". 화면이 포커스될 때와 앱이 foreground 로 돌아올 때 다시 불러와서 자정을 넘겨도 오늘 질문으로 바뀐다.
// 투표는 낙관적 업데이트 없이 서버 응답으로 상태를 통째로 교체하고, 실패하면 상태를 그대로 두고 토스트로 알린다.
export function useTodayPoll({ showToast }: Options) {
  const [poll, setPoll] = useState<Poll | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [voting, setVoting] = useState(false);

  // 최신 응답만 반영한다 (늦게 도착한 이전 조회가 투표 결과를 덮어쓰지 않게)
  const seq = useRef(0);
  // 상태 반영 전의 연타를 막는 동기 잠금
  const voteLock = useRef(false);
  const mounted = useRef(true);
  const hasData = useRef(false);
  const pollRef = useRef<Poll | null>(null);
  pollRef.current = poll;

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const load = useCallback(async (silent: boolean) => {
    const mine = ++seq.current;
    if (!silent) {
      setLoading(true);
      setError(null);
    }
    try {
      const result = await getTodayPoll();
      if (!mounted.current || mine !== seq.current) return;
      setPoll(result);
      hasData.current = true;
      setError(null);
    } catch (e) {
      if (!mounted.current || mine !== seq.current) return;
      // 조용한 재조회 실패는 보이던 투표를 그대로 둔다
      if (!silent || !hasData.current) setError(apiErrorMessage(e));
    } finally {
      if (mounted.current && mine === seq.current) setLoading(false);
    }
  }, []);

  const firstFocus = useRef(true);
  useFocusEffect(
    useCallback(() => {
      const first = firstFocus.current;
      firstFocus.current = false;
      void load(!first);
    }, [load]),
  );

  // 백그라운드에 있다가 돌아오면(자정을 넘겼을 수 있음) 조용히 다시 불러온다.
  // 홈 탭이 포커스되어 있지 않을 때는 불러오지 않는다 (포커스될 때 어차피 다시 불러온다)
  const focused = useRef(false);
  useFocusEffect(
    useCallback(() => {
      focused.current = true;
      return () => {
        focused.current = false;
      };
    }, []),
  );
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active' && focused.current) void load(true);
    });
    return () => sub.remove();
  }, [load]);

  const vote = useCallback(
    async (choice: PollChoice): Promise<boolean> => {
      // 요청 중이거나 이미 같은 선택이면 아무 요청도 보내지 않는다
      if (voteLock.current || pollRef.current?.myChoice === choice) return false;
      voteLock.current = true;
      setVoting(true);
      try {
        const result = await voteToday(choice);
        if (!mounted.current) return false;
        // 이후 도착하는 이전 조회 응답이 이 결과를 덮어쓰지 않게 한다
        seq.current += 1;
        setPoll(result);
        hasData.current = true;
        setError(null);
        return true;
      } catch (e) {
        if (mounted.current) showToast(apiErrorMessage(e));
        return false;
      } finally {
        voteLock.current = false;
        if (mounted.current) setVoting(false);
      }
    },
    [showToast],
  );

  const retry = useCallback(() => load(false), [load]);

  return { poll, loading, error, voting, vote, retry, refetch: () => load(true) };
}
