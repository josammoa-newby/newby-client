import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';

import { logout } from '@/api';
import { ConfirmDialog } from '@/features/community/ConfirmDialog';
import { takeFlash } from '@/features/community/flash';
import { setCachedNickname } from '@/features/community/useNicknameGate';
import { useToast } from '@/features/community/useToast';
import { diaryColors } from '@/features/diary/constants';
import { DiaryError, DiaryLoading } from '@/features/diary/DiaryStatus';
import { Toast } from '@/features/diary/write/Toast';
import { colors, radius, spacing, typography } from '@/theme';
import { MYPAGE_TEXT, mypageLayout, mypageText } from './constants';
import { LevelTag } from './LevelTag';
import { MenuRow } from './MenuRow';
import { MypageScaffold } from './MypageScaffold';
import { ProfileAvatar } from './ProfileAvatar';
import { useMypageData } from './useMypageData';
import { displayName, jobLabel, levelRatio, remainingXp } from './utils';

// Figma 프로필상세: 연회색 배경 위에 흰 카드 3개 (프로필 / XP / 설정)
export function ProfileDetailScreen() {
  const d = useMypageData();
  const toast = useToast();
  const [logoutOpen, setLogoutOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const lock = useRef(false);

  // 프로필 수정·직무 변경 후 돌아왔을 때 안내를 한 번 보여 준다
  useFocusEffect(
    useCallback(() => {
      const message = takeFlash();
      if (message) toast.show(message);
    }, [toast.show]),
  );

  const doLogout = async () => {
    if (lock.current) return;
    lock.current = true;
    setLoggingOut(true);
    try {
      // 다음 계정이 이전 닉네임 캐시를 쓰지 않게 비운다. 토큰 삭제와 로그인 화면 이동은 기존 logout 이 한다
      setCachedNickname(null);
      await logout();
    } finally {
      lock.current = false;
      setLoggingOut(false);
      setLogoutOpen(false);
    }
  };

  let body: React.ReactElement;
  if (d.loading && !d.profile) {
    body = <DiaryLoading />;
  } else if (!d.profile || !d.overview) {
    body = <DiaryError message={d.error ?? ''} onRetry={d.retry} />;
  } else {
    const { profile, overview } = d;
    const job = jobLabel(profile.job);
    const left = remainingXp(overview);
    body = (
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={d.refreshing} onRefresh={() => void d.refresh()} tintColor={colors.primary} />}
      >
        <View style={[styles.card, styles.profile]}>
          <ProfileAvatar size={mypageLayout.avatarLarge} avatar={profile.avatar} />
          <Text style={styles.name}>{displayName(profile)}</Text>
          <Text style={[styles.status, !profile.statusMessage && styles.statusEmpty]}>
            {profile.statusMessage || MYPAGE_TEXT.statusPlaceholder}
          </Text>
          <View style={styles.chips}>
            {job && (
              <View style={styles.chip}>
                <Text style={styles.chipText}>{job}</Text>
              </View>
            )}
            <View style={styles.chip}>
              <Text style={styles.chipText}>{overview.title}</Text>
            </View>
          </View>
          <Pressable accessibilityRole="button" onPress={() => router.push('/mypage/edit')} style={styles.editButton}>
            <Text style={styles.editText}>{MYPAGE_TEXT.editProfile}</Text>
          </Pressable>
        </View>

        <View style={[styles.card, styles.xpCard]}>
          <View style={styles.xpHead}>
            <View style={styles.levelRow}>
              <LevelTag level={overview.level} filled />
              <Text style={styles.levelTitle}>{overview.title}</Text>
            </View>
            <Text style={styles.xpValue}>
              <Text style={styles.xpNow}>{overview.xp}</Text>
              {overview.nextLevelXp === null ? ' XP' : ` / ${overview.nextLevelXp} XP`}
            </Text>
          </View>
          <View style={styles.track}>
            <LinearGradient
              colors={[colors.primary, colors.primaryLight]}
              start={{ x: 0, y: 0.5 }}
              end={{ x: 1, y: 0.5 }}
              style={[styles.fill, { width: `${Math.round(levelRatio(overview) * 100)}%` }]}
            />
          </View>
          {/* 다음 레벨 제목은 서버가 주지 않아 "다음 레벨까지 N XP" 로 보여 준다 */}
          <Text style={styles.xpSub}>{left === null ? MYPAGE_TEXT.maxLevel : `${MYPAGE_TEXT.nextLevel} ${left} XP`}</Text>
        </View>

        <View style={[styles.card, styles.settings]}>
          <Text style={styles.cardTitle}>{MYPAGE_TEXT.settings}</Text>
          <MenuRow label={MYPAGE_TEXT.changeJob} value={job ?? undefined} onPress={() => router.push('/mypage/job')} />
          <MenuRow label={MYPAGE_TEXT.notifications} onPress={() => toast.show(MYPAGE_TEXT.comingSoon)} />
          <MenuRow label={MYPAGE_TEXT.account} onPress={() => toast.show(MYPAGE_TEXT.comingSoon)} />
          <View style={styles.links}>
            <Pressable accessibilityRole="button" hitSlop={8} onPress={() => setLogoutOpen(true)}>
              <Text style={styles.link}>{MYPAGE_TEXT.logout}</Text>
            </Pressable>
            <Pressable accessibilityRole="button" hitSlop={8} onPress={() => router.push('/mypage/withdraw')}>
              <Text style={styles.link}>{MYPAGE_TEXT.withdraw}</Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    );
  }

  return (
    <MypageScaffold gray>
      {body}
      <ConfirmDialog
        visible={logoutOpen}
        title={MYPAGE_TEXT.logoutTitle}
        confirmLabel={MYPAGE_TEXT.logoutConfirm}
        busy={loggingOut}
        onCancel={() => setLogoutOpen(false)}
        onConfirm={() => void doLogout()}
      />
      <Toast message={toast.message} />
    </MypageScaffold>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: mypageLayout.cardGap,
    paddingHorizontal: spacing.screenPadding,
    paddingBottom: spacing.xl,
  },
  card: {
    borderRadius: radius.aiCard,
    backgroundColor: colors.white,
  },
  profile: {
    alignItems: 'center',
    gap: spacing.md,
    padding: mypageLayout.cardPadding,
  },
  name: {
    ...mypageText.name,
    paddingTop: spacing.sm,
    color: colors.textPrimary,
  },
  status: {
    ...typography.body,
    textAlign: 'center',
    color: colors.textMuted,
  },
  statusEmpty: {
    color: colors.placeholder,
  },
  chips: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.circle,
    backgroundColor: diaryColors.chipBackground,
  },
  chipText: {
    ...typography.label,
    color: colors.primary,
  },
  editButton: {
    alignSelf: 'stretch',
    alignItems: 'center',
    marginTop: spacing.sm,
    paddingVertical: spacing.lg,
    borderRadius: radius.input,
    backgroundColor: colors.surface,
  },
  editText: {
    ...typography.title,
    color: colors.textLabel,
  },
  xpCard: {
    gap: spacing.md,
    padding: mypageLayout.cardPadding,
  },
  xpHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  levelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  levelTitle: {
    ...typography.title,
    color: colors.textPrimary,
  },
  xpValue: {
    ...typography.caption,
    color: colors.textMuted,
  },
  xpNow: {
    ...typography.cardTitle,
    color: colors.primary,
  },
  track: {
    height: mypageLayout.xpBarHeight,
    borderRadius: radius.circle,
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: radius.circle,
  },
  xpSub: {
    ...typography.body,
    color: colors.textLabel,
  },
  settings: {
    gap: spacing.md,
    padding: mypageLayout.cardPadding,
  },
  cardTitle: {
    ...mypageText.cardTitle,
    color: colors.textPrimary,
  },
  links: {
    flexDirection: 'row',
    gap: spacing.lg,
    paddingTop: spacing.sm,
  },
  link: {
    ...typography.label,
    color: colors.textMuted,
  },
});
