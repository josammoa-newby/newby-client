import { Image } from 'expo-image';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components';
import { colors, size, spacing, typography } from '@/theme';
import { DiaryError, DiaryLoading } from '@/features/diary/DiaryStatus';
import { Toast } from '@/features/diary/write/Toast';
import { Avatar } from './Avatar';
import { CommentInput } from './CommentInput';
import { CommentItem } from './CommentItem';
import { AcceptDialog } from './AcceptDialog';
import { ConfirmDialog } from './ConfirmDialog';
import { CATEGORY_LABELS, COMMUNITY_TEXT, WRITE_TEXT, communityLayout } from './constants';
import { takeFlash } from './flash';
import { LevelBadge } from './LevelBadge';
import { PostMenuSheet } from './PostMenuSheet';
import { ReactionChips } from './ReactionChips';
import { ReactionPicker } from './ReactionPicker';
import { useCommunityActions } from './useCommunityActions';
import { useCommunityPostDetail } from './useCommunityPostDetail';
import { useNicknameGate } from './useNicknameGate';
import { useToast } from './useToast';
import { formatRelativeTime } from './utils';

const close = () => {
  if (router.canGoBack()) router.back();
  else router.replace('/community');
};

// Figma 커뮤니티_상세(41:2987). 반응·댓글·답글·도움돼요·채택·저장, 내 글 수정/삭제
export function CommunityPostScreen({ id }: { id: string }) {
  const insets = useSafeAreaInsets();
  const d = useCommunityPostDetail(id);
  const toast = useToast();
  const { ensureNickname, nicknameSheet } = useNicknameGate();
  const a = useCommunityActions({
    id,
    post: d.post,
    comments: d.comments,
    setPost: d.setPost,
    setComments: d.setComments,
    reload: d.reload,
    showToast: toast.show,
    ensureNickname,
  });
  const [pickerOpen, setPickerOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const inputRef = useRef<React.ComponentRef<typeof TextInput>>(null);

  // 글 수정·등록 후 돌아왔을 때 등 다른 화면이 남긴 안내를 한 번 보여 준다
  useFocusEffect(
    useCallback(() => {
      const message = takeFlash();
      if (message) toast.show(message);
    }, [toast.show]),
  );

  const send = async () => {
    const ok = await a.sendComment();
    // 내 새 댓글이 보이도록 맨 아래로 내린다
    if (ok) setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);
  };

  let body: React.ReactElement;
  if (d.loading && !d.post) {
    body = <DiaryLoading />;
  } else if (d.notFound) {
    body = (
      <View style={styles.centered}>
        <Text style={styles.message}>{COMMUNITY_TEXT.postNotFound}</Text>
        <Button title={COMMUNITY_TEXT.back} onPress={close} />
      </View>
    );
  } else if (d.error || !d.post) {
    body = <DiaryError message={d.error ?? ''} onRetry={d.retry} />;
  } else {
    const post = d.post;
    let comments: React.ReactElement;
    if (d.commentsError && !d.comments) {
      comments = (
        <View style={styles.commentsState}>
          <Text style={styles.message}>{COMMUNITY_TEXT.commentsFailed}</Text>
          <Button title={COMMUNITY_TEXT.retry} onPress={d.retry} />
        </View>
      );
    } else if (!d.comments) {
      comments = <DiaryLoading />;
    } else if (d.comments.length === 0) {
      comments = (
        <View style={styles.commentsState}>
          <Text style={styles.message}>{COMMUNITY_TEXT.commentsEmpty}</Text>
        </View>
      );
    } else {
      comments = (
        <View>
          {d.comments.map((comment) => (
            <CommentItem
              key={comment.id}
              comment={comment}
              postAuthorNickname={post.author.nickname}
              postIsMine={post.isMine}
              onToggleHelpful={a.toggleHelpful}
              onReply={(parent) => {
                a.startReply(parent);
                inputRef.current?.focus();
              }}
              onDelete={a.askDeleteComment}
              onAccept={a.accept}
              onUnaccept={a.unaccept}
            />
          ))}
        </View>
      );
    }

    body = (
      <ScrollView
        ref={scrollRef}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.category}>{CATEGORY_LABELS[post.category] ?? ''}</Text>
        <Text style={styles.postTitle}>{post.title}</Text>
        <View style={styles.author}>
          <Avatar nickname={post.author.nickname} />
          <View style={styles.authorMeta}>
            <View style={styles.authorLine}>
              <Text numberOfLines={1} style={styles.nickname}>
                {post.author.nickname}
              </Text>
              <LevelBadge level={post.author.level} />
            </View>
            <Text style={styles.time}>{formatRelativeTime(post.createdAt)}</Text>
          </View>
        </View>
        <Text style={styles.postContent}>{post.content}</Text>
        <ReactionChips reactions={post.reactions} onToggle={a.toggleReaction} onPressAdd={() => setPickerOpen(true)} />
        <View style={styles.divider} />
        <Text style={styles.commentsHeading}>{`댓글 ${post.commentCount}`}</Text>
        {comments}
      </ScrollView>
    );
  }

  const post = d.post;
  const confirm = a.confirm;
  let confirmProps: { title: string; message?: string; confirmLabel: string } | null = null;
  if (confirm?.kind === 'deleteComment') {
    confirmProps = {
      title: WRITE_TEXT.deleteCommentTitle,
      message: confirm.hasReplies ? WRITE_TEXT.deleteCommentWithReplies : undefined,
      confirmLabel: WRITE_TEXT.delete,
    };
  } else if (confirm?.kind === 'deletePost') {
    confirmProps = {
      title: WRITE_TEXT.deletePostTitle,
      message: WRITE_TEXT.deletePostMessage,
      confirmLabel: WRITE_TEXT.delete,
    };
  } else if (confirm?.kind === 'replaceAccept') {
    confirmProps = { title: WRITE_TEXT.replaceAcceptTitle, confirmLabel: WRITE_TEXT.replace };
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <View style={styles.header}>
        <Pressable accessibilityRole="button" accessibilityLabel="뒤로가기" hitSlop={16} onPress={close}>
          <Image source={require('../../../assets/signup/back-arrow.svg')} style={styles.back} />
        </Pressable>
        <Text style={styles.title}>{COMMUNITY_TEXT.title}</Text>
        <View style={styles.headerRight}>
          {post && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={post.bookmarked ? '저장 취소' : '저장'}
              hitSlop={8}
              onPress={() => void a.toggleBookmark()}
            >
              <Image
                source={
                  post.bookmarked
                    ? require('../../../assets/community/bookmark-filled.svg')
                    : require('../../../assets/community/bookmark.svg')
                }
                style={styles.headerIcon}
              />
            </Pressable>
          )}
          {post?.isMine && (
            <Pressable accessibilityRole="button" accessibilityLabel="더보기" hitSlop={8} onPress={() => setMenuOpen(true)}>
              <Image source={require('../../../assets/community/more.svg')} style={styles.headerIcon} />
            </Pressable>
          )}
        </View>
      </View>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.flex}>{body}</View>
        {post && (
          <CommentInput
            inputRef={inputRef}
            value={a.commentText}
            onChange={a.setCommentText}
            onSend={() => void send()}
            sending={a.sending}
            replyTo={a.replyTo}
            onCancelReply={a.cancelReply}
          />
        )}
      </KeyboardAvoidingView>

      <ReactionPicker
        visible={pickerOpen}
        reactions={post?.reactions ?? []}
        onSelect={a.toggleReaction}
        onClose={() => setPickerOpen(false)}
      />
      <PostMenuSheet
        visible={menuOpen}
        onClose={() => setMenuOpen(false)}
        onEdit={() => router.push({ pathname: '/community/write', params: { id } })}
        onDelete={a.askDeletePost}
      />
      <AcceptDialog
        visible={confirm?.kind === 'accept'}
        nickname={confirm?.kind === 'accept' ? confirm.nickname : ''}
        busy={a.confirmBusy}
        onCancel={a.cancelConfirm}
        onConfirm={() => void a.runConfirm()}
      />
      <ConfirmDialog
        visible={confirmProps !== null}
        title={confirmProps?.title ?? ''}
        message={confirmProps?.message}
        confirmLabel={confirmProps?.confirmLabel ?? ''}
        busy={a.confirmBusy}
        error={a.confirmError}
        onCancel={a.cancelConfirm}
        onConfirm={() => void a.runConfirm()}
      />
      {nicknameSheet}
      <Toast message={toast.message} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.white,
  },
  flex: {
    flex: 1,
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
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: spacing.md,
    minWidth: size.backArrowWidth,
  },
  headerIcon: {
    width: communityLayout.headerIcon,
    height: communityLayout.headerIcon,
  },
  title: {
    ...typography.header,
    flex: 1,
    textAlign: 'center',
    color: colors.textPrimary,
  },
  content: {
    gap: spacing.lg,
    paddingHorizontal: spacing.screenPadding,
    paddingBottom: spacing.xl,
  },
  category: {
    ...typography.label,
    color: colors.primaryDark,
  },
  postTitle: {
    ...typography.header,
    color: colors.textPrimary,
  },
  author: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  authorMeta: {
    flex: 1,
    gap: spacing.badgePaddingY,
  },
  authorLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  nickname: {
    ...typography.cardTitle,
    flexShrink: 1,
    color: colors.textPrimary,
  },
  time: {
    ...typography.caption,
    color: colors.textMuted,
  },
  postContent: {
    ...typography.body,
    color: colors.textBody,
  },
  divider: {
    height: 1,
    backgroundColor: colors.line,
  },
  commentsHeading: {
    ...typography.title,
    color: colors.textPrimary,
  },
  commentsState: {
    alignItems: 'center',
    gap: spacing.lg,
    paddingVertical: spacing.xl,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.lg,
    paddingHorizontal: spacing.screenPadding,
  },
  message: {
    ...typography.body,
    color: colors.textMuted,
  },
});
