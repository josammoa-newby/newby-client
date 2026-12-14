import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { getPersonaQuestions } from '@/api';
import type { PersonaMode } from '@/api';
import { Button } from '@/components';
import { colors, fontFamily, radius, spacing, typography } from '@/theme';
import { Scaffold } from './Scaffold';

// 등록 방식 선택. 카드를 누르면 선택만 바뀌고, "다음"을 눌러야 해당 모드의 등록 화면으로 이동한다.
// 문항 수는 서버 질문지 응답 길이를 쓰고, 못 가져오면 숫자를 생략한다.
const OPTIONS: {
  mode: PersonaMode;
  title: string;
  hint: string;
  image: number;
}[] = [
  {
    mode: 'quick',
    title: '빠른 등록',
    hint: '꼭 필요한 질문에만 답해요',
    image: require('../../../assets/supervisor/mode-quick.png'),
  },
  {
    mode: 'full',
    title: '자세한 등록',
    hint: '연락 습관이나 감정 표현까지 살펴봐요',
    image: require('../../../assets/supervisor/mode-full.png'),
  },
];

const CARD_HEIGHT = 245;
const TAIL = 8;
const TRANSITION_MS = 160;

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
          // 실패하면 문항 수 숫자만 생략한다
        });
    }
    return () => {
      alive = false;
    };
  }, []);
  return counts;
}

type CardProps = {
  title: string;
  image: number;
  count: number | undefined;
  selected: boolean;
  onPress: () => void;
};

function ModeCard({ title, image, count, selected, onPress }: CardProps) {
  const progress = useRef(new Animated.Value(selected ? 1 : 0)).current;
  useEffect(() => {
    Animated.timing(progress, { toValue: selected ? 1 : 0, duration: TRANSITION_MS, useNativeDriver: false }).start();
  }, [selected, progress]);

  const backgroundColor = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [colors.surface, colors.surfaceSelected],
  });
  const borderColor = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ['rgba(255,159,28,0)', colors.primary],
  });

  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityLabel={title}
      accessibilityState={{ selected }}
      onPress={onPress}
      style={styles.cardWrap}
    >
      <Animated.View style={[styles.card, { backgroundColor, borderColor }]}>
        <Text style={styles.cardTitle}>{title}</Text>
        <Text style={styles.cardCount}>{count !== undefined ? `${count}문항` : ' '}</Text>
        <Image source={image} contentFit="contain" style={styles.cardImage} />
      </Animated.View>
    </Pressable>
  );
}

export function SupervisorModeScreen() {
  const insets = useSafeAreaInsets();
  const counts = useQuestionCounts();
  const [selected, setSelected] = useState<PersonaMode>('quick');
  const current = OPTIONS.find((o) => o.mode === selected) ?? OPTIONS[0];
  // 말풍선 꼬리는 선택된 카드 쪽(왼쪽/오른쪽)을 가리킨다
  const alignEnd = selected === 'full';

  return (
    <Scaffold title="상사 등록">
      <View style={styles.header}>
        <Text style={styles.heading}>어떻게 등록할까요?</Text>
        <Text style={styles.description}>질문이 많을수록 상사의 성향을 더 자세히 알 수 있어요.</Text>
      </View>
      <View style={styles.body}>
        <View style={styles.cards}>
          {OPTIONS.map((option) => (
            <ModeCard
              key={option.mode}
              title={option.title}
              image={option.image}
              count={counts[option.mode]}
              selected={selected === option.mode}
              onPress={() => setSelected(option.mode)}
            />
          ))}
        </View>
        <View style={[styles.bubbleRow, alignEnd ? styles.bubbleEnd : styles.bubbleStart]}>
          <View style={[styles.tail, alignEnd ? styles.tailEnd : styles.tailStart]} />
          <View style={styles.bubble}>
            <Text style={styles.bubbleText}>{current.hint}</Text>
          </View>
        </View>
      </View>
      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, spacing.lg) }]}>
        <Button
          title="다음"
          onPress={() => router.push({ pathname: '/supervisor-setup', params: { mode: selected } })}
        />
      </View>
    </Scaffold>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: spacing.md,
    paddingHorizontal: spacing.screenPadding,
  },
  heading: {
    ...typography.stepTitle,
    color: colors.textPrimary,
  },
  description: {
    ...typography.body,
    color: colors.textMuted,
  },
  // 카드와 말풍선은 남은 영역의 세로 가운데에 둔다
  body: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: spacing.screenPadding,
  },
  cards: {
    flexDirection: 'row',
    gap: 12,
  },
  cardWrap: {
    flex: 1,
  },
  card: {
    height: CARD_HEIGHT,
    alignItems: 'center',
    paddingTop: 30,
    borderRadius: radius.aiCard,
    borderWidth: 1,
  },
  cardTitle: {
    ...typography.body,
    color: colors.textMuted,
  },
  cardCount: {
    fontFamily: fontFamily.bold,
    fontSize: 28,
    lineHeight: 40,
    marginTop: spacing.sm,
    color: colors.primaryDark,
  },
  cardImage: {
    width: 114,
    height: 99,
    marginTop: spacing.xl,
  },
  bubbleRow: {
    marginTop: spacing.md,
  },
  bubbleStart: {
    alignItems: 'flex-start',
  },
  bubbleEnd: {
    alignItems: 'flex-end',
  },
  tail: {
    width: 0,
    height: 0,
    marginHorizontal: spacing.lg,
    marginBottom: -1,
    borderLeftWidth: TAIL,
    borderRightWidth: TAIL,
    borderBottomWidth: TAIL,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderBottomColor: colors.primary,
  },
  tailStart: {
    alignSelf: 'flex-start',
  },
  tailEnd: {
    alignSelf: 'flex-end',
  },
  bubble: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radius.button,
    backgroundColor: colors.primary,
  },
  bubbleText: {
    ...typography.body,
    fontFamily: fontFamily.medium,
    color: colors.white,
  },
  footer: {
    paddingHorizontal: spacing.screenPadding,
  },
});
