import { request } from './client';

// GET /api/auth/me 응답 (서버 profileRepository 기준)
export type MyProfile = {
  id: string;
  username: string;
  name: string;
  // 커뮤니티에서 보이는 이름. 아직 정하지 않았으면 null
  nickname: string | null;
  email: string;
  job: string | null;
  workStyle: string | null;
  bossStyle: string | null;
  marketingAgreed: boolean;
  createdAt: string;
};

export function getMyProfile(): Promise<MyProfile> {
  return request<MyProfile>('/api/auth/me', { auth: true });
}

// PATCH /api/me. 서버가 앞뒤 공백을 지우고 1~20자·제어문자 금지를 검사한다. 빈 문자열은 null 로 저장된다
export function updateMyNickname(nickname: string): Promise<{ nickname: string | null }> {
  return request<{ nickname: string | null }>('/api/me', { method: 'PATCH', body: { nickname }, auth: true });
}
