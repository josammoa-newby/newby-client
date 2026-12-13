// 화면을 닫고 이전 화면에서 보여 줄 한 번짜리 안내 (등록했어요 등). 라우트 params 로 넘기면 스택에 따라 안 보이는 경우가 있어 모듈 변수로 둔다
let pending: string | null = null;

export function setFlash(message: string): void {
  pending = message;
}

// 꺼내면 비워진다
export function takeFlash(): string | null {
  const message = pending;
  pending = null;
  return message;
}
