import { request } from './client';
import type { PersonaAnswer, PersonaAxis, PersonaMode } from './persona';

export type SupervisorChannel = 'messenger' | 'face' | 'email';

export type SupervisorExample = {
  said: string;
  meant: string;
};

export type CreateSupervisorInput = {
  nickname: string;
  position?: string;
  channel?: SupervisorChannel;
  mode?: PersonaMode;
  // 문항 id -> 값. 리커트는 1~5 정수, 상황형은 'a'~'d'. 선택한 mode 의 문항이 모두 있어야 한다
  answers: Record<string, PersonaAnswer>;
  catchphrases?: string[];
  angerSignals?: string;
  happySignals?: string;
  dislikes?: string;
  valuesText?: string;
  examples?: SupervisorExample[];
};

// 보낸 필드만 수정된다. 선택 항목은 null 로 보내면 비워진다. answers 는 문항 id 단위로 병합되고,
// mode 는 quick -> full 승격만 가능하다.
export type UpdateSupervisorInput = {
  nickname?: string;
  position?: string | null;
  channel?: SupervisorChannel;
  mode?: PersonaMode;
  answers?: Record<string, unknown>;
  catchphrases?: string[];
  angerSignals?: string | null;
  happySignals?: string | null;
  dislikes?: string | null;
  valuesText?: string | null;
  examples?: SupervisorExample[];
};

export type AxisScore = {
  score: number;
  letter: string;
  strength: 'strong' | 'mild' | 'neutral';
  consistency: number;
};

// 피드백으로 점수가 보정된 기록. dir 은 점수가 이동한 방향
export type SupervisorAdjustment = {
  axis: PersonaAxis;
  dir: 1 | -1;
  createdAt: string;
};

export type Supervisor = {
  id: string;
  nickname: string;
  position: string | null;
  channel: SupervisorChannel;
  mode: PersonaMode;
  code: string;
  typeName: string | null;
  // code 앞 두 글자(DC/DA/IC/IA). 앞 두 글자에 ? 가 있으면 null
  typeKey: string | null;
  // 결과 화면 "이런 성향이에요" 문장. 3개 미만일 수 있다
  traits: string[];
  // 측정되지 않은 축(빠른 모드의 speed, stability)은 null
  scores: Record<PersonaAxis, AxisScore | null>;
  // 응답이 엇갈려 확인이 필요한 축 이름
  needsCheck: string[];
  topRules: string[];
  catchphrases: string[];
  angerSignals: string | null;
  happySignals: string | null;
  dislikes: string | null;
  valuesText: string | null;
  examples: SupervisorExample[];
  learnedNotes: string[];
  isDefault: boolean;
  recentAdjustments: SupervisorAdjustment[];
  createdAt: string;
  updatedAt: string;
};

export type SupervisorListItem = {
  id: string;
  nickname: string;
  position: string | null;
  channel: SupervisorChannel;
  code: string;
  typeName: string | null;
  isDefault: boolean;
  createdAt: string;
};

const supervisorPath = (id: string) => `/api/supervisors/${encodeURIComponent(id)}`;

export function createSupervisor(input: CreateSupervisorInput): Promise<Supervisor> {
  return request<Supervisor>('/api/supervisors', { method: 'POST', body: input, auth: true });
}

// 내 상사 목록 (최신순)
export function listSupervisors(): Promise<SupervisorListItem[]> {
  return request<SupervisorListItem[]>('/api/supervisors', { auth: true });
}

export function getSupervisor(id: string): Promise<Supervisor> {
  return request<Supervisor>(supervisorPath(id), { auth: true });
}

export function updateSupervisor(id: string, patch: UpdateSupervisorInput): Promise<Supervisor> {
  return request<Supervisor>(supervisorPath(id), { method: 'PATCH', body: patch, auth: true });
}

// 내 상사 삭제. 기본 상사를 지우면 서버가 남은 상사 중 가장 최근 것을 기본으로 올린다.
// 이미 없거나 남의 id 는 404(SUPERVISOR_NOT_FOUND)
export function deleteSupervisor(id: string): Promise<{ id: string }> {
  return request<{ id: string }>(supervisorPath(id), { method: 'DELETE', auth: true });
}
