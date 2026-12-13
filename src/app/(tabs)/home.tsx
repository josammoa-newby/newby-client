import { router } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components';
import { HOME_POPULAR_COUNT } from '@/features/community/constants';
import { useCommunityPosts } from '@/features/community/useCommunityPosts';
import { AiPromoCard } from '@/features/home/AiPromoCard';
import { GreetingBanner } from '@/features/home/GreetingBanner';
import { HomeHeader } from '@/features/home/HomeHeader';
import { getGreetingName } from '@/features/home/profile';
import { getHome, markNotificationsRead, type HomeData } from '@/features/home/mock';
import { PopularPostsSection } from '@/features/home/PopularPostsSection';
import { ShortcutGrid, type ShortcutKey } from '@/features/home/ShortcutGrid';
import { TipBar } from '@/features/home/TipBar';
import { useTodayPoll } from '@/features/home/useTodayPoll';
import { VoteSection } from '@/features/home/VoteSection';
import { useToast } from '@/features/community/useToast';
import { Toast } from '@/features/diary/write/Toast';
import { colors, spacing, typography } from '@/theme';

// Figma: newby 파일 main (4:155)
export default function Home() {
  const insets = useSafeAreaInsets();
  const [status, setStatus] = useState<'loading' | 'error' | 'ready'>('loading');
  const [data, setData] = useState<HomeData | null>(null);
  const [name, setName] = useState<string | null>(null);
  // 인기글은 서버 sort=popular 상위 N개. 실패하거나 비면 섹션이 숨겨져 홈은 그대로 보인다
  const toast = useToast();
  // 오늘의 투표는 홈 로딩과 별개로 불러온다 (투표 조회가 실패해도 홈 나머지는 그대로 보인다)
  const poll = useTodayPoll({ showToast: toast.show });
  const popular = useCommunityPosts({ sort: 'popular', limit: HOME_POPULAR_COUNT });

  const load = useCallback(async () => {
    setStatus('loading');
    try {
      const [home, greetingName] = await Promise.all([getHome(), getGreetingName()]);
      setData(home);
      setName(greetingName);
      setStatus('ready');
    } catch {
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleShortcut = (key: ShortcutKey) => {
    // diary는 탭 화면(싱글 인스턴스)이라 push 대신 navigate를 써야 이미 마운트된 화면의
    // params가 제대로 갱신됨 (push는 스택에 새로 쌓으려는 의도라 탭 전환에는 안 맞음)
    if (key === 'calendar') {
      router.navigate({ pathname: '/diary', params: { tab: 'calendar' } });
      return;
    }
    if (key === 'mission') {
      router.navigate({ pathname: '/diary', params: { tab: 'mission' } });
      return;
    }
    if (key === 'customize') {
      router.push('/customize');
      return;
    }
    router.push('/community');
  };

  const handleNotificationPress = () => {
    // 알림 화면이 아직 없어 점만 끔. 낙관적 업데이트 (실패해도 다음 로드 때 서버 값으로 맞춰짐)
    setData((prev) => (prev ? { ...prev, hasUnreadNotification: false } : prev));
    markNotificationsRead().catch(() => {});
    // TODO: 알림 화면이 생기면 이동 연결
  };

  const handlePressPost = (id: string) => {
    router.push({ pathname: '/community/[id]', params: { id } });
  };

  if (status === 'loading') {
    return (
      <View style={[styles.container, styles.centered, { paddingTop: insets.top }]}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  if (status === 'error' || !data) {
    return (
      <View style={[styles.container, styles.centered, { paddingTop: insets.top }]}>
        <Text style={styles.errorText}>홈 정보를 불러오지 못했어요</Text>
        <Button title="다시 시도" onPress={load} style={styles.retryButton} />
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <HomeHeader
        hasUnreadNotification={data.hasUnreadNotification}
        onSearchPress={() => {}}
        onNotificationPress={handleNotificationPress}
      />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <GreetingBanner name={name} />
        <ShortcutGrid onPress={handleShortcut} />
        <TipBar text={data.tip.text} onPress={() => router.push('/ai')} />
        <AiPromoCard onPress={() => router.push('/ai')} />
        <VoteSection
          poll={poll.poll}
          loading={poll.loading}
          error={poll.error}
          voting={poll.voting}
          onVote={(choice) => void poll.vote(choice)}
          onRetry={() => void poll.retry()}
        />
        <PopularPostsSection posts={popular.items.slice(0, HOME_POPULAR_COUNT)} onPressPost={handlePressPost} />
      </ScrollView>
      <Toast message={toast.message} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.white,
  },
  centered: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.lg,
    paddingHorizontal: spacing.screenPadding,
  },
  content: {
    paddingBottom: spacing.xl,
  },
  errorText: {
    ...typography.body,
    color: colors.textMuted,
  },
  retryButton: {
    alignSelf: 'stretch',
  },
});
