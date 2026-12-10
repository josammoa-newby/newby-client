import type { ImageSource } from 'expo-image';

// 탭 3개와 선택지. 기본 항목의 타일 안 이미지 위치(left/top/size)는 Figma 값 그대로.
// 표정·악세서리 항목은 몸통 위치를 맞춘 1024x1024 정렬본(*-aligned.png)을 쓰며, 타일 모양이 Figma 값과
// 같게 보이도록 left/top/size 를 정렬본 기준으로 환산한 값이다. (정렬본은 미리보기용 한 박스에 그대로 들어간다)
export type TabKey = 'face' | 'beak' | 'accessory';

export const TABS: { key: TabKey; label: string }[] = [
  { key: 'face', label: '표정' },
  { key: 'beak', label: '부리' },
  { key: 'accessory', label: '악세서리' },
];

// 오리 한 마리가 통째로 들어있는 이미지 (표정·악세서리·기본 부리)
type FullItem = { kind: 'full'; source: ImageSource; left: number; top: number; size: number };
// 부리 탭은 머리 이미지 위에 부리 조각을 겹쳐 보여줌
export type BeakItem = {
  kind: 'beak';
  baseLeft: number;
  baseTop: number;
  overlay?: { source: ImageSource; left: number; top: number };
};
export type Item = FullItem | BeakItem;

const full = (source: ImageSource, left: number, top: number, size: number): FullItem => ({
  kind: 'full',
  source,
  left,
  top,
  size,
});

const beak = (
  baseLeft: number,
  baseTop: number,
  overlay?: { source: ImageSource; left: number; top: number },
): BeakItem => ({ kind: 'beak', baseLeft, baseTop, overlay });

// 첫 번째 항목이 기본 오리 (처음부터 선택돼 있음)
export const ITEMS: Record<TabKey, Item[]> = {
  face: [
    full(require('../../../assets/customize/face-0.png'), -9, 10, 130),
    full(require('../../../assets/customize/face-3-aligned.png'), -2.21, 13.95, 123.61),
    full(require('../../../assets/customize/face-5-aligned.png'), -4.76, 10.75, 128.48),
    full(require('../../../assets/customize/face-1-aligned.png'), -4.45, 12.11, 126.74),
    full(require('../../../assets/customize/face-4-aligned.png'), -5.02, 9.75, 128.48),
    full(require('../../../assets/customize/face-6-aligned.png'), -5.52, 11.25, 129.07),
    full(require('../../../assets/customize/face-2-aligned.png'), -2.79, 14.54, 125),
  ],
  beak: [
    full(require('../../../assets/customize/beak-0.png'), -9, 10, 130),
    beak(-12, 1, { source: require('../../../assets/customize/beak-2.png'), left: 37.02, top: 62.17 }),
    beak(-11, 1, { source: require('../../../assets/customize/beak-4.png'), left: 38.02, top: 61.27 }),
    beak(-12, 0, { source: require('../../../assets/customize/beak-1.png'), left: 37.02, top: 59.37 }),
    beak(-12, 0, { source: require('../../../assets/customize/beak-3.png'), left: 36.12, top: 59.37 }),
    beak(-12, 0, { source: require('../../../assets/customize/beak-5.png'), left: 37.02, top: 59.37 }),
    beak(-12, 0),
  ],
  accessory: [
    full(require('../../../assets/customize/acc-0.png'), -9, 10, 130),
    full(require('../../../assets/customize/acc-4-aligned.png'), -3.84, 12.15, 129.64),
    full(require('../../../assets/customize/acc-7-aligned.png'), -8.64, 11.93, 131.09),
    full(require('../../../assets/customize/acc-1-aligned.png'), -3.84, 14.88, 128.55),
    full(require('../../../assets/customize/acc-5-aligned.png'), -3.59, 15.22, 128.19),
    full(require('../../../assets/customize/acc-8-aligned.png'), -6.34, 10.34, 132.17),
    full(require('../../../assets/customize/acc-2-aligned.png'), -5.43, 13.82, 129.28),
    full(require('../../../assets/customize/acc-6-aligned.png'), -4.78, 10.72, 132.17),
    full(require('../../../assets/customize/acc-9-aligned.png'), -6.59, 11.51, 130.72),
    full(require('../../../assets/customize/acc-3-aligned.png'), -5.51, 12.12, 131.09),
  ],
};

// 기본 오리 미리보기용 정사각 이미지 (face-0 을 가로 늘림만 되돌린 것. 타일 썸네일은 원본 face-0 을 그대로 쓴다)
export const DEFAULT_PREVIEW_SOURCE = require('../../../assets/customize/face-0-aligned.png');

export const BEAK_BASE_SOURCE =require('../../../assets/customize/beak-base.png');
export const BEAK_BASE_SIZE = { width: 140.822, height: 150.218 };
export const BEAK_OVERLAY_SIZE = { width: 42.948, height: 26.985 };

// 색상 칩이 있는 탭 (악세서리 탭은 칩 없음) — 칩은 아직 오리 색을 바꾸지 않고 선택 표시만 함
export type ChipTabKey = 'face' | 'beak';

// Figma 기준 처음 선택돼 있는 칩 (표정: 첫 번째, 부리: 세 번째)
export const DEFAULT_CHIP: Record<ChipTabKey, number> = { face: 0, beak: 2 };
