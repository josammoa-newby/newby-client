import type { ReactionPreview } from './types';

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const KST_OFFSET_MS = 9 * HOUR;

// 방금 전 / N분 전 / N시간 전 / N일 전(7일 미만) / 그 이상은 날짜('12월 5일', 다른 해는 '2025.12.5')
export function formatRelativeTime(iso: string, now: Date = new Date()): string {
  const time = new Date(iso).getTime();
  if (Number.isNaN(time)) return '';
  const diff = now.getTime() - time;
  if (diff < MINUTE) return '방금 전'; // 서버와 기기 시계가 어긋나 미래로 보이는 경우도 포함
  if (diff < HOUR) return `${Math.floor(diff / MINUTE)}분 전`;
  if (diff < DAY) return `${Math.floor(diff / HOUR)}시간 전`;
  if (diff < 7 * DAY) return `${Math.floor(diff / DAY)}일 전`;

  const kst = new Date(time + KST_OFFSET_MS);
  const nowKst = new Date(now.getTime() + KST_OFFSET_MS);
  const [year, month, day] = [kst.getUTCFullYear(), kst.getUTCMonth() + 1, kst.getUTCDate()];
  return year === nowKst.getUTCFullYear() ? `${month}월 ${day}일` : `${year}.${month}.${day}`;
}

// reactorCount 0 이면 null(숨김), 1 이면 '○○님', 2 이상이면 '○○님 외 N명'
export function formatReactionSummary(preview: ReactionPreview): string | null {
  const { reactorCount, lastReactor } = preview;
  if (reactorCount <= 0) return null;
  // 마지막 반응자를 모르면 이름 없이 인원수만 보여 준다
  if (!lastReactor) return `${reactorCount}명`;
  return reactorCount === 1 ? `${lastReactor}님` : `${lastReactor}님 외 ${reactorCount - 1}명`;
}

// 아바타 이니셜. 이름이 비어 있으면 '?'
export function initialOf(nickname: string): string {
  const first = Array.from(nickname.trim())[0];
  return first ?? '?';
}

// 이미 있는 id 는 다시 넣지 않고 순서를 유지한다 (페이지 경계에서 같은 글이 두 번 오는 경우 방지)
export function mergeUnique<T extends { id: string }>(prev: T[], next: T[]): T[] {
  const seen = new Set(prev.map((item) => item.id));
  const merged = [...prev];
  for (const item of next) {
    if (seen.has(item.id)) continue;
    seen.add(item.id);
    merged.push(item);
  }
  return merged;
}
