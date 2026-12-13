import { useEffect, useRef, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { updateMyProfile } from '@/api/me';
import { Button, SelectCard } from '@/components';
import { setFlash } from '@/features/community/flash';
import { DiaryError, DiaryLoading } from '@/features/diary/DiaryStatus';
import { JOBS } from '@/features/signup/options';
import { colors, opacity, signupLayout, spacing, typography } from '@/theme';
import { MYPAGE_TEXT } from './constants';
import { mypageErrorMessage } from './errors';
import { MypageScaffold, closeMypageScreen } from './MypageScaffold';
import { useProfileLoad } from './useProfileLoad';

// 직무를 2열로 배치 (회원가입 STEP2 와 같은 선택지·값)
const rows = JOBS.reduce<(typeof JOBS)[number][][]>((acc, job, i) => {
  if (i % 2 === 0) acc.push([job]);
  else acc[acc.length - 1].push(job);
  return acc;
}, []);

// 직무 변경: 회원가입의 직무 선택 UI(SelectCard)와 값(JOBS)을 재사용. 저장하면 PATCH /api/me { job }
export function JobScreen() {
  const load = useProfileLoad();
  const [selected, setSelected] = useState<string | null>(null);
  const [initialized, setInitialized] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const lock = useRef(false);

  const profile = load.profile;
  useEffect(() => {
    if (profile && !initialized) {
      setSelected(profile.job);
      setInitialized(true);
    }
  }, [profile, initialized]);

  const canSave = selected !== null && selected !== profile?.job && !saving;

  const save = async () => {
    if (!canSave || lock.current || selected === null) return;
    lock.current = true;
    setSaving(true);
    setError(null);
    try {
      await updateMyProfile({ job: selected });
      setFlash(MYPAGE_TEXT.jobSaved);
      closeMypageScreen();
    } catch (e) {
      setError(mypageErrorMessage(e));
    } finally {
      lock.current = false;
      setSaving(false);
    }
  };

  let body: React.ReactElement;
  if (load.loading && !profile) {
    body = <DiaryLoading />;
  } else if (!profile) {
    body = <DiaryError message={load.error ?? ''} onRetry={load.retry} />;
  } else {
    body = (
      <>
        <ScrollView contentContainerStyle={styles.content}>
          <Text style={styles.question}>{MYPAGE_TEXT.jobQuestion}</Text>
          <View style={styles.grid}>
            {rows.map((row, i) => (
              <View key={i} style={styles.row}>
                {row.map((job) => (
                  <SelectCard
                    key={job.value}
                    emoji={job.emoji}
                    label={job.label}
                    selected={selected === job.value}
                    onPress={saving ? undefined : () => setSelected(job.value)}
                  />
                ))}
              </View>
            ))}
          </View>
        </ScrollView>
        <View style={styles.footer}>
          {error && <Text style={styles.error}>{error}</Text>}
          <Button
            title={MYPAGE_TEXT.save}
            loading={saving}
            onPress={canSave ? () => void save() : undefined}
            style={canSave || saving ? undefined : styles.disabled}
          />
        </View>
      </>
    );
  }

  return <MypageScaffold title={MYPAGE_TEXT.jobTitle}>{body}</MypageScaffold>;
}

const styles = StyleSheet.create({
  content: {
    gap: signupLayout.questionToCards,
    paddingHorizontal: spacing.screenPadding,
    paddingBottom: spacing.xl,
  },
  question: {
    ...typography.question,
    color: colors.textPrimary,
  },
  grid: {
    gap: signupLayout.cardGap,
  },
  row: {
    flexDirection: 'row',
    gap: signupLayout.cardGap,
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
});
