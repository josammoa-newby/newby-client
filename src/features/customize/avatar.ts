// 서버 avatar 문자열("표정-부리-악세서리" 위치 번호) ↔ 부위 번호 변환과 표시 규칙. 화면 코드는 쓰지 않는 순수 함수만 둔다.
// 번호는 items.ts 목록에서의 위치(0부터)이고 에셋 파일 이름 번호가 아니다.
export type AvatarParts = { face: number; beak: number; acc: number };

export const AVATAR_MAX: AvatarParts = { face: 6, beak: 6, acc: 9 };
export const EMPTY_AVATAR: AvatarParts = { face: 0, beak: 0, acc: 0 };

const AVATAR_PATTERN = /^(\d)-(\d)-(\d)$/;

// 형식이 틀리거나 범위를 벗어나면 null (= 아직 안 고름과 같게 본다)
export function parseAvatar(value: unknown): AvatarParts | null {
  if (typeof value !== 'string') return null;
  const m = AVATAR_PATTERN.exec(value);
  if (!m) return null;
  const parts = { face: Number(m[1]), beak: Number(m[2]), acc: Number(m[3]) };
  if (parts.face > AVATAR_MAX.face || parts.beak > AVATAR_MAX.beak || parts.acc > AVATAR_MAX.acc) return null;
  return parts;
}

export function formatAvatar(parts: AvatarParts): string {
  return `${parts.face}-${parts.beak}-${parts.acc}`;
}

// 한 번에 하나만 고른다: 고른 부위만 번호를 두고 나머지는 0으로 되돌린다
export function selectAvatarPart(part: keyof AvatarParts, index: number): AvatarParts {
  return { ...EMPTY_AVATAR, [part]: index };
}

export type AvatarPick = { tab: 'accessory' | 'face' | 'beak'; index: number };

// 표시 규칙: 악세서리 ≠ 0 → 악세서리, 아니면 표정 ≠ 0 → 표정, 아니면 부리 ≠ 0 → 부리, 셋 다 0 이면 null(기본 이미지)
export function pickAvatarItem(parts: AvatarParts | null): AvatarPick | null {
  if (!parts) return null;
  if (parts.acc !== 0) return { tab: 'accessory', index: parts.acc };
  if (parts.face !== 0) return { tab: 'face', index: parts.face };
  if (parts.beak !== 0) return { tab: 'beak', index: parts.beak };
  return null;
}
