import { router, useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components';
import { ConfirmDialog } from '@/features/community/ConfirmDialog';
import { takeFlash } from '@/features/community/flash';
import { setCachedNickname } from '@/features/community/useNicknameGate';
import { useToast } from '@/features/community/useToast';
import { DiaryError, DiaryLoading } from '@/features/diary/DiaryStatus';
import { Toast } from '@/features/diary/write/Toast';
import { logout } from '@/api';
import { colors, radius, spacing, typography } from '@/theme';
import { MYPAGE_TEXT, mypageLayout } from './constants';
import { MenuRow } from './MenuRow';
import { MypageScaffold } from './MypageScaffold';
import { ProfileAvatar } from './ProfileAvatar';
import { useMypageData } from './useMypageData';
import { displayName, jobLabel, levelRatio, remainingXp } from './utils';

// Figma 프로필상세(41:3155). 디자인 이미지를 직접 볼 수 없어 요청 명세 기준으로 만든 화면이다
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
    const name = displayName(profile);
    const job = jobLabel(profile.job);
    const left = remainingXp(overview);
    body = (
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={d.refreshing} onRefresh={() => void d.refresh()} tintColor={colors.primary} />}
      >
        <View style={styles.card}>
          <ProfileAvatar name={name} />
          <Text style={styles.name}>{name}</Text>
          <View style={styles.chips}>
            {job && (
              <View style={styles.chip}>
                <Text style={styles.chipText}>{job}</Text>
              </View>
            )}
            <View style={styles.chip}>
              <Text style={styles.chipText}>{`Lv.${overview.level} ${overview.title}`}</Text>
            </View>
          </View>
          <Text style={[styles.status, !profile.statusMessage && styles.statusEmpty]}>
            {profile.statusMessage || MYPAGE_TEXT.statusPlaceholder}
          </Text>

          <View style={styles.xp}>
            <View style={styles.xpRow}>
              <Text style={styles.xpText}>{`${overview.xp} XP`}</Text>
              <Text style={styles.xpSub}>
                {left === null ? MYPAGE_TEXT.maxLevel : `${MYPAGE_TEXT.nextLevel} ${left} XP`}
              </Text>
            </View>
            <View style={styles.track}>
              <View style={[styles.fill, { width: `${Math.round(levelRatio(overview) * 100)}%` }]} />
            </View>
          </View>

          <Button title={MYPAGE_TEXT.editProfile} onPress={() => router.push('/mypage/edit')} />
        </View>

        <View>
          <Text style={styles.sectionTitle}>{MYPAGE_TEXT.settings}</Text>
          <MenuRow label={MYPAGE_TEXT.changeJob} onPress={() => router.push('/mypage/job')} />
          <MenuRow label={MYPAGE_TEXT.notifications} onPress={() => toast.show(MYPAGE_TEXT.comingSoon)} />
          <MenuRow label={MYPAGE_TEXT.account} onPress={() => toast.show(MYPAGE_TEXT.comingSoon)} />
          <MenuRow label={MYPAGE_TEXT.logout} onPress={() => setLogoutOpen(true)} />
          <MenuRow label={MYPAGE_TEXT.withdraw} danger onPress={() => router.push('/mypage/withdraw')} />
        </View>
      </ScrollView>
    );
  }

  return (
    <MypageScaffold title={MYPAGE_TEXT.detailTitle}>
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
    gap: spacing.xl,
    paddingBottom: spacing.xl,
  },
  card: {
    alignItems: 'center',
    gap: spacing.md,
    marginHorizontal: spacing.screenPadding,
    padding: spacing.xl,
    borderRadius: radius.card,
    backgroundColor: colors.surface,
  },
  name: {
    ...typography.header,
    color: colors.textPrimary,
  },
  chips: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.badgePaddingY,
    borderRadius: radius.circle,
    backgroundColor: colors.surfaceSelected,
  },
  chipText: {
    ...typography.badge,
    color: colors.primaryDark,
  },
  status: {
    ...typography.body,
    textAlign: 'center',
    color: colors.textBody,
  },
  statusEmpty: {
    color: colors.placeholder,
  },
  xp: {
    alignSelf: 'stretch',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
  },
  xpRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  xpText: {
    ...typography.cardTitle,
    color: colors.textPrimary,
  },
  xpSub: {
    ...typography.caption,
    color: colors.textLabel,
  },
  track: {
    height: mypageLayout.xpBarHeight,
    borderRadius: radius.circle,
    backgroundColor: colors.line,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: radius.circle,
    backgroundColor: colors.primary,
  },
  sectionTitle: {
    ...typography.title,
    paddingHorizontal: spacing.screenPadding,
    paddingBottom: spacing.sm,
    color: colors.textPrimary,
  },
});
