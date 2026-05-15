import { useEffect, useMemo, useState } from "react";
import { type CharacterDefinition, type EndingNode, type LineNode } from "../engine/schema";

type DialogueBoxProps = {
  node: LineNode | EndingNode;
  speaker?: CharacterDefinition;
  textSpeed: number;
  reducedMotion: boolean;
  onAdvance: () => void;
};

export function DialogueBox({ node, speaker, textSpeed, reducedMotion, onAdvance }: DialogueBoxProps) {
  const text = node.text;
  const [visibleCount, setVisibleCount] = useState(0);
  const isEnding = node.type === "ending";
  const displayCount = reducedMotion ? text.length : visibleCount;
  const shownText = useMemo(() => text.slice(0, displayCount), [displayCount, text]);
  const speakerName = isEnding ? node.title : speaker?.displayName ?? (node.speaker === "narrator" ? "旁白" : node.speaker);
  const speakerColor = speaker?.color ?? "#FF9A5C";
  const isComplete = displayCount >= text.length;

  useEffect(() => {
    if (reducedMotion || isComplete) {
      return undefined;
    }

    const delay = Math.max(12, 1000 / textSpeed);
    const timer = window.setInterval(() => {
      setVisibleCount((current) => Math.min(text.length, current + 1));
    }, delay);

    return () => window.clearInterval(timer);
  }, [isComplete, reducedMotion, text.length, textSpeed]);

  function handleAdvance() {
    if (!isComplete) {
      setVisibleCount(text.length);
      return;
    }
    onAdvance();
  }

  return (
    <button
      className="mx-auto mb-4 block w-[min(94vw,58rem)] rounded border border-white/20 bg-ocean-900/78 p-4 text-left shadow-glow backdrop-blur-md transition hover:border-white/40 focus:outline-none focus:ring-2 focus:ring-sunset md:mb-6 md:p-5"
      type="button"
      onClick={handleAdvance}
      aria-label="推进对白"
    >
      <div className="mb-2 flex items-center justify-between gap-3">
        <span className="text-base font-semibold md:text-lg" style={{ color: speakerColor }}>
          {speakerName}
        </span>
        <span className="text-xs text-white/60">{isComplete ? "Space / Enter" : "点击显示全文"}</span>
      </div>
      <p className="min-h-[4.5rem] text-pretty text-base leading-8 text-pearl md:text-lg md:leading-9">
        {shownText}
        {!isComplete && <span className="ml-1 inline-block h-5 w-2 animate-pulse bg-sunset align-middle" />}
      </p>
    </button>
  );
}
