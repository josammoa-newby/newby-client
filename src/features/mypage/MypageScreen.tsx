import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DiaryError, DiaryLoading } from '@/features/diary/DiaryStatus';
import { useSupervisors } from '@/features/supervisor/useSupervisors';
import { colors, radius, spacing, typography } from '@/theme';
import { MYPAGE_TEXT, mypageLayout, mypageText } from './constants';
import { LevelTag } from './LevelTag';
import { MenuRow } from './MenuRow';
import { ProfileAvatar } from './ProfileAvatar';
import { useMypageData } from './useMypageData';
import { displayName, weekdayLabel } from './utils';

// Figma 마이페이지: 연회색 배경 위에 흰 카드 3개 (프로필+통계 / 이번 주 기록 / 나의 활동)
export function MypageScreen() {
  const insets = useSafeAreaInsets();
  const d = useMypageData();
  // 내 상사 수. 이미 있는 목록 조회를 쓰고, 아직 못 받았으면 값을 생략한다
  const supervisors = useSupervisors();

  let body: React.ReactElement;
  if (d.loading && !d.profile) {
    body = <DiaryLoading />;
  } else if (!d.profile || !d.overview) {
    body = <DiaryError message={d.error ?? ''} onRetry={d.retry} />;
  } else {
    const { profile, overview, summary } = d;
    const name = displayName(profile);
    // 값이 없으면(요약 조회 실패 등) 오른쪽 값을 생략한다. 일기 개수는 제공하는 API 가 없어 항상 생략
    const countValue = (value: number | undefined, unit: string) => (value === undefined ? undefined : `${value}${unit}`);

    body = (
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={d.refreshing} onRefresh={() => void d.refresh()} tintColor={colors.primary} />}
      >
        <View style={styles.card}>
          <Pressable accessibilityRole="button" onPress={() => router.push('/mypage/detail')} style={styles.profile}>
            <ProfileAvatar size={mypageLayout.avatar} avatar={profile.avatar} />
            <Text numberOfLines={1} style={styles.name}>{`${name}님`}</Text>
            <LevelTag level={overview.level} />
            <View style={styles.spacer} />
            <Image source={require('../../../assets/mypage/chevron.svg')} style={styles.chevron} />
          </Pressable>
          <View style={styles.divider} />
          <View style={styles.stats}>
            <Stat label={MYPAGE_TEXT.streak} value={`${overview.streak}일`} />
            <Stat label={MYPAGE_TEXT.completedMissions} value={`${overview.completedMissionCount}개`} />
            <Stat label={MYPAGE_TEXT.acceptedAnswers} value={`${overview.acceptedAnswerCount}개`} />
          </View>
        </View>

        <View style={[styles.card, styles.cardPadded]}>
          <Text style={styles.cardTitle}>{MYPAGE_TEXT.weekRecords}</Text>
          <View style={styles.week}>
            {overview.weekRecords.map((record) => (
              <View key={record.date} style={styles.day}>
                <Text style={styles.dayLabel}>{weekdayLabel(record.date)}</Text>
                <View
                  style={[styles.dot, record.hasDiary ? styles.dotFilled : styles.dotEmpty]}
                  accessibilityLabel={`${weekdayLabel(record.date)}요일 ${record.hasDiary ? '기록 있음' : '기록 없음'}`}
                >
                  {record.hasDiary && (
                    <Image source={require('../../../assets/diary/check.svg')} style={styles.check} />
                  )}
                </View>
              </View>
            ))}
          </View>
        </View>

        <View style={[styles.card, styles.cardPadded]}>
          <Text style={styles.cardTitle}>{MYPAGE_TEXT.activity}</Text>
          <MenuRow
            label={MYPAGE_TEXT.myBoss}
            value={countValue(supervisors.data?.length, '명')}
            onPress={() => router.push('/supervisors')}
          />
          <MenuRow
            label={MYPAGE_TEXT.myDiary}
            onPress={() => router.navigate({ pathname: '/diary', params: { tab: 'calendar' } })}
          />
          <MenuRow
            label={MYPAGE_TEXT.myPosts}
            value={countValue(summary?.postCount, '개')}
            onPress={() => router.push('/mypage/posts')}
          />
          <MenuRow
            label={MYPAGE_TEXT.myComments}
            value={countValue(summary?.commentCount, '개')}
            onPress={() => router.push('/mypage/comments')}
          />
          <MenuRow label={MYPAGE_TEXT.savedPosts} onPress={() => router.push('/mypage/saved')} />
        </View>
      </ScrollView>
    );
  }

  return <View style={[styles.container, { paddingTop: insets.top }]}>{body}</View>;
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={styles.statValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  content: {
    gap: mypageLayout.cardGap,
    padding: spacing.screenPadding,
    paddingTop: spacing.xl,
  },
  card: {
    borderRadius: radius.aiCard,
    backgroundColor: colors.white,
  },
  cardPadded: {
    gap: spacing.md,
    padding: mypageLayout.cardPadding,
  },
  profile: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: mypageLayout.cardPadding,
  },
  name: {
    ...mypageText.name,
    flexShrink: 1,
    color: colors.textPrimary,
  },
  spacer: {
    flex: 1,
  },
  chevron: {
    width: mypageLayout.chevron,
    height: mypageLayout.chevron,
  },
  divider: {
    height: 1,
    backgroundColor: colors.line,
  },
  stats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: mypageLayout.cardPadding,
  },
  stat: {
    alignItems: 'center',
    gap: spacing.md,
  },
  statLabel: {
    ...typography.label,
    color: colors.textMuted,
  },
  statValue: {
    ...mypageText.statValue,
    color: colors.textPrimary,
  },
  cardTitle: {
    ...mypageText.cardTitle,
    color: colors.textPrimary,
  },
  week: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: spacing.sm,
  },
  day: {
    alignItems: 'center',
    gap: spacing.sm,
  },
  dayLabel: {
    ...typography.caption,
    color: colors.textMuted,
  },
  dot: {
    width: mypageLayout.dot,
    height: mypageLayout.dot,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.circle,
  },
  dotFilled: {
    backgroundColor: colors.primary,
  },
  // 기록 없는 날: 연회색 점선 원
  dotEmpty: {
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.placeholder,
    backgroundColor: colors.surface,
  },
  check: {
    width: mypageLayout.checkIcon,
    height: mypageLayout.checkIcon,
  },
});
