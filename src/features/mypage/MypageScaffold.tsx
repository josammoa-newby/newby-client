import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, size, spacing, typography } from '@/theme';
import { mypageLayout } from './constants';

export function closeMypageScreen() {
  if (router.canGoBack()) router.back();
  else router.replace('/profile');
}

type Props = {
  // 없으면 아이콘만 있는 헤더 (프로필 상세·수정)
  title?: string;
  // 'close' 면 뒤로 가기 화살표 대신 X
  icon?: 'back' | 'close';
  // 연회색 배경 (카드 위주 화면)
  gray?: boolean;
  onBack?: () => void;
  children: React.ReactNode;
};

// 마이페이지 하위 화면 공통 틀: 안전 영역 + 뒤로가기(또는 X) + 가운데 제목
export function MypageScaffold({ title, icon = 'back', gray = false, onBack = closeMypageScreen, children }: Props) {
  const insets = useSafeAreaInsets();
  return (
    <View
      style={[
        styles.container,
        { paddingTop: insets.top, paddingBottom: insets.bottom },
        gray && styles.gray,
      ]}
    >
      <View style={styles.header}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={icon === 'close' ? '닫기' : '뒤로가기'}
          hitSlop={16}
          onPress={onBack}
          style={styles.iconBox}
        >
          {icon === 'close' ? (
            <Image source={require('../../../assets/mypage/close.svg')} style={styles.close} />
          ) : (
            <Image source={require('../../../assets/signup/back-arrow.svg')} style={styles.back} />
          )}
        </Pressable>
        {title !== undefined && (
          <>
            <Text style={styles.title}>{title}</Text>
            <View style={styles.iconBox} />
          </>
        )}
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.white,
  },
  gray: {
    backgroundColor: colors.surface,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.screenPadding,
    paddingVertical: spacing.lg,
  },
  iconBox: {
    width: mypageLayout.closeIcon,
    alignItems: 'flex-start',
  },
  back: {
    width: size.backArrowWidth,
    height: size.backArrowHeight,
  },
  close: {
    width: mypageLayout.closeIcon,
    height: mypageLayout.closeIcon,
  },
  title: {
    ...typography.header,
    flex: 1,
    textAlign: 'center',
    color: colors.textPrimary,
  },
});
