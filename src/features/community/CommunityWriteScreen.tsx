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
import {
  COMMUNITY_LIMITS,
  COMMUNITY_TEXT,
  WRITE_BANNER,
  WRITE_NOTICE,
  WRITE_TEXT,
  writeColors,
  writeLayout,
} from './constants';
import { useCommunityWrite } from './useCommunityWrite';

const close = () => {
  if (router.canGoBack()) router.back();
  else router.replace('/community');
};

// 커뮤니티 글쓰기 / 수정 (Figma community_write). editId 가 있으면 수정 모드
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

          <View style={[styles.section, styles.titleSection]}>
            <Text style={styles.label}>{WRITE_TEXT.titleLabel}</Text>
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

          <View style={[styles.section, styles.contentSection]}>
            <Text style={styles.label}>{WRITE_TEXT.contentLabel}</Text>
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

          {/* 새 글에서만 AI 유도 배너를 보여준다 (수정 중에는 의미가 없어 숨김) */}
          {!w.isEdit && (
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push('/ai')}
              style={styles.banner}
            >
              <Image source={require('../../../assets/community/write-duck.png')} style={styles.bannerDuck} />
              <View style={styles.bannerTexts}>
                <Text style={styles.bannerTitle}>{WRITE_BANNER.title}</Text>
                <Text style={styles.bannerSubtitle}>{WRITE_BANNER.subtitle}</Text>
              </View>
              <Image
                source={require('../../../assets/home/tip-chevron.svg')}
                tintColor={colors.primaryDark}
                style={styles.bannerChevron}
              />
            </Pressable>
          )}

          <View style={styles.notice}>
            <View style={styles.noticeIcon}>
              <Text style={styles.noticeMark}>!</Text>
            </View>
            <Text style={styles.noticeText}>{WRITE_NOTICE}</Text>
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
    paddingHorizontal: spacing.screenPadding,
    paddingBottom: spacing.xl,
  },
  section: {
    gap: spacing.sm,
  },
  titleSection: {
    marginTop: writeLayout.titleSectionTop,
  },
  contentSection: {
    marginTop: writeLayout.contentSectionTop,
  },
  label: {
    ...typography.action,
    color: colors.textLabel,
  },
  titleInput: {
    ...typography.option,
    height: writeLayout.inputHeight,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.input,
    borderWidth: 1,
    borderColor: colors.line,
    color: colors.textLabel,
  },
  contentBox: {
    minHeight: writeLayout.contentMinHeight,
    padding: spacing.lg,
    borderRadius: radius.input,
    borderWidth: 1,
    borderColor: colors.line,
  },
  contentInput: {
    ...typography.option,
    minHeight: writeLayout.contentMinHeight - spacing.lg * 2,
    color: colors.textLabel,
  },
  counter: {
    ...typography.caption,
    alignSelf: 'flex-end',
    color: colors.textMuted,
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    height: writeLayout.bannerHeight,
    marginTop: writeLayout.bannerTop,
    paddingHorizontal: writeLayout.bannerPaddingX,
    borderRadius: radius.aiCard,
    backgroundColor: writeColors.bannerBg,
  },
  bannerDuck: {
    width: writeLayout.bannerDuckWidth,
    height: writeLayout.bannerDuckHeight,
    marginRight: writeLayout.bannerDuckGap,
  },
  bannerTexts: {
    flex: 1,
  },
  bannerTitle: {
    ...typography.cardTitle,
    color: colors.textPrimary,
  },
  bannerSubtitle: {
    ...typography.body,
    color: colors.textLabel,
  },
  // 이 이미지는 왼쪽 화살표라 180도 돌려 오른쪽 화살표로 쓴다
  bannerChevron: {
    width: writeLayout.bannerChevronWidth,
    height: writeLayout.bannerChevronHeight,
    transform: [{ rotate: '180deg' }],
  },
  notice: {
    flexDirection: 'row',
    marginTop: writeLayout.noticeTop,
  },
  noticeIcon: {
    width: writeLayout.noticeIcon,
    height: writeLayout.noticeIcon,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: (writeLayout.noticeLineHeight - writeLayout.noticeIcon) / 2,
    marginRight: writeLayout.noticeIconGap,
    borderRadius: radius.circle,
    borderWidth: 1.5,
    borderColor: colors.textMuted,
  },
  noticeMark: {
    ...typography.stepNumber,
    fontSize: 9,
    lineHeight: 11,
    color: colors.textMuted,
  },
  noticeText: {
    ...typography.checkLabel,
    flex: 1,
    lineHeight: writeLayout.noticeLineHeight,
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
