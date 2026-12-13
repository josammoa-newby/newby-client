import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { getMyProfile } from '@/api';
import { clearTokens } from '@/api/tokenStorage';
import { deleteMyAccount } from '@/api/me';
import { Button } from '@/components';
import { ConfirmDialog } from '@/features/community/ConfirmDialog';
import { setFlash } from '@/features/community/flash';
import { setCachedNickname } from '@/features/community/useNicknameGate';
import { clearDraft } from '@/features/diary/write/draft';
import { colors, opacity, radius, spacing, typography } from '@/theme';
import { MYPAGE_TEXT } from './constants';
import { withdrawErrorMessage } from './errors';
import { MypageScaffold } from './MypageScaffold';

// 회원 탈퇴: 경고 → 비밀번호 입력 → "탈퇴하기" → 최종 확인. 성공하면 로컬 저장값을 지우고 로그인 화면으로 간다
export function WithdrawScreen() {
  const [password, setPassword] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // 상태 반영 전의 연타를 막는 동기 잠금
  const lock = useRef(false);

  const canSubmit = password.length > 0 && !busy;

  const submit = async () => {
    if (lock.current || password.length === 0) return;
    lock.current = true;
    setBusy(true);
    setError(null);
    try {
      // 탈퇴 전에 사용자 id 를 확보해 둔다 (일기 임시저장 키가 사용자별). 실패해도 탈퇴는 진행한다
      const userId = await getMyProfile()
        .then((profile) => profile.id)
        .catch(() => null);

      await deleteMyAccount(password);

      // 서버 계정은 이미 삭제됐다. 로컬 저장값(토큰·닉네임 캐시·일기 임시저장)을 지운다
      setCachedNickname(null);
      if (userId) await clearDraft(userId);
      await clearTokens();
      setFlash(MYPAGE_TEXT.withdrawDone);
      setConfirmOpen(false);
      router.replace('/login');
    } catch (e) {
      setConfirmOpen(false);
      setError(withdrawErrorMessage(e));
    } finally {
      lock.current = false;
      setBusy(false);
    }
  };

  return (
    <MypageScaffold title={MYPAGE_TEXT.withdrawTitle}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.warning}>
            <Text style={styles.warningText}>{MYPAGE_TEXT.withdrawWarning}</Text>
          </View>
          <View style={styles.section}>
            <Text style={styles.label}>{MYPAGE_TEXT.passwordLabel}</Text>
            <TextInput
              secureTextEntry
              autoCapitalize="none"
              autoCorrect={false}
              editable={!busy}
              value={password}
              onChangeText={(text) => {
                setPassword(text);
                setError(null);
              }}
              placeholder={MYPAGE_TEXT.passwordPlaceholder}
              placeholderTextColor={colors.placeholder}
              style={styles.input}
            />
            {error && <Text style={styles.error}>{error}</Text>}
          </View>
        </ScrollView>
        <View style={styles.footer}>
          <Button
            title={MYPAGE_TEXT.withdrawAction}
            loading={busy}
            onPress={canSubmit ? () => setConfirmOpen(true) : undefined}
            style={canSubmit || busy ? undefined : styles.disabled}
          />
        </View>
      </KeyboardAvoidingView>
      <ConfirmDialog
        visible={confirmOpen}
        title={MYPAGE_TEXT.withdrawConfirmTitle}
        message={MYPAGE_TEXT.withdrawConfirmMessage}
        confirmLabel={MYPAGE_TEXT.withdrawAction}
        cancelLabel={MYPAGE_TEXT.cancel}
        busy={busy}
        onCancel={() => setConfirmOpen(false)}
        onConfirm={() => void submit()}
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
  warning: {
    padding: spacing.lg,
    borderRadius: radius.card,
    backgroundColor: colors.surfaceSelected,
  },
  warningText: {
    ...typography.body,
    color: colors.textBody,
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
    color: colors.textPrimary,
  },
  error: {
    ...typography.caption,
    color: colors.primaryDark,
  },
  footer: {
    paddingHorizontal: spacing.screenPadding,
    paddingVertical: spacing.md,
  },
  disabled: {
    opacity: opacity.disabled,
  },
});
