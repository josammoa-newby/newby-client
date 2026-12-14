import { request } from './client';

// GET /api/auth/me 응답 (서버 profileRepository 기준)
export type MyProfile = {
  id: string;
  username: string;
  name: string;
  // 커뮤니티에서 보이는 이름. 아직 정하지 않았으면 null
  nickname: string | null;
  // 프로필에 보이는 한 줄 소개. 없으면 null
  statusMessage: string | null;
  // 꾸미기에서 고른 오리 "표정-부리-악세서리" 위치 번호(예: "0-0-3"). 아직 안 골랐으면 null
  avatar: string | null;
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

// PATCH /api/me. 바뀐 필드만 보낸다. nickname 은 1~20자, statusMessage 는 1~30자(제어문자 금지)이고
// 빈 문자열이나 null 을 보내면 값을 지운다. job 은 회원가입의 직무 값(JOBS)을 쓴다
export type UpdateMyProfileInput = {
  nickname?: string | null;
  statusMessage?: string | null;
  job?: string | null;
  avatar?: string;
};

export type UpdatedProfile = {
  id: string;
  username: string;
  name: string;
  nickname: string | null;
  statusMessage: string | null;
  avatar?: string | null;
};

export function updateMyProfile(input: UpdateMyProfileInput): Promise<UpdatedProfile> {
  return request<UpdatedProfile>('/api/me', { method: 'PATCH', body: input, auth: true });
}

// DELETE /api/me. 성공하면 서버가 계정과 모든 데이터를 영구 삭제한다.
// 비밀번호가 틀리면 401 INVALID_CREDENTIALS, 분당 5회 제한(429 RATE_LIMITED)
export function deleteMyAccount(password: string): Promise<{ deleted: boolean }> {
  return request<{ deleted: boolean }>('/api/me', { method: 'DELETE', body: { password }, auth: true });
}
