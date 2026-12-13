import { request } from './client';

// 오늘의 투표 (홈). 서버가 한국시간(KST) 자정에 새 질문으로 바꾼다
export type PollChoice = 'a' | 'b';

export type PollOption = {
  key: PollChoice;
  text: string;
};

export type PollResult = {
  count: number;
  // 서버가 계산한 값(a + b = 100). 클라이언트에서 다시 계산하지 않는다
  percent: number;
};

// GET /api/polls/today, PUT /api/polls/today/vote 공통 응답
export type Poll = {
  id: string;
  date: string; // 'YYYY-MM-DD' (KST)
  question: string;
  options: PollOption[];
  myChoice: PollChoice | null;
  totalVotes: number;
  // 투표 전에는 null (결과 노출 금지)
  results: Record<PollChoice, PollResult> | null;
};

// 사용자당 분당 60회 (초과 시 429 RATE_LIMITED)
export function getTodayPoll(): Promise<Poll> {
  return request<Poll>('/api/polls/today', { auth: true });
}

// 투표하거나 바꾼다 (취소는 없다). 사용자당 분당 30회. 항상 요청 시점의 KST 오늘 질문에 적용된다
export function voteToday(choice: PollChoice): Promise<Poll> {
  return request<Poll>('/api/polls/today/vote', { method: 'PUT', body: { choice }, auth: true });
}
