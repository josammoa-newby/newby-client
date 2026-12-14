import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, fontFamily, radius, spacing, typography } from '@/theme';
import { Avatar } from './Avatar';
import { COMMUNITY_TEXT, WRITE_TEXT, communityLayout } from './constants';
import { LevelBadge } from './LevelBadge';
import type { CommunityComment, CommunityReply } from './types';
import { formatRelativeTime } from './utils';

const CHECK_BOX = 12;

type Handlers = {
  onToggleHelpful: (comment: CommunityReply) => void;
  onReply: (parent: CommunityComment) => void;
  onDelete: (comment: CommunityComment | CommunityReply) => void;
  onAccept: (commentId: string) => void;
};

type BodyProps = Handlers & {
  comment: CommunityReply;
  // 답글이면 부모 최상위 댓글, 최상위면 자기 자신. "답글" 버튼의 대상
  parent: CommunityComment;
  // 최상위 댓글에만 채택 버튼을 보여 준다
  top?: CommunityComment;
  postIsMine: boolean;
  // 이미 채택된 답변이 있는 글. 채택은 한 번뿐이라(변경 불가) 이때는 채택 버튼을 모두 숨긴다
  postHasAccepted: boolean;
  reply?: boolean;
};

function Action({
  label,
  onPress,
  active = false,
  disabled = false,
}: {
  label: string;
  onPress?: () => void;
  active?: boolean;
  disabled?: boolean;
}) {
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ disabled }} disabled={disabled} hitSlop={6} onPress={onPress}>
      <Text style={[styles.action, active && styles.actionActive, disabled && styles.actionDisabled]}>{label}</Text>
    </Pressable>
  );
}

function CommentBody({ comment, parent, top, postIsMine, postHasAccepted, reply = false, ...handlers }: BodyProps) {
  // 글쓴이가 남이 쓴 최상위 댓글을 채택할 수 있다. 채택 후에는 해제·교체할 수 없다
  const canAccept = postIsMine && top && !comment.isMine && !postHasAccepted;
  return (
    <View style={[styles.row, reply && styles.reply]}>
      <Avatar nickname={comment.author.nickname} small />
      <View style={styles.main}>
        <View style={styles.head}>
          <Text numberOfLines={1} style={styles.nickname}>
            {comment.author.nickname}
          </Text>
          <LevelBadge level={comment.author.level} />
          <Text style={styles.time}>{formatRelativeTime(comment.createdAt)}</Text>
        </View>
        <Text style={styles.content}>{comment.content}</Text>
        <View style={styles.actions}>
          <Action
            label={`${COMMUNITY_TEXT.helpful} ${comment.helpfulCount}`}
            active={comment.helpfulMine}
            disabled={comment.isMine}
            onPress={() => handlers.onToggleHelpful(comment)}
          />
          <Action label={WRITE_TEXT.reply} onPress={() => handlers.onReply(parent)} />
          {canAccept && <Action label={WRITE_TEXT.accept} active onPress={() => handlers.onAccept(comment.id)} />}
          {comment.isMine && <Action label={WRITE_TEXT.delete} onPress={() => handlers.onDelete(comment)} />}
        </View>
      </View>
    </View>
  );
}

type Props = Handlers & {
  comment: CommunityComment;
  // 채택 라벨에 쓰는 글쓴이 닉네임
  postAuthorNickname: string;
  postIsMine: boolean;
  postHasAccepted: boolean;
};

// 작은 체크 표시 (이미지 에셋이 없어 View 로 그림). 겹친 두 개의 체크가 채택 라벨 앞에 붙는다
function CheckMark({ offset = 0 }: { offset?: number }) {
  return <View style={[styles.check, { left: offset }]} />;
}

// 최상위 댓글 + 들여쓴 답글. 채택된 댓글은 위에 "{글쓴이}님이 채택한 답변" 라벨(체크 아이콘 칩)을 두고,
// 본문과 답글을 주황 테두리 카드로 감싼다. (답글은 이미지에 없어 기존처럼 같은 항목 안에 둔다)
export function CommentItem({ comment, postAuthorNickname, postIsMine, postHasAccepted, ...handlers }: Props) {
  const content = (
    <>
      <CommentBody comment={comment} parent={comment} top={comment} postIsMine={postIsMine} postHasAccepted={postHasAccepted} {...handlers} />
      {comment.replyCount > 0 && <Text style={styles.replyCount}>{`${WRITE_TEXT.replyCount} ${comment.replyCount}`}</Text>}
      {comment.replies.map((reply) => (
        <CommentBody key={reply.id} comment={reply} parent={comment} postIsMine={postIsMine} postHasAccepted={postHasAccepted} reply {...handlers} />
      ))}
    </>
  );

  if (!comment.isAccepted) return <View style={styles.item}>{content}</View>;

  return (
    <View style={styles.acceptedItem}>
      <View style={styles.acceptedLabel}>
        <View style={styles.checkIcon}>
          <CheckMark />
          <CheckMark offset={4} />
        </View>
        <Text style={styles.acceptedText}>{`${postAuthorNickname}님이 채택한 답변`}</Text>
      </View>
      <View style={styles.acceptedCard}>{content}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  item: {
    gap: spacing.md,
    paddingVertical: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  acceptedItem: {
    gap: spacing.sm,
    paddingVertical: spacing.lg,
  },
  acceptedLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.badgePaddingY,
    borderRadius: spacing.sm,
    backgroundColor: colors.surfaceSelected,
  },
  acceptedText: {
    ...typography.label,
    fontFamily: fontFamily.semiBold,
    color: colors.primaryDark,
  },
  acceptedCard: {
    gap: spacing.md,
    padding: spacing.cardPaddingY,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  checkIcon: {
    width: CHECK_BOX + 4,
    height: CHECK_BOX,
  },
  // 체크 한 개: 왼쪽·아래 테두리를 회전
  check: {
    position: 'absolute',
    top: 1,
    width: CHECK_BOX * 0.55,
    height: CHECK_BOX * 0.9,
    borderRightWidth: 1.5,
    borderBottomWidth: 1.5,
    borderColor: colors.primaryDark,
    transform: [{ rotate: '45deg' }, { translateX: 2 }, { translateY: -2 }],
  },
  row: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  reply: {
    marginLeft: communityLayout.replyIndent,
  },
  main: {
    flex: 1,
    gap: spacing.xs,
  },
  head: {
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
  content: {
    ...typography.body,
    color: colors.textBody,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.lg,
  },
  action: {
    ...typography.caption,
    color: colors.textMuted,
  },
  actionActive: {
    color: colors.primaryDark,
  },
  actionDisabled: {
    color: colors.placeholder,
  },
  replyCount: {
    ...typography.caption,
    marginLeft: communityLayout.replyIndent,
    color: colors.textLabel,
  },
});
