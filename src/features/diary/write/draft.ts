import AsyncStorage from '@react-native-async-storage/async-storage';

// 일기 임시저장. 서버에는 보내지 않고 이 기기에만 둔다. 작성 화면은 날짜가 항상 오늘이라 날짜는 저장하지 않는다.
export type DiaryDraft = {
  title: string;
  content: string;
  mood: string | null;
  savedAt: string;
};

// 다른 계정의 임시저장이 섞이지 않게 사용자 id 별로 키를 나눈다
const draftKey = (userId: string) => `newby.diaryDraft.${userId}`;

function isDraft(value: unknown): value is DiaryDraft {
  if (typeof value !== 'object' || value === null) return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.title === 'string' &&
    typeof v.content === 'string' &&
    (v.mood === null || typeof v.mood === 'string') &&
    typeof v.savedAt === 'string'
  );
}

// 없거나 깨졌거나 읽기에 실패하면 null
export async function loadDraft(userId: string): Promise<DiaryDraft | null> {
  try {
    const raw = await AsyncStorage.getItem(draftKey(userId));
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    return isDraft(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

// 저장에 성공하면 true
export async function saveDraft(userId: string, draft: Omit<DiaryDraft, 'savedAt'>): Promise<boolean> {
  try {
    const value: DiaryDraft = { ...draft, savedAt: new Date().toISOString() };
    await AsyncStorage.setItem(draftKey(userId), JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

// 지우기 실패는 무시한다 (다음에 열면 임시저장이 한 번 더 보일 뿐이다)
export async function clearDraft(userId: string): Promise<void> {
  try {
    await AsyncStorage.removeItem(draftKey(userId));
  } catch {
    // 무시
  }
}
