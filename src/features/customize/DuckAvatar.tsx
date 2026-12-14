import { Image } from 'expo-image';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { customizeLayout } from './constants';
import { parseAvatar, pickAvatarItem } from './avatar';
import { BEAK_BASE_SIZE, BEAK_BASE_SOURCE, BEAK_OVERLAY_SIZE, ITEMS, type BeakItem } from './items';

// 이미지(정렬본 정사각형)를 박스 안에 어떻게 놓을지. 모든 값은 비율이다.
// zoom: 이미지 한 변 / 박스 한 변, focus: 이미지에서 기준이 되는 점, anchor: 그 점이 박스에서 놓일 자리
export type AvatarCrop = {
  zoom: number;
  focusX: number;
  focusY: number;
  anchorX: number;
  anchorY: number;
};

// 원형 프로필용: 머리가 원 안에 꽉 차게 확대
export const FACE_CROP: AvatarCrop = { zoom: 1.5, focusX: 0.5, focusY: 0.32, anchorX: 0.5, anchorY: 0.5 };

type Props = {
  avatar: string | null | undefined;
  size: number;
  crop?: AvatarCrop;
  style?: StyleProp<ViewStyle>;
};

// 서버 avatar 값이 꾸민 오리를 가리키는지 (아니면 호출한 쪽이 기본 이미지를 보여 준다)
export function hasCustomAvatar(avatar: string | null | undefined): boolean {
  return pickAvatarItem(parseAvatar(avatar)) !== null;
}

// 꾸미기에서 고른 오리 한 마리. 표시 규칙(악세서리 → 표정 → 부리)은 avatar.ts. 기본이면 아무것도 그리지 않는다
export function DuckAvatar({ avatar, size, crop = FACE_CROP, style }: Props) {
  const pick = pickAvatarItem(parseAvatar(avatar));
  if (!pick) return null;
  const item = ITEMS[pick.tab][pick.index];
  if (!item) return null;

  const frame = size * crop.zoom;
  const left = size * crop.anchorX - frame * crop.focusX;
  const top = size * crop.anchorY - frame * crop.focusY;

  return (
    <View style={[{ width: size, height: size }, styles.box, style]} pointerEvents="none">
      {item.kind === 'full' ? (
        <Image
          source={item.source}
          contentFit="contain"
          style={{ position: 'absolute', left, top, width: frame, height: frame }}
        />
      ) : (
        <BeakLayers item={item} left={left} top={top} frame={frame} />
      )}
    </View>
  );
}

// DuckPreview 의 부리 겹치기와 같은 좌표(미리보기 정사각 이미지 한 변 기준)를 frame 크기에 맞게 줄여서 그린다
function BeakLayers({ item, left, top, frame }: { item: BeakItem; left: number; top: number; frame: number }) {
  const s = frame / customizeLayout.previewDuck;
  const k = customizeLayout.previewBeakScale;
  const baseW = BEAK_BASE_SIZE.width * k;
  const baseH = BEAK_BASE_SIZE.height * k;
  const groupX = customizeLayout.previewDuck / 2 + customizeLayout.previewBeakOffsetX;
  const groupY = customizeLayout.previewBeakOffsetY;
  return (
    <>
      <Image
        source={BEAK_BASE_SOURCE}
        contentFit="cover"
        style={{
          position: 'absolute',
          left: left + (groupX - baseW / 2) * s,
          top: top + groupY * s,
          width: baseW * s,
          height: baseH * s,
        }}
      />
      {item.overlay && (
        <Image
          source={item.overlay.source}
          contentFit="fill"
          style={{
            position: 'absolute',
            left: left + (groupX - baseW / 2 + (item.overlay.left - item.baseLeft) * k) * s,
            top: top + (groupY + (item.overlay.top - item.baseTop) * k) * s,
            width: BEAK_OVERLAY_SIZE.width * k * s,
            height: BEAK_OVERLAY_SIZE.height * k * s,
          }}
        />
      )}
    </>
  );
}

const styles = StyleSheet.create({
  box: {
    overflow: 'hidden',
  },
});
