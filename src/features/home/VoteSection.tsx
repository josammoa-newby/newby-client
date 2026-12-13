import { Image } from 'expo-image';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { Poll, PollChoice } from '@/api/polls';
import { Button } from '@/components';
import { colors, fontFamily, opacity, radius, spacing, typography } from '@/theme';
import { diaryColors } from '@/features/diary/constants';
import { homeColors, homeLayout } from './constants';
import { formatVoteCount } from './format';

type Props = {
  poll: Poll | null;
  loading: boolean;
  // 조회 실패 문구 (poll 이 없을 때만 의미가 있다)
  error: string | null;
  // 투표 요청 중이면 선택지를 잠근다
  voting: boolean;
  onVote: (choice: PollChoice) => void;
  onRetry: () => void;
};

// Figma: 투표 아이콘 4:278 — 상자(20x20) 위에 -31.73° 기울어진 표시(24x24 에셋)가 겹침
function VoteTitleIcon() {
  return (
    <View style={styles.titleIcon}>
      <Image source={require('../../../assets/home/vote-icon-box.svg')} style={styles.iconBox} />
      <View style={styles.iconMarkWrap}>
        <Image source={require('../../../assets/home/vote-icon-mark.svg')} style={styles.iconMark} />
      </View>
    </View>
  );
}

// Figma: 오늘의 투표 4:276 (카드 스타일). 선택지·결과는 서버 응답(GET/PUT /api/polls/today)을 그대로 보여 준다.
// 투표 전에는 결과 숫자·비율을 절대 보여 주지 않고, 투표 후에는 막대와 인원/퍼센트, 내 선택 강조를 보여 준다.
export function VoteSection({ poll, loading, error, voting, onVote, onRetry }: Props) {
  let body: React.ReactElement;
  if (!poll && loading) {
    // 불러오는 동안의 간단한 스켈레톤
    body = (
      <View style={styles.card} accessibilityLabel="오늘의 투표를 불러오는 중">
        <View style={[styles.skeleton, styles.skeletonQuestion]} />
        <View style={[styles.skeleton, styles.skeletonCount]} />
        <View style={[styles.skeleton, styles.skeletonOption]} />
        <View style={[styles.skeleton, styles.skeletonOption]} />
      </View>
    );
  } else if (!poll) {
    body = (
      <View style={[styles.card, styles.errorCard]}>
        <Text style={styles.errorText}>투표를 불러오지 못했어요</Text>
        {error && <Text style={styles.errorDetail}>{error}</Text>}
        <Button title="다시 시도" onPress={onRetry} style={styles.retry} />
      </View>
    );
  } else {
    const voted = poll.myChoice !== null && poll.results !== null;
    body = (
      <View style={styles.card}>
        <View style={styles.textBlock}>
          <Text style={styles.question}>{poll.question}</Text>
          <Text style={styles.count}>{`${formatVoteCount(poll.totalVotes)}명이 투표했어요!`}</Text>
        </View>
        <View style={styles.options}>
          {poll.options.map((option) => {
            const mine = poll.myChoice === option.key;
            const result = poll.results?.[option.key];
            return (
              <Pressable
                key={option.key}
                accessibilityRole="button"
                accessibilityState={{ selected: mine, disabled: voting }}
                disabled={voting}
                onPress={() => onVote(option.key)}
                style={[styles.option, mine && styles.optionMine, voting && styles.optionBusy]}
              >
                {voted && result && (
                  // 막대 너비는 서버 percent 그대로
                  <View
                    style={[
                      styles.bar,
                      { width: `${result.percent}%` },
                      mine ? styles.barMine : styles.barOther,
                    ]}
                  />
                )}
                <Text numberOfLines={2} style={[styles.optionText, mine && styles.optionTextMine]}>
                  {option.text}
                </Text>
                {voted && result && (
                  <Text style={styles.optionResult}>{`${formatVoteCount(result.count)}명 · ${result.percent}%`}</Text>
                )}
              </Pressable>
            );
          })}
        </View>
        {voted && <Text style={styles.hint}>다른 선택지를 누르면 바꿀 수 있어요</Text>}
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.titleRow}>
        <VoteTitleIcon />
        <Text style={styles.title}>오늘의 투표</Text>
      </View>
      {body}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: homeLayout.voteTop,
    marginHorizontal: spacing.screenPadding,
    gap: homeLayout.voteRowGap,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    height: 27,
    gap: spacing.md,
  },
  titleIcon: {
    width: 38,
    height: 27.529,
  },
  iconBox: {
    position: 'absolute',
    left: 18,
    top: 1,
    width: 20,
    height: 20,
  },
  // 27.529 정사각형 중앙의 20x20 영역을 회전시키고, 그 안에서 에셋(24x24)이 위 -2·왼쪽 -1 만큼 벗어나 있음 (가운데 정렬 대비 x +1)
  iconMarkWrap: {
    position: 'absolute',
    left: 0,
    top: 0,
    width: 27.529,
    height: 27.529,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconMark: {
    width: 24,
    height: 24,
    transform: [{ rotate: '-31.73deg' }, { translateX: 1 }],
  },
  title: {
    fontFamily: fontFamily.semiBold,
    fontSize: 20,
    lineHeight: 27,
    color: colors.textPrimary,
  },
  card: {
    gap: spacing.lg,
    padding: spacing.cardPaddingY,
    borderRadius: homeLayout.voteCardRadius,
    backgroundColor: colors.surface,
  },
  textBlock: {
    gap: 4,
  },
  question: {
    fontFamily: fontFamily.semiBold,
    fontSize: 16,
    lineHeight: 24,
    color: colors.textLabel,
  },
  count: {
    fontFamily: fontFamily.medium,
    fontSize: 14,
    lineHeight: 24,
    color: homeColors.voteCount,
  },
  options: {
    gap: spacing.sm,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    overflow: 'hidden',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
    borderRadius: radius.input,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.white,
  },
  optionMine: {
    borderColor: colors.primary,
  },
  optionBusy: {
    opacity: opacity.disabled,
  },
  // 결과 막대: 선택지 카드 뒤에 깔리는 채움
  bar: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
  },
  barMine: {
    backgroundColor: diaryColors.chipBackground,
  },
  barOther: {
    backgroundColor: colors.line,
  },
  optionText: {
    ...typography.action,
    flex: 1,
    color: colors.textPrimary,
  },
  optionTextMine: {
    color: colors.primaryDark,
  },
  optionResult: {
    ...typography.label,
    color: colors.textLabel,
  },
  hint: {
    ...typography.caption,
    color: colors.textMuted,
  },
  skeleton: {
    borderRadius: radius.chip,
    backgroundColor: colors.line,
  },
  skeletonQuestion: {
    height: 20,
    width: '80%',
  },
  skeletonCount: {
    height: 14,
    width: '40%',
  },
  skeletonOption: {
    height: 52,
  },
  errorCard: {
    alignItems: 'center',
  },
  errorText: {
    ...typography.action,
    color: colors.textLabel,
  },
  errorDetail: {
    ...typography.caption,
    color: colors.textMuted,
  },
  retry: {
    alignSelf: 'stretch',
  },
});
