import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { apiErrorMessage, getMyProfile, updateMyProfile } from '@/api';
import { colors, fontFamily, opacity, radius, spacing } from '@/theme';
import {
  EMPTY_AVATAR,
  formatAvatar,
  parseAvatar,
  pickAvatarItem,
  selectAvatarPart,
  type AvatarParts,
} from './avatar';
import { ColorChips } from './ColorChips';
import { customizeColors, customizeLayout } from './constants';
import { DuckPreview } from './DuckPreview';
import { ItemGrid } from './ItemGrid';
import { DEFAULT_CHIP, ITEMS, TABS, type ChipTabKey, type TabKey } from './items';

// 탭 → avatar 부위 이름
const PART_OF_TAB: Record<TabKey, keyof AvatarParts> = { face: 'face', beak: 'beak', accessory: 'acc' };

// Figma: 커스터마이징 표정 20:1646 · 부리 20:1689 · 악세서리 20:1743 — 같은 화면의 탭 3개
// 위쪽(미리보기·탭·색상 칩)은 고정이고, 항목 선택 영역만 세로로 스크롤된다
export function CustomizeScreen() {
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState<TabKey>('face');
  // 한 번에 하나만 고른다: 고른 부위만 번호를 두고 나머지는 0 (서버 avatar 와 같은 모양)
  const [parts, setParts] = useState<AvatarParts>(EMPTY_AVATAR);
  const [chips, setChips] = useState(DEFAULT_CHIP);
  // 서버에 저장돼 있던 값("표정-부리-악세서리", 없으면 0-0-0). 바뀌지 않았으면 저장 요청을 보내지 않는다
  const [baseline, setBaseline] = useState<string>(formatAvatar(EMPTY_AVATAR));
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const touched = useRef(false);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    getMyProfile()
      .then((profile) => {
        if (!mounted.current) return;
        const saved = parseAvatar(profile.avatar);
        if (saved) setBaseline(formatAvatar(saved));
        // 불러오는 사이에 이미 고른 게 있으면 그 선택을 지키고, 아니면 저장된 오리로 채운다
        if (saved && !touched.current) setParts(saved);
      })
      // 못 불러와도 꾸미기는 쓸 수 있다 (저장된 값을 모르니 새로 고른 것으로 저장된다)
      .catch(() => {})
      .finally(() => {
        if (mounted.current) setLoading(false);
      });
    return () => {
      mounted.current = false;
    };
  }, []);

  const hasChips = tab !== 'accessory';
  // 미리보기는 표시 규칙(악세서리 → 표정 → 부리)대로 현재 선택 결과를 그대로 보여준다. 셋 다 0이면 기본 오리
  const pick = pickAvatarItem(parts);
  const previewItem = pick ? ITEMS[pick.tab][pick.index] : null;

  const handleSelectItem = (index: number) => {
    touched.current = true;
    setParts(selectAvatarPart(PART_OF_TAB[tab], index));
  };

  const handleReset = () => {
    touched.current = true;
    setParts(EMPTY_AVATAR);
    setChips(DEFAULT_CHIP);
  };

  const handleBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/home');
  };

  // 완료: 고른 오리를 서버에 저장하고 성공하면 돌아간다. 실패하면 안내만 하고 머문다(다시 누르면 재시도)
  const handleDone = async () => {
    if (saving || loading) return;
    const next = formatAvatar(parts);
    if (next === baseline) {
      handleBack();
      return;
    }
    setSaving(true);
    try {
      await updateMyProfile({ avatar: next });
      if (!mounted.current) return;
      setBaseline(next);
      handleBack();
    } catch (e) {
      if (mounted.current) Alert.alert('저장하지 못했어요', apiErrorMessage(e));
    } finally {
      if (mounted.current) setSaving(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={{ height: insets.top + customizeLayout.stageHeight }}>
        <DuckPreview item={previewItem} statusBarHeight={insets.top} />
        <View style={[styles.topRow, { top: insets.top + customizeLayout.buttonTop }]}>
          <Pressable accessibilityRole="button" accessibilityLabel="뒤로가기" onPress={handleBack}>
            <Image source={require('../../../assets/customize/back.svg')} style={styles.back} />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ disabled: saving || loading, busy: saving }}
            disabled={saving || loading}
            onPress={() => void handleDone()}
            style={[styles.pill, (saving || loading) && styles.pillDisabled]}
          >
            <Text style={styles.pillText}>완료</Text>
          </Pressable>
        </View>
        <Pressable
          accessibilityRole="button"
          onPress={handleReset}
          style={[styles.pill, styles.reset]}
        >
          <Image source={require('../../../assets/customize/reset.svg')} style={styles.resetIcon} />
          <Text style={styles.pillText}>초기화</Text>
        </Pressable>
      </View>

      <View style={styles.panel}>
        <View style={styles.tabs}>
          {TABS.map(({ key, label }) => {
            const active = key === tab;
            return (
              <Pressable
                key={key}
                accessibilityRole="tab"
                accessibilityState={{ selected: active }}
                onPress={() => setTab(key)}
                style={[styles.tab, active && styles.tabActive]}
              >
                <Text style={[styles.tabText, active && styles.tabTextActive]}>{label}</Text>
              </Pressable>
            );
          })}
        </View>

        {hasChips && (
          <ColorChips
            selected={chips[tab as ChipTabKey]}
            onSelect={(index) => setChips((prev) => ({ ...prev, [tab]: index }))}
          />
        )}

        <ScrollView
          style={styles.gridScroll}
          contentContainerStyle={[
            styles.gridContent,
            {
              paddingTop: hasChips ? customizeLayout.chipsBottom : customizeLayout.gridTopNoChips,
              paddingBottom: insets.bottom + spacing.lg,
            },
          ]}
          showsVerticalScrollIndicator={false}
        >
          <ItemGrid items={ITEMS[tab]} selected={parts[PART_OF_TAB[tab]]} onSelect={handleSelectItem} />
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.white,
  },
  topRow: {
    position: 'absolute',
    left: spacing.screenPadding,
    right: spacing.screenPadding,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  back: {
    width: customizeLayout.backButton,
    height: customizeLayout.backButton,
  },
  pill: {
    height: customizeLayout.backButton,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.xl + 6, // 완료: 30
    borderRadius: radius.circle * 10,
    backgroundColor: colors.white,
  },
  pillDisabled: {
    opacity: opacity.disabled,
  },
  pillText: {
    fontFamily: fontFamily.medium,
    fontSize: 16,
    lineHeight: 24,
    color: colors.textLabel,
  },
  reset: {
    position: 'absolute',
    left: spacing.screenPadding,
    bottom: customizeLayout.resetBottom,
    paddingHorizontal: spacing.xl - 4, // 초기화: 20
  },
  resetIcon: {
    width: 20,
    height: 20,
  },
  panel: {
    flex: 1,
    backgroundColor: colors.white,
  },
  tabs: {
    flexDirection: 'row',
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: customizeLayout.tabPaddingY,
    borderBottomWidth: customizeLayout.tabUnderline,
    borderBottomColor: 'transparent',
  },
  tabActive: {
    borderBottomColor: colors.primary,
  },
  tabText: {
    fontFamily: fontFamily.regular,
    fontSize: 18,
    lineHeight: 27,
    color: colors.textMuted,
  },
  tabTextActive: {
    fontFamily: fontFamily.semiBold,
    color: colors.textLabel,
  },
  gridScroll: {
    flex: 1,
  },
  gridContent: {
    paddingHorizontal: spacing.screenPadding,
  },
});
