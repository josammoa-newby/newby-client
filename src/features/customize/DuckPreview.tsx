import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';

import { customizeColors, customizeLayout } from './constants';
import {
  BEAK_BASE_SIZE,
  BEAK_BASE_SOURCE,
  BEAK_OVERLAY_SIZE,
  DEFAULT_PREVIEW_SOURCE,
  type BeakItem,
  type Item,
} from './items';

type Props = {
  // null이면 기본 오리 (face-0)
  item: Item | null;
  statusBarHeight: number;
};

// 선택한 항목이 크게 보이는 영역. 기본·표정·악세서리는 몸통을 맞춰 둔 1024x1024 정사각 이미지를 같은 정사각 박스에
// contain 으로 그려서, 무엇을 골라도 오리가 같은 크기·같은 자리에 보인다.
export function DuckPreview({ item, statusBarHeight }: Props) {
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.stage]}>
      <View style={[styles.duck, { top: statusBarHeight + customizeLayout.previewDuckTop }]}>
        {item === null || item.kind === 'full' ? (
          <Image
            source={item === null ? DEFAULT_PREVIEW_SOURCE : item.source}
            contentFit="contain"
            style={styles.fullDuck}
          />
        ) : (
          <BeakPreview item={item} />
        )}
      </View>
    </View>
  );
}

function BeakPreview({ item }: { item: BeakItem }) {
  const k = customizeLayout.previewBeakScale;
  const baseW = BEAK_BASE_SIZE.width * k;
  // 바탕과 조각이 한 컨테이너 안에 있어서, 컨테이너만 옮기면 조각의 Figma 좌표는 그대로 둔 채 함께 움직인다
  return (
    <View style={styles.beakGroup}>
      <Image
        source={BEAK_BASE_SOURCE}
        contentFit="cover"
        style={{
          position: 'absolute',
          left: -baseW / 2,
          top: 0,
          width: baseW,
          height: BEAK_BASE_SIZE.height * k,
        }}
      />
      {item.overlay && (
        <Image
          source={item.overlay.source}
          contentFit="fill"
          style={{
            position: 'absolute',
            left: -baseW / 2 + (item.overlay.left - item.baseLeft) * k,
            top: (item.overlay.top - item.baseTop) * k,
            width: BEAK_OVERLAY_SIZE.width * k,
            height: BEAK_OVERLAY_SIZE.height * k,
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  stage: {
    backgroundColor: customizeColors.stage,
    overflow: 'hidden',
  },
  duck: {
    position: 'absolute',
    left: '50%',
  },
  beakGroup: {
    position: 'absolute',
    marginLeft: customizeLayout.previewBeakOffsetX,
    top: customizeLayout.previewBeakOffsetY,
  },
  fullDuck: {
    position: 'absolute',
    left: -customizeLayout.previewDuck / 2,
    top: 0,
    width: customizeLayout.previewDuck,
    height: customizeLayout.previewDuck,
  },
});
