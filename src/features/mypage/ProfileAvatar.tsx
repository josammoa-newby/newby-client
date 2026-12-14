import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';

import { colors, radius } from '@/theme';
import { DuckAvatar, hasCustomAvatar } from '@/features/customize/DuckAvatar';

// 프로필 아바타. 꾸미기에서 고른 오리(avatar)가 있으면 그 오리의 얼굴을, 없으면(null) 기본 오리 이미지를 보여 준다
export function ProfileAvatar({ size, avatar }: { size: number; avatar?: string | null }) {
  return (
    <View style={[styles.circle, { width: size, height: size }]} accessibilityElementsHidden>
      {hasCustomAvatar(avatar) ? (
        <DuckAvatar avatar={avatar} size={size} />
      ) : (
        <Image source={require('../../../assets/mypage/avatar-duck.png')} contentFit="cover" style={styles.image} />
      )}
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
