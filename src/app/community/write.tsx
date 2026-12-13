import { useLocalSearchParams } from 'expo-router';

import { CommunityWriteScreen } from '@/features/community/CommunityWriteScreen';

// 커뮤니티 글쓰기. ?id=글id 가 있으면 그 글을 수정한다 (디자인 없음, 임시 UI)
export default function CommunityWriteRoute() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  return <CommunityWriteScreen editId={id} />;
}
