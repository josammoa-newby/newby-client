// 화면 표시용 O/X. 서버 선택지 키(a/b)와의 매핑은 constants.ts 의 pollChoiceView.
// VoteComment 는 아직 화면에 쓰지 않는다 ("다른 사람 의견" 섹션은 숨김 상태)

export type VoteChoice = 'O' | 'X';

export type ReactionType = 'laugh' | 'sad' | 'angry';

export type VoteComment = {
  id: string;
  voteId: string;
  author: { id: string; nickname: string; choice: VoteChoice };
  content: string;
  reactionTypes: ReactionType[]; // 많이 달린 순
  topReactorName: string;
  reactionCount: number;
  replyCount: number;
  createdAt: string;
};
