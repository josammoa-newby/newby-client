import { JOBS } from '@/features/signup/options';
import { WEEKDAY_LABELS } from './constants';

// XP 바 비율(0~1). progress 는 비율이 아니라 현재 레벨에서 쌓은 XP 라서 구간 크기로 나눈다. 최고 레벨(next null)이면 가득
export function levelRatio(overview: {
  progress: number;
  currentLevelXp: number;
  nextLevelXp: number | null;
}): number {
  if (overview.nextLevelXp === null) return 1;
  const span = overview.nextLevelXp - overview.currentLevelXp;
  if (span <= 0) return 1;
  return Math.min(1, Math.max(0, overview.progress / span));
}

// 다음 레벨까지 남은 XP. 최고 레벨이면 null
export function remainingXp(overview: { xp: number; nextLevelXp: number | null }): number | null {
  if (overview.nextLevelXp === null) return null;
  return Math.max(0, overview.nextLevelXp - overview.xp);
}

// 'YYYY-MM-DD' 의 요일 글자 ('월'). 달력 날짜 기준이라 시간대와 무관하다
export function weekdayLabel(dateKey: string): string {
  const [year, month, day] = dateKey.split('-').map(Number);
  return WEEKDAY_LABELS[new Date(Date.UTC(year, month - 1, day)).getUTCDay()];
}

// 서버 job 값 → 회원가입 직무 라벨. 모르는 값이면 값 그대로, 없으면 null
export function jobLabel(job: string | null): string | null {
  if (!job) return null;
  return JOBS.find((item) => item.value === job)?.label ?? job;
}

// 표시 이름: 닉네임이 있으면 닉네임, 없으면 실명
export function displayName(profile: { nickname: string | null; name: string }): string {
  return profile.nickname?.trim() || profile.name;
}
