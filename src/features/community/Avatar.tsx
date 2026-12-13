import { StyleSheet, Text, View } from 'react-native';

import { colors, radius, typography } from '@/theme';
import { communityLayout } from './constants';
import { initialOf } from './utils';

// 서버에 프로필 사진 필드가 없어 닉네임 첫 글자를 원 안에 보여 준다
export function Avatar({ nickname, small = false }: { nickname: string; small?: boolean }) {
  const dimension = small ? communityLayout.avatarSmall : communityLayout.avatar;
  return (
    <View style={[styles.circle, { width: dimension, height: dimension }]} accessibilityElementsHidden>
      <Text style={styles.initial}>{initialOf(nickname)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  circle: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.circle,
    backgroundColor: colors.surfaceSelected,
  },
  initial: {
    ...typography.cardTitle,
    color: colors.primaryDark,
  },
});
