import { type GameContent } from "./schema";

export type NodeTarget = {
  chapterId: string;
  nodeId: string;
};

export function resolveNodeTarget(currentChapterId: string, target: string): NodeTarget {
  const [chapterId, nodeId] = target.includes(":") ? target.split(":", 2) : [currentChapterId, target];
  return { chapterId, nodeId };
}

export function targetExists(content: GameContent, currentChapterId: string, target: string): boolean {
  const resolved = resolveNodeTarget(currentChapterId, target);
  return content.chapters.some(
    (chapter) => chapter.id === resolved.chapterId && chapter.nodes.some((node) => node.id === resolved.nodeId)
  );
}
