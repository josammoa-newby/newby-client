import { request } from './client';

// 이번 주(월~일, KST) 하루치 기록 여부. 오늘 이후는 항상 hasDiary false
export type WeekRecord = {
  date: string; // 'YYYY-MM-DD'
  hasDiary: boolean;
};

// GET /api/profile/overview. title(직급 이름)은 서버 값을 그대로 쓴다
export type ProfileOverview = {
  level: number;
  title: string;
  xp: number;
  currentLevelXp: number;
  // 최고 레벨이면 null
  nextLevelXp: number | null;
  // 비율이 아니라 현재 레벨에서 쌓은 XP (xp - currentLevelXp)
  progress: number;
  streak: number;
  completedMissionCount: number;
  acceptedAnswerCount: number;
  weekRecords: WeekRecord[];
};

export function getProfileOverview(): Promise<ProfileOverview> {
  return request<ProfileOverview>('/api/profile/overview', { auth: true });
}
