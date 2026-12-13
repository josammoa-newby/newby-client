import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { PollChoice } from '@/api/polls';
import { useToast } from '@/features/community/useToast';
import { Toast } from '@/features/diary/write/Toast';
import { useTodayPoll } from '@/features/home/useTodayPoll';
import { colors, fontFamily, spacing, typography } from '@/theme';
import { ChoiceCard } from './ChoiceCard';
import { pollChoiceKeys, pollChoiceView, voteLayout } from './constants';
import { ResultCard } from './ResultCard';
import { formatMonthDay } from './utils';
import { VoteButton } from './VoteButton';
import { VoteHeader } from './VoteHeader';
import { VoteError, VoteLoading } from './VoteStatus';
import { VoteTitle } from './VoteTitle';

// Figma: 퀴즈 17:1420(선택 전) · 17:1447(선택 후) · 17:1475(결과) — 한 라우트 안에서 선택 ↔ 결과를 전환한다.
// 데이터는 홈과 같은 useTodayPoll(GET/PUT /api/polls/today). 포커스·foreground 복귀 때 조용히 다시 불러와
// 자정을 넘기면 새 질문(myChoice null)으로 바뀌어 자연스럽게 선택 모드가 된다.
export function VoteScreen() {
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const { poll, loading, error, voting, vote, retry } = useTodayPoll({ showToast: toast.show });
  const [selected, setSelected] = useState<PollChoice | null>(null);
  // 결과 화면에서 "투표 바꾸기"를 눌러 다시 선택 모드가 된 상태
  const [changing, setChanging] = useState(false);

  // 다른 날의 질문으로 바뀌면 선택/변경 상태를 초기화한다
  const pollId = poll?.id;
  useEffect(() => {
    setSelected(null);
    setChanging(false);
  }, [pollId]);

  const handleClose = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/home');
  };

  const header = (
    <VoteHeader
      onClosePress={handleClose}
      onSearchPress={() => {
        // TODO: 검색·알림 화면이 아직 없음 — 화면 생기면 연결
      }}
      onNotificationPress={() => {}}
    />
  );

  if (!poll) {
    return (
      <View style={[styles.container, { paddingTop: insets.top }]}>
        {header}
        {loading && !error ? (
          <VoteLoading />
        ) : (
          <VoteError message="투표를 불러오지 못했어요" onRetry={() => void retry()} />
        )}
      </View>
    );
  }

  const myChoice = poll.myChoice;
  const showResult = myChoice !== null && poll.results !== null && !changing;

  if (showResult) {
    return (
      <View style={[styles.container, styles.resultBg, { paddingTop: insets.top }]}>
        {header}
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.content,
            { paddingBottom: Math.max(insets.bottom, spacing.xl) },
          ]}
        >
          <View style={styles.resultTop}>
            <VoteTitle />
            {/* 결과 모드가 다시 마운트될 때마다 물결 애니메이션이 처음부터 재생된다 */}
            <ResultCard poll={poll} />
          </View>
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              setSelected(myChoice);
              setChanging(true);
            }}
            style={styles.changeLink}
          >
            <Text style={styles.changeText}>투표 바꾸기</Text>
          </Pressable>
          {/* "다른 사람 의견 보기" 섹션은 이번 범위에서 숨김 (CommentCard 는 남겨 둠) */}
        </ScrollView>
        <Toast message={toast.message} />
      </View>
    );
  }

  const current = selected ?? myChoice;
  // 바꾸는 중에는 현재 선택과 같으면 비활성
  const canSubmit = current !== null && current !== myChoice;

  const handleSubmit = async () => {
    if (!current || !canSubmit || voting) return;
    const ok = await vote(current);
    if (ok) {
      setChanging(false);
      setSelected(null);
    }
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {header}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        <VoteTitle />
        <Text style={styles.date}>{`${formatMonthDay(poll.date)} 질문`}</Text>
        <Text style={styles.question}>{poll.question}</Text>
        <View style={styles.cards}>
          {pollChoiceKeys.map((key) => (
            <ChoiceCard
              key={key}
              choice={pollChoiceView[key].choice}
              label={pollChoiceView[key].label}
              selected={current === key}
              disabled={voting}
              onPress={() => setSelected(key)}
            />
          ))}
        </View>
      </ScrollView>
      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, voteLayout.footerBottom) }]}>
        {/* 선택 전에는 회색 비활성, 선택하면 주황색 활성 */}
        <VoteButton
          title={myChoice === null ? '투표하기' : '변경하기'}
          enabled={canSubmit}
          loading={voting}
          onPress={() => void handleSubmit()}
        />
      </View>
      <Toast message={toast.message} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.white,
  },
  resultBg: {
    backgroundColor: colors.surface,
  },
  content: {
    paddingHorizontal: spacing.screenPadding,
    paddingTop: voteLayout.titleTop,
  },
  resultTop: {
    gap: voteLayout.resultCardGap,
  },
  date: {
    ...typography.question,
    fontFamily: fontFamily.medium,
    lineHeight: 26,
    marginTop: voteLayout.titleToDate,
    color: colors.textMuted,
  },
  question: {
    ...typography.completeTitle,
    marginTop: voteLayout.dateToQuestion,
    color: colors.textPrimary,
  },
  cards: {
    flexDirection: 'row',
    gap: voteLayout.cardGap,
    marginTop: voteLayout.questionToCards,
  },
  footer: {
    gap: spacing.sm,
    paddingTop: voteLayout.footerTop,
    paddingHorizontal: spacing.screenPadding,
  },
  changeLink: {
    alignSelf: 'center',
    marginTop: spacing.xl,
    padding: spacing.sm,
  },
  changeText: {
    ...typography.label,
    color: colors.textMuted,
    textDecorationLine: 'underline',
  },
});
