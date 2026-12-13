import { Image } from 'expo-image';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { Poll, PollChoice } from '@/api/polls';
import { Button } from '@/components';
import { colors, fontFamily, radius, spacing, typography } from '@/theme';
import { pollChoiceView, pollChoiceKeys, voteColors } from '@/features/vote/constants';
import { homeColors, homeLayout } from './constants';
import { formatVoteCount } from './format';

type Props = {
  poll: Poll | null;
  loading: boolean;
  // 조회 실패 문구 (poll 이 없을 때만 의미가 있다)
  error: string | null;
  // 홈에서는 투표하지 않는다 — 카드·블록을 누르면 /vote 로 이동
  onPress: () => void;
  onRetry: () => void;
};

const BLOCK_IMAGE = {
  a: require('../../../assets/home/vote-o.svg'),
  b: require('../../../assets/home/vote-x.svg'),
} as const;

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

// Figma: 오늘의 투표 4:276. 홈에서는 투표하지 않고 탭하면 /vote 로 이동한다.
// 투표 전에는 인원·비율을 숨기고, 투표 후에는 내 선택 강조 + 서버 percent(그대로)를 블록에 보여 준다.
export function VoteSection({ poll, loading, error, onPress, onRetry }: Props) {
  let body: React.ReactElement;
  if (!poll && loading) {
    body = (
      <View style={styles.card} accessibilityLabel="오늘의 투표를 불러오는 중">
        <View style={[styles.skeleton, styles.skeletonQuestion]} />
        <View style={[styles.skeleton, styles.skeletonCount]} />
        <View style={styles.choices}>
          <View style={[styles.skeleton, styles.skeletonOption, { width: homeLayout.voteChoiceWidth }]} />
          <View style={[styles.skeleton, styles.skeletonOption, { width: homeLayout.voteChoiceWidth }]} />
        </View>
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
    const results = poll.myChoice !== null ? poll.results : null;
    body = (
      <Pressable accessibilityRole="button" onPress={onPress} style={styles.card}>
        <View style={styles.textBlock}>
          <Text style={styles.question}>{poll.question}</Text>
          {results && (
            <Text style={styles.count}>{`${formatVoteCount(poll.totalVotes)}명이 투표했어요!`}</Text>
          )}
        </View>
        <View style={styles.choices}>
          {pollChoiceKeys.map((key: PollChoice) => {
            const mine = poll.myChoice === key;
            const isYes = key === 'a';
            return (
              <View
                key={key}
                accessibilityLabel={pollChoiceView[key].label}
                style={[
                  styles.choice,
                  results && !mine && styles.choiceDim,
                  mine && { borderColor: isYes ? voteColors.yesText : voteColors.noText },
                ]}
              >
                <Image source={BLOCK_IMAGE[key]} style={styles.choiceImage} />
                {results && (
                  <Text style={[styles.percent, { color: isYes ? voteColors.yesText : voteColors.noText }]}>
                    {`${results[key].percent}%`}
                  </Text>
                )}
              </View>
            );
          })}
        </View>
      </Pressable>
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
  choices: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: homeLayout.voteChoiceGap,
  },
  choice: {
    width: homeLayout.voteChoiceWidth,
    height: homeLayout.voteChoiceHeight,
    borderRadius: homeLayout.voteCardRadius,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  choiceDim: {
    opacity: 0.45,
  },
  choiceImage: {
    ...StyleSheet.absoluteFill,
  },
  percent: {
    ...typography.action,
    fontFamily: fontFamily.semiBold,
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: spacing.md,
    textAlign: 'center',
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
    height: homeLayout.voteChoiceHeight,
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
