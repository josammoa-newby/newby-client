import { router } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';

import { ApiError } from '@/api/errors';
import {
  createCommunityPost,
  getCommunityPost,
  updateCommunityPost,
  type CommunityPostPatch,
} from '@/api/community';
import { COMMUNITY_LIMITS, WRITE_TEXT } from './constants';
import { communityErrorMessage } from './errors';
import { setFlash } from './flash';
import type { CommunityCategory } from './types';
import { useNicknameGate } from './useNicknameGate';

export type WriteLoadState = 'ready' | 'loading' | 'error' | 'notFound';

type Fields = { category: CommunityCategory; title: string; content: string };

// editId 가 있으면 그 글을 불러와 수정하는 모드, 없으면 새 글 쓰기. 임시저장은 없다
export function useCommunityWrite(editId?: string) {
  const [category, setCategory] = useState<CommunityCategory | null>(null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [loadState, setLoadState] = useState<WriteLoadState>(editId ? 'loading' : 'ready');
  const [loadError, setLoadError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // 수정 모드: 불러온 원본 (변경 여부 비교용)
  const original = useRef<Fields | null>(null);
  // 상태 반영 전의 연타를 막기 위한 동기 잠금
  const busy = useRef(false);
  // 저장 성공 후 화면을 떠나는 중이면 "작성 중인 글이 사라져요" 를 묻지 않는다
  const leaving = useRef(false);
  const mounted = useRef(true);
  const { ensureNickname, nicknameSheet } = useNicknameGate();

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const loadOriginal = useCallback(async () => {
    if (!editId) return;
    setLoadState('loading');
    setLoadError(null);
    try {
      const post = await getCommunityPost(editId);
      if (!mounted.current) return;
      original.current = { category: post.category, title: post.title, content: post.content };
      setCategory(post.category);
      setTitle(post.title);
      setContent(post.content);
      setLoadState('ready');
    } catch (e) {
      if (!mounted.current) return;
      if (e instanceof ApiError && e.code === 'POST_NOT_FOUND') {
        setLoadState('notFound');
      } else {
        setLoadError(communityErrorMessage(e));
        setLoadState('error');
      }
    }
  }, [editId]);

  useEffect(() => {
    void loadOriginal();
  }, [loadOriginal]);

  const trimmedTitle = title.trim();
  const trimmedContent = content.trim();
  const valid =
    category !== null &&
    trimmedTitle.length >= 1 &&
    trimmedTitle.length <= COMMUNITY_LIMITS.title &&
    trimmedContent.length >= 1 &&
    trimmedContent.length <= COMMUNITY_LIMITS.content;

  // 나가면 사라지는 내용이 있는지. 새 글은 제목·내용 입력 여부, 수정은 원본과 달라졌는지
  const base = original.current;
  const dirty = editId
    ? base !== null && (category !== base.category || trimmedTitle !== base.title || trimmedContent !== base.content)
    : title.length > 0 || content.length > 0;

  const submit = useCallback(async () => {
    if (!valid || category === null || busy.current) return;
    busy.current = true;
    setSubmitting(true);
    setError(null);
    try {
      if (editId) {
        const orig = original.current;
        const patch: CommunityPostPatch = {};
        if (!orig || category !== orig.category) patch.category = category;
        if (!orig || trimmedTitle !== orig.title) patch.title = trimmedTitle;
        if (!orig || trimmedContent !== orig.content) patch.content = trimmedContent;
        if (Object.keys(patch).length > 0) {
          await updateCommunityPost(editId, patch);
          setFlash(WRITE_TEXT.edited);
        }
        leaving.current = true;
        // 상세 화면이 포커스되면서 새로 조회한다
        if (router.canGoBack()) router.back();
        else router.replace({ pathname: '/community/[id]', params: { id: editId } });
        return;
      }

      // 닉네임이 없으면 먼저 설정 시트를 띄우고, 저장되면 이어서 등록한다. 닫으면 등록하지 않는다
      if (!(await ensureNickname())) return;
      const created = await createCommunityPost({ category, title: trimmedTitle, content: trimmedContent });
      setFlash(WRITE_TEXT.posted);
      leaving.current = true;
      router.replace({ pathname: '/community/[id]', params: { id: created.id } });
    } catch (e) {
      if (mounted.current) setError(communityErrorMessage(e));
    } finally {
      busy.current = false;
      if (mounted.current) setSubmitting(false);
    }
  }, [valid, category, editId, trimmedTitle, trimmedContent, ensureNickname]);

  return {
    isEdit: Boolean(editId),
    loadState,
    loadError,
    reloadOriginal: loadOriginal,
    category,
    setCategory,
    title,
    setTitle,
    content,
    setContent,
    valid,
    dirty: dirty && !leaving.current,
    submitting,
    error,
    submit,
    nicknameSheet,
  };
}
