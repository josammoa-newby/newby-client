import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { apiErrorMessage } from '@/api';
import { ApiError } from '@/api/errors';
import { colors, radius, spacing } from '@/theme';
import { DuckAvatar, hasCustomAvatar, type AvatarCrop } from '@/features/customize/DuckAvatar';
import { CalendarGrid } from './CalendarGrid';
import { diaryColors, diaryLayout, diaryText } from './constants';
import { DiaryError, DiaryLoading } from './DiaryStatus';
import { useDiaryCalendar } from './useDiaryCalendar';
import { formatMonthTitle, formatRecordMessage } from './utils';

// 기본 배너 이미지(여백이 큰 1254 정사각)의 오리 크기·자리에 맞춘 값: 오리 키 약 107pt, 박스 가운데 아래쪽
const BANNER_CROP: AvatarCrop = { zoom: 0.65, focusX: 0.5, focusY: 0.485, anchorX: 0.5, anchorY: 0.533 };

// Figma: 일기 > 캘린더 (7:418)
export function CalendarTab() {
  const { data, loading, error, retry } = useDiaryCalendar();
  const recordedDates = useMemo(
    () => new Set(data?.entries.map((entry) => entry.date) ?? []),
    [data],
  );

  if (loading && !data) return <DiaryLoading />;
  if (error || !data) {
    const message = error instanceof ApiError ? apiErrorMessage(error) : '일기 정보를 불러오지 못했어요';
    return <DiaryError message={message} onRetry={retry} />;
  }

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <View style={styles.banner}>
          {hasCustomAvatar(data.user.avatar) ? (
            <DuckAvatar
              avatar={data.user.avatar}
              size={diaryLayout.calendarMascot}
              crop={BANNER_CROP}
              style={styles.bannerMascot}
            />
          ) : (
            <Image
              source={require('../../../assets/diary/banner-mascot-calendar.png')}
              style={styles.bannerMascot}
              contentFit="cover"
            />
          )}
          <View style={styles.bannerText}>
            <Text style={styles.bannerName}>{`${data.user.nickname}님`}</Text>
            <Text style={styles.bannerMessage}>{formatRecordMessage(data.recordCount)}</Text>
          </View>
        </View>

        <Text style={styles.month}>{formatMonthTitle(data.year, data.month)}</Text>
        <CalendarGrid
          year={data.year}
          month={data.month}
          recordedDates={recordedDates}
          onPressDay={(date) => router.push({ pathname: '/diary-detail', params: { date } })}
        />
      </ScrollView>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="일기 쓰기"
        // 하루에 여러 개 쓸 수 있으므로 오늘 일기 유무와 상관없이 항상 작성 화면으로 간다 (일기 보기는 날짜 탭)
        onPress={() => router.push('/diary-write')}
        style={styles.fab}
      >
        <Image source={require('../../../assets/diary/plus.svg')} style={styles.fabIcon} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingTop: diaryLayout.tabToBanner,
    // 마지막 줄이 + 버튼과 탭바에 가려지지 않게 한다
    paddingBottom: diaryLayout.fab + spacing.lg * 2,
  },
  banner: {
    height: diaryLayout.bannerHeight,
    marginHorizontal: spacing.screenPadding,
    borderRadius: diaryLayout.bannerRadius,
    backgroundColor: colors.primary,
    overflow: 'hidden',
  },
  bannerMascot: {
    position: 'absolute',
    left: diaryLayout.calendarMascotOffset,
    top: diaryLayout.calendarMascotOffset,
    width: diaryLayout.calendarMascot,
    height: diaryLayout.calendarMascot,
  },
  bannerText: {
    position: 'absolute',
    left: diaryLayout.calendarTextLeft,
    top: diaryLayout.calendarTextTop,
    right: spacing.lg,
    gap: spacing.xs,
  },
  bannerName: {
    ...diaryText.bannerName,
    color: colors.white,
  },
  bannerMessage: {
    ...diaryText.bannerMessage,
    color: colors.white,
  },
  month: {
    ...diaryText.month,
    marginTop: diaryLayout.monthTop,
    marginBottom: diaryLayout.monthToWeekdays,
    marginLeft: diaryLayout.monthLeft,
    color: colors.textPrimary,
  },
  fab: {
    position: 'absolute',
    right: spacing.screenPadding,
    bottom: spacing.lg,
    width: diaryLayout.fab,
    height: diaryLayout.fab,
    borderRadius: radius.circle,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.white,
    shadowColor: diaryColors.fabShadow,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: diaryLayout.fabShadowRadius,
    elevation: 6,
  },
  fabIcon: {
    width: diaryLayout.fabIcon,
    height: diaryLayout.fabIcon,
  },
});
