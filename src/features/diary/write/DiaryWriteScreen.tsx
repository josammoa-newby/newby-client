import { Image } from 'expo-image';
import { router } from 'expo-router';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components';
import { colors, opacity, radius, size, spacing, typography } from '@/theme';
import { DiaryError, DiaryLoading } from '../DiaryStatus';
import { AnalysisCard } from './AnalysisCard';
import { todayKst } from '../calendarAdapter';
import { diaryColors } from '../constants';
import { formatDateLabel } from '../utils';
import {
  DIARY_XP_REWARD,
  MAX_CONTENT_LENGTH,
  MAX_TITLE_LENGTH,
  MIN_ANALYZE_LENGTH,
  writeLayout,
  writeText,
} from './constants';
import { MoodChips } from './MoodChips';
import { SavedHero } from './SavedHero';
import { Toast } from './Toast';
import { useDiaryWrite } from './useDiaryWrite';

const close = () => {
  if (router.canGoBack()) router.back();
  else router.replace('/diary');
};

// 일기 작성 → 저장 → AI 분석 결과. Figma 디자인이 없는 임시 UI (색·간격은 일기 화면 스타일을 따름)
// editId 가 있으면 그 일기를 수정하는 모드 (날짜는 수정할 수 없다)
export function DiaryWriteScreen({ editId }: { editId?: string }) {
  const insets = useSafeAreaInsets();
  const w = useDiaryWrite(editId);
  const savedLabel = w.isEdit ? '일기가 수정됐어요' : '일기가 저장됐어요';
  const empty = w.trimmedLength === 0;
  const tooShort = !empty && w.trimmedLength < MIN_ANALYZE_LENGTH;
  // 오늘 첫 일기일 때만 경험치 칩을 보여 준다 (수정 모드·조회 전/실패는 숨김)
  const showXpChip = !w.isEdit && w.todayHasDiary === false;

  let body: React.ReactNode;
  if (w.loadState === 'loading') {
    body = <DiaryLoading />;
  } else if (w.loadState === 'error') {
    body = <DiaryError message={w.loadError ?? ''} onRetry={w.reloadOriginal} />;
  } else if (w.phase === 'analyzing') {
    body = <DiaryLoading message="AI가 일기를 읽고 있어요" />;
  } else if (w.phase === 'result' && w.analysis) {
    body = (
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <SavedHero reward={w.reward} title={savedLabel} />
        <Text style={styles.heading}>오늘의 일기 분석</Text>
        <AnalysisCard analysis={w.analysis} />
        <Button title="확인" onPress={close} />
      </ScrollView>
    );
  } else if (w.phase === 'analyzeFailed') {
    body = (
      <View style={styles.centered}>
        <SavedHero reward={w.reward} title={savedLabel} />
        <Text style={styles.message}>분석은 다시 시도할 수 있어요</Text>
        {w.error && <Text style={styles.caption}>{w.error}</Text>}
        <Button title="분석 다시 시도" onPress={w.retryAnalyze} />
        <Pressable accessibilityRole="button" hitSlop={8} onPress={close}>
          <Text style={styles.later}>나중에 할게요</Text>
        </Pressable>
      </View>
    );
  } else if (w.phase === 'tooShort') {
    body = (
      <View style={styles.centered}>
        <SavedHero reward={w.reward} title={savedLabel} />
        <Text style={styles.caption}>{`${MIN_ANALYZE_LENGTH}자 이상 쓰면 AI 분석을 받을 수 있어요`}</Text>
        <Button title="확인" onPress={close} />
      </View>
    );
  } else {
    const saving = w.phase === 'saving';
    body = (
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {!w.isEdit && <Text style={styles.date}>{formatDateLabel(todayKst())}</Text>}

          <View style={styles.section}>
            <Text style={styles.question}>오늘의 하루는 어땠나요?</Text>
            <MoodChips value={w.mood} onChange={w.setMood} />
          </View>

          <View style={styles.section}>
            <Text style={styles.label}>제목</Text>
            <TextInput
              editable={!saving}
              value={w.title}
              onChangeText={w.setTitle}
              maxLength={MAX_TITLE_LENGTH}
              placeholder="제목을 입력해 주세요"
              placeholderTextColor={colors.placeholder}
              returnKeyType="next"
              style={styles.titleInput}
            />
          </View>

          <View style={styles.section}>
            <Text style={styles.label}>무슨 일이 있었나요?</Text>
            <View style={styles.inputBox}>
              <TextInput
                multiline
                editable={!saving}
                value={w.content}
                onChangeText={w.setContent}
                maxLength={MAX_CONTENT_LENGTH}
                placeholder="오늘 있었던 일을 자유롭게 적어 보세요"
                placeholderTextColor={colors.placeholder}
                textAlignVertical="top"
                style={styles.input}
              />
              <Text style={styles.counter}>{`${w.content.length}/${MAX_CONTENT_LENGTH}`}</Text>
            </View>
            {tooShort && (
              <Text style={styles.caption}>{`${MIN_ANALYZE_LENGTH}자 이상 쓰면 AI 분석을 받을 수 있어요`}</Text>
            )}
          </View>

          <View style={styles.notice}>
            <Image source={require('../../../../assets/mood-normal.png')} contentFit="contain" style={styles.noticeIcon} />
            <Text style={styles.noticeText}>
              저장하면 뉴비 AI가 <Text style={styles.noticeBold}>반복되는 실수 패턴</Text>을 찾아 내일의 미션으로 추천해
              드려요. AI 분석은 참고용이에요.
            </Text>
          </View>

          {w.error && <Text style={styles.error}>{w.error}</Text>}
          <View>
            <Button
              title={w.isEdit ? '수정 완료' : '기록 완료'}
              loading={saving}
              onPress={empty ? undefined : () => void w.save().then((outcome) => outcome === 'unchanged' && close())}
              style={empty ? styles.disabled : undefined}
            />
            {showXpChip && (
              <View pointerEvents="none" style={styles.xpChip}>
                <Text style={styles.xpChipText}>{`+${DIARY_XP_REWARD}xp`}</Text>
              </View>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <View style={styles.header}>
        <View style={[styles.headerSide, styles.headerLeft]}>
          <Pressable accessibilityRole="button" accessibilityLabel="뒤로가기" hitSlop={16} onPress={close}>
            <Image source={require('../../../../assets/signup/back-arrow.svg')} style={styles.back} />
          </Pressable>
        </View>
        <Text style={styles.title}>{w.isEdit ? '일기 수정' : '일기 쓰기'}</Text>
        <View style={[styles.headerSide, styles.headerRight]}>
          {!w.isEdit && w.phase === 'write' && (
            <Pressable accessibilityRole="button" hitSlop={8} onPress={() => void w.saveDraft()}>
              <Text style={styles.draftText}>임시저장</Text>
            </Pressable>
          )}
        </View>
      </View>
      {body}
      <Toast message={w.toast} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.white,
  },
  flex: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.screenPadding,
    paddingVertical: spacing.lg,
  },
  headerSide: {
    width: writeLayout.headerSide,
  },
  headerLeft: {
    alignItems: 'flex-start',
  },
  headerRight: {
    alignItems: 'flex-end',
  },
  back: {
    width: size.backArrowWidth,
    height: size.backArrowHeight,
  },
  title: {
    ...typography.header,
    flex: 1,
    textAlign: 'center',
    color: colors.textPrimary,
  },
  content: {
    gap: writeLayout.sectionGap,
    paddingHorizontal: spacing.screenPadding,
    paddingBottom: spacing.xl,
  },
  heading: {
    ...typography.stepTitle,
    color: colors.textPrimary,
  },
  inputBox: {
    minHeight: writeLayout.bodyMinHeight,
    padding: spacing.lg,
    borderRadius: radius.input,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.white,
  },
  input: {
    ...typography.body,
    flex: 1,
    minHeight: writeLayout.bodyMinHeight - spacing.lg * 4,
    color: colors.textPrimary,
  },
  counter: {
    ...typography.caption,
    alignSelf: 'flex-end',
    color: colors.textMuted,
  },
  section: {
    gap: spacing.sm,
  },
  date: {
    ...writeText.date,
    color: colors.textPrimary,
  },
  question: {
    ...writeText.question,
    color: colors.textLabel,
  },
  draftText: {
    ...typography.action,
    color: colors.textMuted,
  },
  titleInput: {
    ...typography.body,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radius.input,
    borderWidth: 1,
    borderColor: colors.line,
    color: colors.textPrimary,
  },
  notice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.input,
    backgroundColor: colors.surfaceSelected,
  },
  noticeIcon: {
    width: writeLayout.noticeIcon,
    height: writeLayout.noticeIcon,
  },
  noticeText: {
    ...typography.caption,
    flex: 1,
    color: colors.textBody,
  },
  noticeBold: {
    fontWeight: 'bold',
  },
  xpChip: {
    position: 'absolute',
    top: writeLayout.xpChipTop,
    right: writeLayout.xpChipRight,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.badgePaddingY,
    borderRadius: radius.circle,
    backgroundColor: diaryColors.chipBackground,
  },
  xpChipText: {
    ...typography.badge,
    color: colors.primary,
  },
  label: {
    ...typography.label,
    color: colors.textLabel,
  },
  caption: {
    ...typography.caption,
    textAlign: 'center',
    color: colors.textMuted,
  },
  error: {
    ...typography.caption,
    textAlign: 'center',
    color: colors.primaryDark,
  },
  disabled: {
    opacity: opacity.disabled,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.lg,
    paddingHorizontal: spacing.screenPadding,
  },
  message: {
    ...typography.body,
    textAlign: 'center',
    color: colors.textBody,
  },
  later: {
    ...typography.action,
    color: colors.textMuted,
  },
});
