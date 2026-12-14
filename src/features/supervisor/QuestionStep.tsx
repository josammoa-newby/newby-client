import { Pressable, StyleSheet, Text, View } from 'react-native';

import { isSituationQuestion } from '@/api';
import type { PersonaAnswer, PersonaQuestion } from '@/api';
import { colors, fontFamily, radius, spacing, typography } from '@/theme';
import { LIKERT_SERVER_VALUES, likertIndexOf, supervisorLayout } from './constants';
import { LikertSlider } from './LikertSlider';

type Props = {
  question: PersonaQuestion;
  value: PersonaAnswer | undefined;
  onChange: (value: PersonaAnswer) => void;
};

// 문항 하나. 리커트는 4점 슬라이더(서버 값 1·2·4·5), 상황형은 4지선다 카드
export function QuestionStep({ question, value, onChange }: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.question}>{question.text}</Text>
      {isSituationQuestion(question) ? (
        <View style={styles.options}>
          {question.options.map((option) => {
            const selected = value === option.key;
            return (
              <Pressable
                key={option.key}
                accessibilityRole="radio"
                accessibilityState={{ selected }}
                onPress={() => onChange(option.key)}
                style={[styles.option, selected && styles.optionSelected]}
              >
                <Text style={styles.optionText}>{option.text}</Text>
              </Pressable>
            );
          })}
        </View>
      ) : (
        <View style={styles.sliderArea}>
          {/* 저장된 값이 3(중립)이면 선택 없음으로 취급한다 */}
          <LikertSlider
            index={likertIndexOf(value)}
            onChange={(i) => onChange(LIKERT_SERVER_VALUES[i])}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    gap: spacing.xl,
  },
  question: {
    ...typography.completeTitle,
    color: colors.textPrimary,
  },
  // 남은 영역의 가운데에 슬라이더를 둔다
  sliderArea: {
    flex: 1,
    justifyContent: 'center',
    paddingBottom: spacing.xl,
  },
  options: {
    gap: spacing.md,
  },
  option: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: supervisorLayout.optionCardHeight,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.cardPaddingY,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.white,
  },
  optionSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.surfaceSelected,
  },
  optionText: {
    ...typography.body,
    fontFamily: fontFamily.medium,
    textAlign: 'center',
    color: colors.textBody,
  },
});
