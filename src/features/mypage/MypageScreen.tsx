import { router } from 'expo-router';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DiaryError, DiaryLoading } from '@/features/diary/DiaryStatus';
import { todayKst } from '@/features/diary/calendarAdapter';
import { colors, radius, spacing, typography } from '@/theme';
import { MYPAGE_TEXT, mypageLayout } from './constants';
import { MenuRow } from './MenuRow';
import { ProfileAvatar } from './ProfileAvatar';
import { useMypageData } from './useMypageData';
import { displayName, jobLabel, weekdayLabel } from './utils';

// Figma 마이페이지(41:3080). 디자인 이미지를 직접 볼 수 없어 요청 명세 기준으로 만든 화면이다
export function MypageScreen() {
  const insets = useSafeAreaInsets();
  const d = useMypageData();

  let body: React.ReactElement;
  if (d.loading && !d.profile) {
    body = <DiaryLoading />;
  } else if (!d.profile || !d.overview) {
    body = <DiaryError message={d.error ?? ''} onRetry={d.retry} />;
  } else {
    const { profile, overview, summary } = d;
    const name = displayName(profile);
    const summaryParts = [jobLabel(profile.job), `Lv.${overview.level} ${overview.title}`].filter(Boolean);
    const today = todayKst();
    const count = (value: number | undefined) => (value === undefined ? '-' : String(value));

    body = (
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={d.refreshing} onRefresh={() => void d.refresh()} tintColor={colors.primary} />}
      >
        <Pressable accessibilityRole="button" onPress={() => router.push('/mypage/detail')} style={styles.profile}>
          <ProfileAvatar name={name} />
          <View style={styles.profileText}>
            <Text numberOfLines={1} style={styles.name}>
              {name}
            </Text>
            <Text numberOfLines={1} style={styles.summary}>
              {summaryParts.join(' · ')}
            </Text>
            <Text numberOfLines={1} style={[styles.status, !profile.statusMessage && styles.statusEmpty]}>
              {profile.statusMessage || MYPAGE_TEXT.statusPlaceholder}
            </Text>
          </View>
          <Text style={styles.chevron}>›</Text>
        </Pressable>

        <View style={styles.stats}>
          <StatCard label={MYPAGE_TEXT.streak} value={`${overview.streak}일`} />
          <StatCard label={MYPAGE_TEXT.completedMissions} value={`${overview.completedMissionCount}개`} />
          <StatCard label={MYPAGE_TEXT.acceptedAnswers} value={`${overview.acceptedAnswerCount}개`} />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{MYPAGE_TEXT.weekRecords}</Text>
          <View style={styles.week}>
            {overview.weekRecords.map((record) => {
              const isToday = record.date === today;
              return (
                <View key={record.date} style={styles.day}>
                  <View
                    style={[
                      styles.dot,
                      record.hasDiary ? styles.dotFilled : styles.dotEmpty,
                      isToday && styles.dotToday,
                    ]}
                    accessibilityLabel={`${weekdayLabel(record.date)}요일 ${record.hasDiary ? '기록 있음' : '기록 없음'}`}
                  />
                  <Text style={[styles.dayLabel, isToday && styles.dayLabelToday]}>{weekdayLabel(record.date)}</Text>
                </View>
              );
            })}
          </View>
        </View>

        <View style={styles.activity}>
          <Text style={[styles.sectionTitle, styles.activityTitle]}>{MYPAGE_TEXT.activity}</Text>
          <MenuRow label={MYPAGE_TEXT.myBoss} onPress={() => router.push('/supervisors')} />
          <MenuRow
            label={MYPAGE_TEXT.myDiary}
            onPress={() => router.navigate({ pathname: '/diary', params: { tab: 'calendar' } })}
          />
          <MenuRow
            label={MYPAGE_TEXT.myPosts}
            value={count(summary?.postCount)}
            onPress={() => router.push('/mypage/posts')}
          />
          <MenuRow
            label={MYPAGE_TEXT.myComments}
            value={count(summary?.commentCount)}
            onPress={() => router.push('/mypage/comments')}
          />
          <MenuRow
            label={MYPAGE_TEXT.savedPosts}
            value={count(summary?.savedCount)}
            onPress={() => router.push('/mypage/saved')}
          />
        </View>
      </ScrollView>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Text style={styles.title}>{MYPAGE_TEXT.title}</Text>
      </View>
      {body}
    </View>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.statCard}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.white,
  },
  header: {
    paddingHorizontal: spacing.screenPadding,
    paddingVertical: spacing.lg,
  },
  title: {
    ...typography.header,
    color: colors.textPrimary,
  },
  content: {
    gap: spacing.xl,
    paddingBottom: spacing.xl,
  },
  profile: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    paddingHorizontal: spacing.screenPadding,
  },
  profileText: {
    flex: 1,
    gap: spacing.badgePaddingY,
  },
  name: {
    ...typography.header,
    color: colors.textPrimary,
  },
  summary: {
    ...typography.label,
    color: colors.textLabel,
  },
  status: {
    ...typography.caption,
    color: colors.textBody,
  },
  statusEmpty: {
    color: colors.placeholder,
  },
  chevron: {
    ...typography.header,
    color: colors.textMuted,
  },
  stats: {
    flexDirection: 'row',
    gap: mypageLayout.statCardGap,
    paddingHorizontal: spacing.screenPadding,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.lg,
    borderRadius: radius.card,
    backgroundColor: colors.surface,
  },
  statValue: {
    ...typography.header,
    color: colors.primaryDark,
  },
  statLabel: {
    ...typography.caption,
    color: colors.textLabel,
  },
  section: {
    gap: spacing.md,
    paddingHorizontal: spacing.screenPadding,
  },
  sectionTitle: {
    ...typography.title,
    color: colors.textPrimary,
  },
  week: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  day: {
    alignItems: 'center',
    gap: spacing.xs,
  },
  dot: {
    width: mypageLayout.dot,
    height: mypageLayout.dot,
    borderRadius: radius.circle,
    borderWidth: mypageLayout.dotBorder,
  },
  dotFilled: {
    borderColor: colors.primary,
    backgroundColor: colors.primary,
  },
  dotEmpty: {
    borderColor: colors.line,
    backgroundColor: colors.line,
  },
  // 오늘 표시: 채워졌든 아니든 주황 테두리를 두른다
  dotToday: {
    borderColor: colors.primaryDark,
  },
  dayLabel: {
    ...typography.caption,
    color: colors.textMuted,
  },
  dayLabelToday: {
    ...typography.cardTitle,
    color: colors.primaryDark,
  },
  activity: {
    gap: 0,
  },
  activityTitle: {
    paddingHorizontal: spacing.screenPadding,
    paddingBottom: spacing.sm,
  },
});
