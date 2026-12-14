import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { getPersonaQuestions } from '@/api';
import type { PersonaMode } from '@/api';
import { colors, fontFamily, radius, spacing, typography } from '@/theme';
import { Scaffold } from './Scaffold';

// 임시 UI(디자인 미확정): 등록 방식 선택. 디자인이 확정되면 교체한다.
// 문항 수는 서버 질문지 응답 길이를 쓰고, 못 가져오면 숫자를 생략한다. 소요 시간("약 N분")은 임시 문구다.
const OPTIONS: { mode: PersonaMode; title: string; time: string }[] = [
  { mode: 'quick', title: '빠른 등록', time: '약 2분' },
  { mode: 'full', title: '자세한 등록', time: '약 5분' },
];

function useQuestionCounts() {
  const [counts, setCounts] = useState<Partial<Record<PersonaMode, number>>>({});
  useEffect(() => {
    let alive = true;
    for (const { mode } of OPTIONS) {
      getPersonaQuestions(mode)
        .then((list) => {
          if (alive) setCounts((prev) => ({ ...prev, [mode]: list.length }));
        })
        .catch(() => {
          // 실패하면 문구에서 숫자만 생략한다
        });
    }
    return () => {
      alive = false;
    };
  }, []);
  return counts;
}

export function SupervisorModeScreen() {
  const counts = useQuestionCounts();

  return (
    <Scaffold title="상사 등록">
      <View style={styles.content}>
        <Text style={styles.heading}>어떻게 등록할까요?</Text>
        <View style={styles.cards}>
          {OPTIONS.map(({ mode, title, time }) => {
            const count = counts[mode];
            const detail = count !== undefined ? `${count}문항 · ${time}` : time;
            return (
              <Pressable
                key={mode}
                accessibilityRole="button"
                onPress={() => router.push({ pathname: '/supervisor-setup', params: { mode } })}
                style={styles.card}
              >
                <Text style={styles.cardTitle}>{title}</Text>
                <Text style={styles.cardDetail}>{detail}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>
    </Scaffold>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.xl,
    paddingHorizontal: spacing.screenPadding,
  },
  heading: {
    ...typography.stepTitle,
    color: colors.textPrimary,
  },
  cards: {
    gap: spacing.md,
  },
  card: {
    gap: spacing.xs,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xl,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.white,
  },
  cardTitle: {
    ...typography.title,
    fontFamily: fontFamily.semiBold,
    color: colors.primaryDark,
  },
  cardDetail: {
    ...typography.body,
    color: colors.textMuted,
  },
});
