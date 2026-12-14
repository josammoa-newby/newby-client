// 서버가 준비되기 전까지 mock 응답을 돌려주는 홈 화면 API.
// 서버 연동 시 각 함수 내부만 실제 요청으로 교체한다.

function delay<T>(data: T, ms: number): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(data), ms));
}

export type HomeData = {
  hasUnreadNotification: boolean;
  tip: { text: string };
};

// 세션 동안 알림 읽음 상태를 유지하기 위한 mock 서버 상태 (실제 서버에서는 DB가 담당)
let hasUnreadNotification = true;

const MOCK_DELAY_MS = 400;

// TODO: 서버 연동 시 내부를 실제 요청으로 교체
export async function getHome(): Promise<HomeData> {
  return delay(
    {
      hasUnreadNotification,
      tip: { text: '다른 신입들은 어떻게 질문할까?' },
    },
    MOCK_DELAY_MS,
  );
}

const MOCK_VOTE_DELAY_MS = 300;

// TODO: 서버 연동 시 내부를 실제 요청으로 교체
export async function markNotificationsRead(): Promise<void> {
  hasUnreadNotification = false;
  return delay(undefined, MOCK_VOTE_DELAY_MS);
}
