import { useCallback, useEffect, useRef, useState } from 'react';

import { apiErrorMessage, deleteSupervisor } from '@/api';
import type { SupervisorListItem } from '@/api';
import { ApiError } from '@/api/errors';
import { clearSelectedSupervisorId } from '@/features/ai/selectedSupervisor';

const MESSAGES = {
  deleted: '삭제했어요',
  alreadyDeleted: '이미 삭제된 상사예요',
};

type Options = {
  // 삭제 결과를 반영하려고 목록을 다시 불러온다 (기본 배지가 서버의 승격 결과대로 갱신된다)
  reload: () => void | Promise<void>;
  showToast: (message: string) => void;
};

// 상사 삭제 확인 → 요청 → 결과 처리. 요청 중에는 중복 실행을 막는다
export function useSupervisorDelete({ reload, showToast }: Options) {
  const [target, setTarget] = useState<SupervisorListItem | null>(null);
  const [deleting, setDeleting] = useState(false);
  const busy = useRef(false);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const ask = useCallback((item: SupervisorListItem) => {
    if (!busy.current) setTarget(item);
  }, []);

  const cancel = useCallback(() => {
    if (!busy.current) setTarget(null);
  }, []);

  const confirm = useCallback(async () => {
    if (!target || busy.current) return;
    busy.current = true;
    setDeleting(true);
    let message = MESSAGES.deleted;
    let refresh = true;
    try {
      await deleteSupervisor(target.id);
    } catch (e) {
      if (e instanceof ApiError && (e.status === 404 || e.code === 'SUPERVISOR_NOT_FOUND')) {
        // 이미 없는 상사: 지워진 것으로 보고 목록만 다시 확인한다
        message = MESSAGES.alreadyDeleted;
      } else {
        // 그 외 실패: 목록은 그대로 둔다
        message = apiErrorMessage(e);
        refresh = false;
      }
    }
    // 삭제됐거나 이미 없는 상사는 AI 탭의 저장된 선택에서도 지운다 (남아 있어도 목록에 없으면 기본 상사로 대체된다)
    if (refresh) await clearSelectedSupervisorId(target.id);
    busy.current = false;
    if (!mounted.current) return;
    setDeleting(false);
    setTarget(null);
    showToast(message);
    if (refresh) void reload();
  }, [target, reload, showToast]);

  return { target, deleting, ask, cancel, confirm };
}
