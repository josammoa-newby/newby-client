import { useCallback, useRef, useState } from 'react';

import { getMyProfile } from '@/api';
import { updateMyNickname } from '@/api/me';
import { COMMUNITY_LIMITS } from './constants';
import { communityErrorMessage } from './errors';
import { NicknameSheet } from './NicknameSheet';

// 닉네임이 있다고 확인된 값. 앱 실행 중 화면이 바뀌어도 다시 조회하지 않는다 (없으면 캐시하지 않는다)
let cachedNickname: string | null = null;

// 닉네임을 다른 곳(프로필 수정 등)에서 바꾸거나 로그아웃·탈퇴할 때 캐시를 맞춘다. null 이면 다음에 다시 조회한다
export function setCachedNickname(value: string | null): void {
  cachedNickname = value;
}

// 제어문자(줄바꿈·탭 등)는 서버가 거절하므로 입력에서 미리 뺀다
const CONTROL_CHARS = /[\u0000-\u001f\u007f]/g;

// 글 등록·댓글 전송 전에 await ensureNickname() 을 호출한다.
// 닉네임이 있으면 바로 true, 없으면 설정 시트를 띄워 저장되면 true, 닫으면 false. 프로필 조회가 실패하면 throw.
// 홈 인사말·달력 배너가 쓰는 name 은 바꾸지 않는다.
export function useNicknameGate() {
  const [visible, setVisible] = useState(false);
  const [value, setValue] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const resolver = useRef<((ok: boolean) => void) | null>(null);
  const busy = useRef(false);

  const ensureNickname = useCallback(async (): Promise<boolean> => {
    if (cachedNickname) return true;
    const profile = await getMyProfile();
    if (profile.nickname) {
      cachedNickname = profile.nickname;
      return true;
    }
    setValue('');
    setError(null);
    setVisible(true);
    return new Promise<boolean>((resolve) => {
      resolver.current = resolve;
    });
  }, []);

  const finish = useCallback((ok: boolean) => {
    setVisible(false);
    resolver.current?.(ok);
    resolver.current = null;
  }, []);

  const submit = useCallback(async () => {
    const nickname = value.trim();
    if (nickname.length < 1 || nickname.length > COMMUNITY_LIMITS.nickname || busy.current) return;
    busy.current = true;
    setSaving(true);
    setError(null);
    try {
      const saved = await updateMyNickname(nickname);
      cachedNickname = saved.nickname ?? nickname;
      finish(true);
    } catch (e) {
      setError(communityErrorMessage(e));
    } finally {
      busy.current = false;
      setSaving(false);
    }
  }, [value, finish]);

  const nicknameSheet = (
    <NicknameSheet
      visible={visible}
      value={value}
      onChange={(text) => setValue(text.replace(CONTROL_CHARS, ''))}
      saving={saving}
      error={error}
      onSubmit={() => void submit()}
      onCancel={() => finish(false)}
    />
  );

  return { ensureNickname, nicknameSheet };
}
