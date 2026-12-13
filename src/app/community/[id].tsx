import { useLocalSearchParams } from 'expo-router';

import { CommunityPostScreen } from '@/features/community/CommunityPostScreen';

// 커뮤니티 글 상세 (읽기 전용, Figma 41:2987)
export default function CommunityPostRoute() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  return <CommunityPostScreen id={id ?? ''} />;
}
