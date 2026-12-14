import { Image } from 'expo-image';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import type { Supervisor } from '@/api';
import { Button } from '@/components';
import { colors, radius, spacing, typography } from '@/theme';
import { CODE_AXES, RESULT_DUCKS, resultLayout, supervisorColors } from './constants';

type Props = {
  supervisor: Supervisor;
  onDone: () => void;
};

const isDuckKey = (key: string | null): key is keyof typeof RESULT_DUCKS =>
  key !== null && Object.prototype.hasOwnProperty.call(RESULT_DUCKS, key);

// 등록 결과: 유형 이름, 코드, 오리, 성향(traits). 서버가 준 값을 그대로 보여준다
export function ResultView({ supervisor, onDone }: Props) {
  // 코드 4축(D/I, C/A, R/P, T/W)만 남긴다. 비어 있으면 안내를 숨긴다
  const needsCheck = supervisor.needsCheck.filter((axis) =>
    (CODE_AXES as readonly string[]).includes(axis),
  );
  const duck = isDuckKey(supervisor.typeKey) ? RESULT_DUCKS[supervisor.typeKey] : null;

  return (
    <>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.caption}>{`${supervisor.nickname}님의 유형`}</Text>
        <Text style={styles.typeName}>{supervisor.typeName ?? supervisor.code}</Text>
        <View style={styles.code}>
          <Text style={styles.codeText}>{supervisor.code}</Text>
        </View>

        {duck && (
          <View style={styles.duckArea}>
            <View style={styles.blob} />
            <Image source={duck} style={styles.duck} contentFit="contain" />
          </View>
        )}

        {supervisor.traits.length > 0 && (
          <View style={styles.card}>
            <Text style={styles.sectionLabel}>이런 성향이에요</Text>
            {supervisor.traits.map((trait, index) => (
              <Text key={index} style={styles.body}>{`• ${trait}`}</Text>
            ))}
          </View>
        )}

        {needsCheck.length > 0 && (
          <View style={styles.notice}>
            <View style={styles.infoIcon}>
              <Text style={styles.infoMark}>i</Text>
            </View>
            <Text style={styles.noticeText}>답변이 일관되지 않아 결과가 부정확할 수 있어요</Text>
          </View>
        )}
      </ScrollView>

      <View style={styles.footer}>
        <Button title="다음" onPress={onDone} />
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  content: {
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.screenPadding,
    paddingBottom: spacing.xl,
  },
  caption: {
    ...typography.body,
    color: colors.textMuted,
  },
  typeName: {
    ...typography.stepTitle,
    color: colors.primary,
  },
  code: {
    paddingHorizontal: spacing.answerInset,
    paddingVertical: spacing.badgePaddingY,
    borderRadius: radius.circle,
    backgroundColor: colors.surfaceSelected,
  },
  codeText: {
    ...typography.action,
    color: colors.primary,
  },
  duckArea: {
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    height: resultLayout.blobSize,
    marginVertical: spacing.lg,
  },
  blob: {
    position: 'absolute',
    width: resultLayout.blobSize,
    height: resultLayout.blobSize,
    borderRadius: radius.circle,
    backgroundColor: supervisorColors.resultBlob,
  },
  duck: {
    width: resultLayout.duckWidth,
    height: resultLayout.duckHeight,
  },
  card: {
    alignSelf: 'stretch',
    gap: spacing.sm,
    padding: spacing.lg,
    borderRadius: radius.card,
    backgroundColor: colors.surface,
  },
  sectionLabel: {
    ...typography.sectionLabel,
    color: colors.textPrimary,
  },
  body: {
    ...typography.answerBody,
    color: colors.textBody,
  },
  notice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  infoIcon: {
    width: resultLayout.infoIcon,
    height: resultLayout.infoIcon,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.circle,
    borderWidth: 1,
    borderColor: colors.textMuted,
  },
  infoMark: {
    ...typography.stepNumber,
    fontSize: 9,
    lineHeight: 12,
    color: colors.textMuted,
  },
  noticeText: {
    ...typography.caption,
    color: colors.textMuted,
  },
  footer: {
    paddingHorizontal: spacing.screenPadding,
    paddingBottom: spacing.lg,
  },
});
