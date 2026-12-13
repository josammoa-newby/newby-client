import { StyleSheet, Text, TextInput } from 'react-native';

import { Button } from '@/components';
import { colors, opacity, radius, spacing, typography } from '@/theme';
import { COMMUNITY_LIMITS, WRITE_TEXT } from './constants';
import { Sheet } from './Sheet';

type Props = {
  visible: boolean;
  value: string;
  onChange: (value: string) => void;
  saving: boolean;
  error: string | null;
  onSubmit: () => void;
  onCancel: () => void;
};

// 닉네임 설정 바텀시트. 글 등록·댓글 전송 전에 닉네임이 없을 때만 뜬다
export function NicknameSheet({ visible, value, onChange, saving, error, onSubmit, onCancel }: Props) {
  const valid = value.trim().length >= 1;
  return (
    <Sheet visible={visible} onClose={saving ? () => {} : onCancel}>
      <Text style={styles.guide}>{WRITE_TEXT.nicknameGuide}</Text>
      <TextInput
        autoFocus
        editable={!saving}
        value={value}
        onChangeText={onChange}
        maxLength={COMMUNITY_LIMITS.nickname}
        placeholder={WRITE_TEXT.nicknamePlaceholder}
        placeholderTextColor={colors.placeholder}
        returnKeyType="done"
        onSubmitEditing={valid && !saving ? onSubmit : undefined}
        style={styles.input}
      />
      <Text style={styles.counter}>{`${value.length}/${COMMUNITY_LIMITS.nickname}`}</Text>
      {error && <Text style={styles.error}>{error}</Text>}
      <Button
        title={WRITE_TEXT.nicknameConfirm}
        loading={saving}
        onPress={valid ? onSubmit : undefined}
        style={valid ? undefined : styles.disabled}
      />
    </Sheet>
  );
}

const styles = StyleSheet.create({
  guide: {
    ...typography.body,
    color: colors.textBody,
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
  counter: {
    ...typography.caption,
    alignSelf: 'flex-end',
    color: colors.textMuted,
  },
  error: {
    ...typography.caption,
    color: colors.primaryDark,
  },
  disabled: {
    opacity: opacity.disabled,
  },
});
