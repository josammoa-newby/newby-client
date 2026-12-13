import { useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';

import { listDiaryCalendar } from '@/api';
import { monthRange, todayKst } from '../calendarAdapter';

// 오늘(KST) 이미 쓴 일기가 있는지. true/false 는 서버 확인이 끝난 뒤에만 나오고, 조회 중·실패는 null (= 모름)
// 캘린더 화면과 같은 월 범위·같은 API 로 판단하고, 화면이 다시 포커스될 때마다 새로 확인한다
export function useTodayHasDiary(enabled: boolean) {
  const [hasDiary, setHasDiary] = useState<boolean | null>(null);
  // 늦게 도착한 이전 응답이 최신 값을 덮어쓰지 않게 요청 번호를 둔다
  const requestId = useRef(0);

  useFocusEffect(
    useCallback(() => {
      if (!enabled) return;
      const id = ++requestId.current;
      const today = todayKst();
      const [year, month] = today.split('-').map(Number);
      const { from, to } = monthRange(year, month);
      setHasDiary(null); // 확인이 끝나기 전에는 "없음"으로 취급하지 않는다
      listDiaryCalendar(from, to)
        .then((days) => {
          if (id === requestId.current) setHasDiary(days.some((d) => d.date === today && d.count > 0));
        })
        .catch(() => {
          if (id === requestId.current) setHasDiary(null);
        });
      return () => {
        requestId.current++;
      };
    }, [enabled]),
  );

  const markHasDiary = useCallback(() => setHasDiary(true), []);
  return { hasDiary, markHasDiary };
}
