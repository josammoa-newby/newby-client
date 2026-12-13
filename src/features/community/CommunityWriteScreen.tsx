import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  BackHandler,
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
import { DiaryError, DiaryLoading } from '@/features/diary/DiaryStatus';
import { CategoryChips } from './CategoryChips';
import { ConfirmDialog } from './ConfirmDialog';
import { COMMUNITY_LIMITS, COMMUNITY_TEXT, WRITE_TEXT, communityLayout } from './constants';
import { useCommunityWrite } from './useCommunityWrite';

const close = () => {
  if (router.canGoBack()) router.back();
  else router.replace('/community');
};

// 커뮤니티 글쓰기 / 수정 (디자인 없음: 일기 쓰기 화면의 구성을 따른 임시 UI). editId 가 있으면 수정 모드
export function CommunityWriteScreen({ editId }: { editId?: string }) {
  const insets = useSafeAreaInsets();
  const w = useCommunityWrite(editId);
  const [leaveOpen, setLeaveOpen] = useState(false);

  const handleBack = () => {
    if (w.dirty && !w.submitting) setLeaveOpen(true);
    else close();
  };

  // 안드로이드 뒤로 가기 버튼도 같은 확인을 거친다
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (w.dirty && !w.submitting) {
        setLeaveOpen(true);
        return true;
      }
      return false;
    });
    return () => sub.remove();
  }, [w.dirty, w.submitting]);

  let body: React.ReactElement;
  if (w.loadState === 'loading') {
    body = <DiaryLoading />;
  } else if (w.loadState === 'notFound') {
    body = (
      <View style={styles.centered}>
        <Text style={styles.message}>{COMMUNITY_TEXT.postNotFound}</Text>
        <Button title={COMMUNITY_TEXT.back} onPress={close} />
      </View>
    );
  } else if (w.loadState === 'error') {
    body = <DiaryError message={w.loadError ?? ''} onRetry={w.reloadOriginal} />;
  } else {
    body = (
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.section}>
            <Text style={styles.label}>{WRITE_TEXT.category}</Text>
            <CategoryChips value={w.category} onChange={w.setCategory} disabled={w.submitting} />
          </View>

          <View style={styles.section}>
            <TextInput
              editable={!w.submitting}
              value={w.title}
              onChangeText={w.setTitle}
              maxLength={COMMUNITY_LIMITS.title}
              placeholder={WRITE_TEXT.titlePlaceholder}
              placeholderTextColor={colors.placeholder}
              returnKeyType="next"
              style={styles.titleInput}
            />
            <Text style={styles.counter}>{`${w.title.length}/${COMMUNITY_LIMITS.title}`}</Text>
          </View>

          <View style={styles.section}>
            <View style={styles.contentBox}>
              <TextInput
                multiline
                editable={!w.submitting}
                value={w.content}
                onChangeText={w.setContent}
                maxLength={COMMUNITY_LIMITS.content}
                placeholder={WRITE_TEXT.contentPlaceholder}
                placeholderTextColor={colors.placeholder}
                textAlignVertical="top"
                style={styles.contentInput}
              />
            </View>
            <Text style={styles.counter}>{`${w.content.length}/${COMMUNITY_LIMITS.content}`}</Text>
          </View>
        </ScrollView>

        <View style={styles.footer}>
          {w.error && <Text style={styles.error}>{w.error}</Text>}
          <Button
            title={w.isEdit ? WRITE_TEXT.submitEdit : WRITE_TEXT.submit}
            loading={w.submitting}
            onPress={w.valid ? () => void w.submit() : undefined}
            style={w.valid ? undefined : styles.disabled}
          />
        </View>
      </KeyboardAvoidingView>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <View style={styles.header}>
        <Pressable accessibilityRole="button" accessibilityLabel="뒤로가기" hitSlop={16} onPress={handleBack}>
          <Image source={require('../../../assets/signup/back-arrow.svg')} style={styles.back} />
        </Pressable>
        <Text style={styles.title}>{w.isEdit ? WRITE_TEXT.editTitle : WRITE_TEXT.writeTitle}</Text>
        <View style={styles.headerSide} />
      </View>
      {body}
      <ConfirmDialog
        visible={leaveOpen}
        title={WRITE_TEXT.leaveTitle}
        message={WRITE_TEXT.leaveMessage}
        confirmLabel={WRITE_TEXT.leave}
        cancelLabel={WRITE_TEXT.stay}
        onCancel={() => setLeaveOpen(false)}
        onConfirm={() => {
          setLeaveOpen(false);
          close();
        }}
      />
      {w.nicknameSheet}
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
  back: {
    width: size.backArrowWidth,
    height: size.backArrowHeight,
  },
  headerSide: {
    width: size.backArrowWidth,
  },
  title: {
    ...typography.header,
    flex: 1,
    textAlign: 'center',
    color: colors.textPrimary,
  },
  content: {
    gap: spacing.xl,
    paddingHorizontal: spacing.screenPadding,
    paddingBottom: spacing.xl,
  },
  section: {
    gap: spacing.sm,
  },
  label: {
    ...typography.label,
    color: colors.textLabel,
  },
  titleInput: {
    ...typography.title,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radius.input,
    borderWidth: 1,
    borderColor: colors.line,
    color: colors.textPrimary,
  },
  contentBox: {
    minHeight: communityLayout.writeContentMinHeight,
    padding: spacing.lg,
    borderRadius: radius.input,
    borderWidth: 1,
    borderColor: colors.line,
  },
  contentInput: {
    ...typography.body,
    minHeight: communityLayout.writeContentMinHeight - spacing.lg * 2,
    color: colors.textPrimary,
  },
  counter: {
    ...typography.caption,
    alignSelf: 'flex-end',
    color: colors.textMuted,
  },
  footer: {
    gap: spacing.sm,
    paddingHorizontal: spacing.screenPadding,
    paddingVertical: spacing.md,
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
    color: colors.textMuted,
  },
});
