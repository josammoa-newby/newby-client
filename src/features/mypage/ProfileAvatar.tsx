import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';

import { colors, radius } from '@/theme';

// 프로필 아바타. 사진 변경 기능이 없어 모든 사용자에게 기본 오리 이미지를 보여 준다
export function ProfileAvatar({ size }: { size: number }) {
  return (
    <View style={[styles.circle, { width: size, height: size }]} accessibilityElementsHidden>
      <Image source={require('../../../assets/mypage/avatar-duck.png')} contentFit="cover" style={styles.image} />
    </View>
  );
}

const styles = StyleSheet.create({
  circle: {
    overflow: 'hidden',
    borderRadius: radius.circle,
    backgroundColor: colors.line,
  },
  image: {
    width: '100%',
    height: '100%',
  },
});
