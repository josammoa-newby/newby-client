import { StyleSheet, Text, View } from 'react-native';

import { initialOf } from '@/features/community/utils';
import { colors, radius, typography } from '@/theme';
import { mypageLayout } from './constants';

// 프로필 사진 필드가 없어 표시 이름의 첫 글자를 원 안에 보여 준다
export function ProfileAvatar({ name }: { name: string }) {
  return (
    <View style={styles.circle} accessibilityElementsHidden>
      <Text style={styles.initial}>{initialOf(name)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  circle: {
    width: mypageLayout.avatar,
    height: mypageLayout.avatar,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.circle,
    backgroundColor: colors.surfaceSelected,
  },
  initial: {
    ...typography.header,
    color: colors.primaryDark,
  },
});
