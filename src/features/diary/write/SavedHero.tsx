import { Image } from 'expo-image';
import { StyleSheet, Text, View } from 'react-native';

import type { AwardResult } from '@/api';
import { colors, spacing, typography } from '@/theme';
import { formatLevelTitle, formatXp } from '../utils';
import { writeLayout, writeText } from './constants';

type Props = {
  // 이번 저장으로 받은 경험치. null 이면 XP 줄과 레벨 업 문구를 숨긴다 (그날 두 번째 일기, 수정 등)
  reward: AwardResult | null;
  title: string; // '일기가 저장됐어요'
};

// 저장 완료 화면 윗부분: 마스코트 → +N XP → 저장 문구 → (레벨 업). 경험치는 서버 응답 값만 쓴다
export function SavedHero({ reward, title }: Props) {
  const gained = reward && reward.gainedXp > 0 ? reward : null;
  return (
    <View style={styles.hero}>
      <Image
        source={require('../../../../assets/diary/banner-mascot-calendar.png')}
        contentFit="contain"
        style={styles.mascot}
      />
      {gained && <Text style={styles.xp}>{formatXp(gained.gainedXp)}</Text>}
      <Text style={styles.title}>{title}</Text>
      {gained?.leveledUp && (
        <Text style={styles.levelUp}>{`레벨 업! ${formatLevelTitle(gained.stats)}`}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  hero: {
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.screenPadding,
  },
  mascot: {
    width: writeLayout.savedMascot,
    height: writeLayout.savedMascot,
  },
  xp: {
    ...writeText.savedXp,
    color: colors.primary,
  },
  title: {
    ...typography.completeTitle,
    color: colors.textPrimary,
  },
  levelUp: {
    ...typography.action,
    color: colors.textBody,
  },
});
