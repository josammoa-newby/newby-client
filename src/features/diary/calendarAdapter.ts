import { getMyProfile, listDiaryCalendar } from '@/api';
import type { DiaryCalendarDay, MyProfile } from '@/api';
import type { DiaryCalendarResponse, DiaryEntry } from './types';

// 서버 캘린더 요약(GET /api/diaries/calendar) -> 일기 달력 화면 모양 변환. 서버 필드와 화면 필드의 변환은 이 파일에서만 한다.
// 서버는 일기가 있는 날짜만 { date: 'YYYY-MM-DD', count } 로 준다. 본문은 오지 않는다.
const KST_OFFSET_MS = 9 * 60 * 60 * 1000;

// 한국 시간 기준 오늘 'YYYY-MM-DD'
export function todayKst(now: Date = new Date()): string {
  return new Date(now.getTime() + KST_OFFSET_MS).toISOString().slice(0, 10);
}

const pad = (n: number) => String(n).padStart(2, '0');

// 해당 월의 첫날~마지막날 'YYYY-MM-DD'
export function monthRange(year: number, month: number): { from: string; to: string } {
  const lastDay = new Date(Date.UTC(year, month, 0)).getUTCDate();
  return { from: `${year}-${pad(month)}-01`, to: `${year}-${pad(month)}-${pad(lastDay)}` };
}

// 화면의 entries 는 "기록이 있는 날" 하나당 하나다. 서버가 이미 날짜별로 묶어 주므로 날짜순으로만 정렬한다.
export function toEntries(days: DiaryCalendarDay[]): DiaryEntry[] {
  return days
    .filter((day) => day.count > 0)
    .map((day) => ({ date: day.date, count: day.count }))
    .sort((a, b) => a.date.localeCompare(b.date));
}

export function toDiaryCalendar(input: {
  profile: Pick<MyProfile, 'id' | 'name' | 'avatar'>;
  days: DiaryCalendarDay[];
  year: number;
  month: number;
  today: string;
}): DiaryCalendarResponse {
  const entries = toEntries(input.days);
  return {
    // 서버 프로필에는 별도 닉네임이 없어 이름(name)을 쓴다.
    user: { id: input.profile.id, nickname: input.profile.name, avatar: input.profile.avatar ?? null },
    year: input.year,
    month: input.month,
    today: input.today,
    recordCount: entries.length,
    entries,
  };
}

// params 를 생략하면 KST 기준 이번 달
export async function fetchDiaryCalendar(params?: { year: number; month: number }): Promise<DiaryCalendarResponse> {
  const today = todayKst();
  const year = params?.year ?? Number(today.slice(0, 4));
  const month = params?.month ?? Number(today.slice(5, 7));
  const { from, to } = monthRange(year, month);

  const [profile, days] = await Promise.all([getMyProfile(), listDiaryCalendar(from, to)]);
  return toDiaryCalendar({ profile, days, year, month, today });
}
