import { apiErrorMessage } from '@/api';
import { ApiError } from '@/api/errors';
import { MYPAGE_TEXT } from './constants';

// 429 는 속도 제한 안내, 그 외는 기존 apiErrorMessage (503 등은 "잠시 후 다시 시도해주세요")
export function mypageErrorMessage(error: unknown): string {
  if (error instanceof ApiError && (error.code === 'RATE_LIMITED' || error.status === 429)) {
    return MYPAGE_TEXT.rateLimited;
  }
  return apiErrorMessage(error);
}

// 회원 탈퇴: 비밀번호가 틀리면 401 INVALID_CREDENTIALS
export function withdrawErrorMessage(error: unknown): string {
  if (error instanceof ApiError && error.code === 'INVALID_CREDENTIALS') return MYPAGE_TEXT.wrongPassword;
  return mypageErrorMessage(error);
}
