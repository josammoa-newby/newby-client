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
  const needsCheck = (supervisor.needsCheck ?? []).filter((axis) =>
    (CODE_AXES as readonly string[]).includes(axis),
  );
  // 응답에서 빠졌을 때를 대비해 traits 도 빈 배열로 본다
  const traits = supervisor.traits ?? [];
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
            <Image
              source={require('../../../assets/supervisor/result-blob.png')}
              style={styles.blob}
              contentFit="fill"
            />
            <Image source={duck} style={styles.duck} contentFit="contain" />
          </View>
        )}

        {traits.length > 0 && (
          <View style={[styles.card, !duck && styles.cardNoDuck]}>
            <Text style={styles.sectionLabel}>이런 성향이에요</Text>
            <View style={styles.bullets}>
              {traits.map((trait, index) => (
                <View key={index} style={styles.bulletRow}>
                  <View style={styles.dotBox}>
                    <View style={styles.dot} />
                  </View>
                  <Text style={styles.body}>{trait}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {needsCheck.length > 0 && (
          <View style={styles.notice}>
            <View style={styles.infoIcon}>
              <Text style={styles.infoMark}>!</Text>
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
    paddingTop: resultLayout.contentTop,
    paddingHorizontal: spacing.screenPadding,
    paddingBottom: spacing.xl,
  },
  caption: {
    ...typography.body,
    color: colors.textMuted,
  },
  typeName: {
    ...typography.aiHeadline,
    fontSize: 28,
    lineHeight: 38,
    marginTop: resultLayout.captionGap,
    color: colors.primaryDark,
  },
  code: {
    justifyContent: 'center',
    height: resultLayout.chipHeight,
    marginTop: resultLayout.chipGap,
    paddingHorizontal: resultLayout.chipPaddingX,
    borderRadius: radius.button,
    backgroundColor: supervisorColors.resultTint,
  },
  codeText: {
    ...typography.action,
    color: colors.primaryDark,
  },
  duckArea: {
    width: resultLayout.duckWidth,
    height: resultLayout.duckHeight,
    marginTop: resultLayout.duckGap,
  },
  blob: {
    position: 'absolute',
    left: resultLayout.blobLeft,
    top: resultLayout.blobTop,
    width: resultLayout.blobWidth,
    height: resultLayout.blobHeight,
  },
  duck: {
    width: resultLayout.duckWidth,
    height: resultLayout.duckHeight,
  },
  card: {
    alignSelf: 'stretch',
    marginTop: resultLayout.cardGap,
    paddingHorizontal: resultLayout.cardPaddingX,
    paddingTop: resultLayout.cardPaddingTop,
    paddingBottom: resultLayout.cardPaddingBottom,
    borderRadius: radius.aiCard,
    backgroundColor: colors.surface,
  },
  cardNoDuck: {
    marginTop: resultLayout.chipGap,
  },
  sectionLabel: {
    ...typography.action,
    lineHeight: 20,
    color: colors.textPrimary,
  },
  bullets: {
    gap: resultLayout.bulletGap,
    marginTop: resultLayout.cardTitleGap,
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dotBox: {
    width: resultLayout.bulletDotWidth,
    marginRight: resultLayout.bulletDotGap,
    alignItems: 'center',
  },
  dot: {
    width: resultLayout.bulletDot,
    height: resultLayout.bulletDot,
    borderRadius: radius.circle,
    backgroundColor: colors.textLabel,
  },
  body: {
    ...typography.checkLabel,
    lineHeight: 20,
    flexShrink: 1,
    color: colors.textLabel,
  },
  notice: {
    alignSelf: 'stretch',
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: resultLayout.noticeGap,
  },
  infoIcon: {
    width: resultLayout.noticeIcon,
    height: resultLayout.noticeIcon,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: resultLayout.noticeIconGap,
    borderRadius: radius.circle,
    borderWidth: 1.5,
    borderColor: colors.textMuted,
  },
  infoMark: {
    ...typography.stepNumber,
    fontSize: 9,
    lineHeight: 11,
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
