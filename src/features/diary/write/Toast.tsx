import { StyleSheet, Text, View } from 'react-native';

import { colors, radius, spacing, typography } from '@/theme';

// 화면 아래에 잠깐 떴다 사라지는 안내. message 가 null 이면 아무것도 그리지 않는다 (표시 시간은 호출한 쪽이 정한다)
export function Toast({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <View pointerEvents="none" style={styles.wrap}>
      <View style={styles.toast} accessibilityLiveRegion="polite">
        <Text style={styles.text}>{message}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: spacing.xl * 2,
    alignItems: 'center',
    paddingHorizontal: spacing.screenPadding,
  },
  toast: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radius.circle,
    backgroundColor: colors.textPrimary,
  },
  text: {
    ...typography.body,
    color: colors.white,
  },
});
