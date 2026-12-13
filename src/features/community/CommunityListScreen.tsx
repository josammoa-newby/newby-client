import { Image } from 'expo-image';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, radius, size, spacing, typography } from '@/theme';
import { DiaryError, DiaryLoading } from '@/features/diary/DiaryStatus';
import { Toast } from '@/features/diary/write/Toast';
import { CategoryTabs } from './CategoryTabs';
import { COMMUNITY_TEXT, POPULAR_TOPIC_COUNT, communityLayout, tabToCategory } from './constants';
import { takeFlash } from './flash';
import { PopularTopics } from './PopularTopics';
import { PostCard } from './PostCard';
import type { CategoryFilter } from './types';
import { useCommunityPosts } from './useCommunityPosts';
import { useToast } from './useToast';

const close = () => {
  if (router.canGoBack()) router.back();
  else router.replace('/home');
};

const openPost = (id: string) => router.push({ pathname: '/community/[id]', params: { id } });

// Figma 커뮤니티 목록(41:2900). 디자인 이미지를 직접 볼 수 없어 요청 명세 기준으로 만든 화면이다
export function CommunityListScreen() {
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState<CategoryFilter>('all');
  const toast = useToast();

  // 글 삭제 후 돌아왔을 때 등 다른 화면이 남긴 안내를 한 번 보여 준다
  useFocusEffect(
    useCallback(() => {
      const message = takeFlash();
      if (message) toast.show(message);
    }, [toast.show]),
  );

  const list = useCommunityPosts({ category: tabToCategory(tab), sort: 'latest' });
  // 카테고리 탭과 무관하게 항상 전체 인기
  const popular = useCommunityPosts({ sort: 'popular', limit: POPULAR_TOPIC_COUNT });

  let empty: React.ReactElement;
  if (list.loading) empty = <DiaryLoading />;
  else if (list.error) empty = <DiaryError message={list.error} onRetry={list.retry} />;
  else
    empty = (
      <View style={styles.empty}>
        <Text style={styles.emptyText}>{COMMUNITY_TEXT.empty}</Text>
      </View>
    );

  let footer: React.ReactElement | null = null;
  if (list.loadingMore) footer = <ActivityIndicator color={colors.primary} style={styles.footer} />;
  else if (list.loadMoreFailed)
    footer = (
      <Pressable accessibilityRole="button" onPress={list.loadMore} style={styles.footer}>
        <Text style={styles.footerText}>{COMMUNITY_TEXT.loadMoreFailed}</Text>
      </Pressable>
    );

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Pressable accessibilityRole="button" accessibilityLabel="뒤로가기" hitSlop={16} onPress={close}>
          <Image source={require('../../../assets/signup/back-arrow.svg')} style={styles.back} />
        </Pressable>
        <Text style={styles.title}>{COMMUNITY_TEXT.title}</Text>
        <View style={styles.headerSide} />
      </View>

      <CategoryTabs value={tab} onChange={setTab} />

      <FlatList
        data={list.items}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <PostCard post={item} onPress={openPost} />}
        ListHeaderComponent={<PopularTopics posts={popular.items.slice(0, POPULAR_TOPIC_COUNT)} onPress={openPost} />}
        ListEmptyComponent={empty}
        ListFooterComponent={footer ?? undefined}
        contentContainerStyle={
          list.items.length === 0
            ? styles.grow
            : { paddingBottom: communityLayout.fabHeight + communityLayout.fabBottom * 2 + insets.bottom }
        }
        onEndReached={list.loadMore}
        onEndReachedThreshold={0.5}
        refreshControl={
          <RefreshControl
            refreshing={list.refreshing}
            onRefresh={() => {
              void list.refresh();
              void popular.refresh();
            }}
            tintColor={colors.primary}
          />
        }
        showsVerticalScrollIndicator={false}
      />

      <Pressable
        accessibilityRole="button"
        onPress={() => router.push('/community/write')}
        style={[styles.fab, { bottom: communityLayout.fabBottom + insets.bottom }]}
      >
        <Text style={styles.fabText}>{COMMUNITY_TEXT.write}</Text>
      </Pressable>
      <Toast message={toast.message} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.white,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.screenPadding,
    paddingVertical: spacing.lg,
  },
  back: {
    width: size.backArrowWidth,
    height: size.backArrowHeight,
  },
  headerSide: {
    width: size.backArrowWidth,
  },
  title: {
    ...typography.header,
    flex: 1,
    textAlign: 'center',
    color: colors.textPrimary,
  },
  grow: {
    flexGrow: 1,
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  emptyText: {
    ...typography.body,
    color: colors.textMuted,
  },
  footer: {
    alignItems: 'center',
    padding: spacing.lg,
  },
  footerText: {
    ...typography.caption,
    color: colors.textMuted,
  },
  fab: {
    position: 'absolute',
    right: communityLayout.fabRight,
    height: communityLayout.fabHeight,
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    borderRadius: radius.circle,
    backgroundColor: colors.primary,
  },
  fabText: {
    ...typography.action,
    color: colors.white,
  },
});
