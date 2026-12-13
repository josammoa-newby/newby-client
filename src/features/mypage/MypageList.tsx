import { ActivityIndicator, FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';

import { DiaryError, DiaryLoading } from '@/features/diary/DiaryStatus';
import { colors, spacing, typography } from '@/theme';
import { MYPAGE_TEXT } from './constants';
import { MypageScaffold } from './MypageScaffold';
import type { useCursorList } from './useCursorList';

type List<T extends { id: string }> = ReturnType<typeof useCursorList<T>>;

type Props<T extends { id: string }> = {
  title: string;
  emptyText: string;
  list: List<T>;
  renderItem: (item: T) => React.ReactElement;
};

// 내 활동 목록 공통 화면: 로딩 / 오류 / 빈 상태 / 무한 스크롤 / 당겨서 새로고침
export function MypageList<T extends { id: string }>({ title, emptyText, list, renderItem }: Props<T>) {
  let empty: React.ReactElement;
  if (list.loading) empty = <DiaryLoading />;
  else if (list.error) empty = <DiaryError message={list.error} onRetry={list.retry} />;
  else
    empty = (
      <View style={styles.empty}>
        <Text style={styles.emptyText}>{emptyText}</Text>
      </View>
    );

  let footer: React.ReactElement | undefined;
  if (list.loadingMore) footer = <ActivityIndicator color={colors.primary} style={styles.footer} />;
  else if (list.loadMoreFailed)
    footer = (
      <Pressable accessibilityRole="button" onPress={list.loadMore} style={styles.footer}>
        <Text style={styles.footerText}>{MYPAGE_TEXT.loadMoreFailed}</Text>
      </Pressable>
    );

  return (
    <MypageScaffold title={title}>
      <FlatList
        data={list.items}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => renderItem(item)}
        ListEmptyComponent={empty}
        ListFooterComponent={footer}
        contentContainerStyle={list.items.length === 0 ? styles.grow : undefined}
        onEndReached={list.loadMore}
        onEndReachedThreshold={0.5}
        refreshControl={
          <RefreshControl refreshing={list.refreshing} onRefresh={() => void list.refresh()} tintColor={colors.primary} />
        }
        showsVerticalScrollIndicator={false}
      />
    </MypageScaffold>
  );
}

const styles = StyleSheet.create({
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
});
