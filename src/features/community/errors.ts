import { apiErrorMessage } from '@/api';
import { ApiError } from '@/api/errors';
import { COMMUNITY_TEXT, WRITE_TEXT } from './constants';

// 커뮤니티 쓰기 동작의 에러 문구.
// 400 VALIDATION_ERROR 는 서버 문구, 429 는 속도 제한 안내, 삭제된 글·댓글은 전용 문구, 그 외는 기존 apiErrorMessage
export function communityErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.code === 'RATE_LIMITED' || error.status === 429) return WRITE_TEXT.rateLimited;
    if (error.code === 'POST_NOT_FOUND') return COMMUNITY_TEXT.postNotFound;
    if (error.code === 'COMMENT_NOT_FOUND') return WRITE_TEXT.commentNotFound;
  }
  return apiErrorMessage(error);
}
