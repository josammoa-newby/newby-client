import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import {
  BackHandler,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { updateMyProfile, type UpdateMyProfileInput } from '@/api/me';
import { Button } from '@/components';
import { ConfirmDialog } from '@/features/community/ConfirmDialog';
import { setFlash } from '@/features/community/flash';
import { setCachedNickname } from '@/features/community/useNicknameGate';
import { DiaryError, DiaryLoading } from '@/features/diary/DiaryStatus';
import { colors, opacity, radius, spacing, typography } from '@/theme';
import { MYPAGE_LIMITS, MYPAGE_TEXT, mypageLayout } from './constants';
import { mypageErrorMessage } from './errors';
import { MypageScaffold, closeMypageScreen } from './MypageScaffold';
import { ProfileAvatar } from './ProfileAvatar';
import { useProfileLoad } from './useProfileLoad';

// 제어문자(줄바꿈·탭 등)는 서버가 거절하므로 입력에서 미리 뺀다
const CONTROL_CHARS = /[\u0000-\u001f\u007f]/g;

// Figma 프로필수정(41:3205). 닉네임(비우면 해제 → 커뮤니티에 실명 표시)과 상태 메시지
export function ProfileEditScreen() {
  const load = useProfileLoad();
  const [nickname, setNickname] = useState('');
  const [status, setStatus] = useState('');
  const [initialized, setInitialized] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [leaveOpen, setLeaveOpen] = useState(false);
  const lock = useRef(false);
  const leaving = useRef(false);

  const profile = load.profile;
  // 프로필을 처음 받았을 때 입력창을 채운다
  useEffect(() => {
    if (profile && !initialized) {
      setNickname(profile.nickname ?? '');
      setStatus(profile.statusMessage ?? '');
      setInitialized(true);
    }
  }, [profile, initialized]);

  const nextNickname = nickname.trim();
  const nextStatus = status.trim();
  const baseNickname = profile?.nickname?.trim() ?? '';
  const baseStatus = profile?.statusMessage?.trim() ?? '';
  const nicknameChanged = nextNickname !== baseNickname;
  const statusChanged = nextStatus !== baseStatus;
  const dirty = initialized && (nicknameChanged || statusChanged);
  const valid = nextNickname.length <= MYPAGE_LIMITS.nickname && nextStatus.length <= MYPAGE_LIMITS.statusMessage;
  const canSave = dirty && valid && !saving;

  const handleBack = () => {
    if (dirty && !saving && !leaving.current) setLeaveOpen(true);
    else closeMypageScreen();
  };

  // 안드로이드 뒤로 가기 버튼도 같은 확인을 거친다
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (dirty && !saving && !leaving.current) {
        setLeaveOpen(true);
        return true;
      }
      return false;
    });
    return () => sub.remove();
  }, [dirty, saving]);

  const save = async () => {
    if (!canSave || lock.current) return;
    lock.current = true;
    setSaving(true);
    setError(null);
    try {
      // 바뀐 필드만 보낸다. 비우면 빈 문자열로 보내 해제한다
      const patch: UpdateMyProfileInput = {};
      if (nicknameChanged) patch.nickname = nextNickname;
      if (statusChanged) patch.statusMessage = nextStatus;
      const result = await updateMyProfile(patch);
      setCachedNickname(result.nickname?.trim() || null);
      setFlash(MYPAGE_TEXT.saved);
      leaving.current = true;
      closeMypageScreen();
    } catch (e) {
      setError(mypageErrorMessage(e));
    } finally {
      lock.current = false;
      setSaving(false);
    }
  };

  let body: React.ReactElement;
  if (load.loading && !profile) {
    body = <DiaryLoading />;
  } else if (!profile) {
    body = <DiaryError message={load.error ?? ''} onRetry={load.retry} />;
  } else {
    body = (
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.avatar}>
            <ProfileAvatar size={mypageLayout.avatarLarge} avatar={profile.avatar} />
          </View>
          <View style={styles.section}>
            <Text style={styles.label}>{MYPAGE_TEXT.nickname}</Text>
            <TextInput
              editable={!saving}
              value={nickname}
              onChangeText={(text) => setNickname(text.replace(CONTROL_CHARS, ''))}
              maxLength={MYPAGE_LIMITS.nickname}
              placeholder={MYPAGE_TEXT.nicknamePlaceholder}
              placeholderTextColor={colors.placeholder}
              style={styles.input}
            />
            <Text style={styles.counter}>{`${nickname.length}/${MYPAGE_LIMITS.nickname}`}</Text>
            <Text style={styles.hint}>{MYPAGE_TEXT.nicknameHint}</Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.label}>{MYPAGE_TEXT.statusMessage}</Text>
            <TextInput
              editable={!saving}
              value={status}
              onChangeText={(text) => setStatus(text.replace(CONTROL_CHARS, ''))}
              maxLength={MYPAGE_LIMITS.statusMessage}
              placeholder={MYPAGE_TEXT.statusPlaceholder2}
              placeholderTextColor={colors.placeholder}
              style={styles.input}
            />
            <Text style={styles.counter}>{`${status.length}/${MYPAGE_LIMITS.statusMessage}`}</Text>
          </View>
        </ScrollView>
        <View style={styles.footer}>
          {error && <Text style={styles.error}>{error}</Text>}
          <Button
            title={MYPAGE_TEXT.save}
            loading={saving}
            onPress={canSave ? () => void save() : undefined}
            style={canSave || saving ? undefined : styles.disabled}
          />
        </View>
      </KeyboardAvoidingView>
    );
  }

  return (
    <MypageScaffold icon="close" gray onBack={handleBack}>
      {body}
      <ConfirmDialog
        visible={leaveOpen}
        title={MYPAGE_TEXT.leaveTitle}
        message={MYPAGE_TEXT.leaveMessage}
        confirmLabel={MYPAGE_TEXT.leave}
        cancelLabel={MYPAGE_TEXT.stay}
        onCancel={() => setLeaveOpen(false)}
        onConfirm={() => {
          setLeaveOpen(false);
          leaving.current = true;
          closeMypageScreen();
        }}
      />
    </MypageScaffold>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  content: {
    gap: spacing.xl,
    paddingHorizontal: spacing.screenPadding,
    paddingBottom: spacing.xl,
  },
  avatar: {
    alignItems: 'center',
  },
  section: {
    gap: spacing.sm,
  },
  label: {
    ...typography.label,
    color: colors.textLabel,
  },
  input: {
    ...typography.body,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radius.input,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.white,
    color: colors.textPrimary,
  },
  counter: {
    ...typography.caption,
    alignSelf: 'flex-end',
    color: colors.textMuted,
  },
  hint: {
    ...typography.caption,
    color: colors.textMuted,
  },
  footer: {
    gap: spacing.sm,
    paddingHorizontal: spacing.screenPadding,
    paddingVertical: spacing.md,
  },
  error: {
    ...typography.caption,
    textAlign: 'center',
    color: colors.primaryDark,
  },
  disabled: {
    opacity: opacity.disabled,
  },
});
