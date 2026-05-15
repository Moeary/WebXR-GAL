import { type Chapter, type GameContent, type StoryNode } from "./schema";

export type DialogueHistoryItem = {
  nodeId: string;
  speaker: string;
  text: string;
};

export type VisibleCharacter = {
  characterId: string;
  expression: string;
  position: string;
};

export type GameState = {
  chapterId: string;
  nodeId: string;
  history: DialogueHistoryItem[];
  flags: Record<string, boolean | number | string>;
  currentBackground?: string;
  currentBgm?: string;
  lastSfx?: string;
  lastVoice?: string;
  visibleCharacters: VisibleCharacter[];
};

export function getChapter(content: GameContent, chapterId: string): Chapter {
  const chapter = content.chapters.find((item) => item.id === chapterId);
  if (!chapter) {
    throw new Error(`Unknown chapter: ${chapterId}`);
  }
  return chapter;
}

export function getNode(content: GameContent, chapterId: string, nodeId: string): StoryNode {
  const chapter = getChapter(content, chapterId);
  const node = chapter.nodes.find((item) => item.id === nodeId);
  if (!node) {
    throw new Error(`Unknown node: ${chapterId}.${nodeId}`);
  }
  return node;
}

export function getCurrentNode(content: GameContent, state: GameState): StoryNode {
  return getNode(content, state.chapterId, state.nodeId);
}
