import { useCallback, useEffect, useRef, useState } from "react";
import { ChoiceList } from "../components/ChoiceList";
import { DialogueBox } from "../components/DialogueBox";
import { getAvailableChoices } from "../engine/choiceResolver";
import { getCurrentNode } from "../engine/gameState";
import { gameContent } from "../engine/loadContent";
import { advance, choose, restart } from "../engine/reducer";
import { createVrScene, type VrSceneController } from "../vr/createVrScene";

export function VrRoute() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const controllerRef = useRef<VrSceneController | null>(null);
  const [state, setState] = useState(() => restart(gameContent));
  const [webXrSupported, setWebXrSupported] = useState<boolean | undefined>(undefined);
  const node = getCurrentNode(gameContent, state);
  const choices = node.type === "choice" ? getAvailableChoices(node, state.flags) : [];
  const speaker =
    node.type === "line" && node.speaker !== "narrator"
      ? gameContent.characters.find((character) => character.id === node.speaker)
      : undefined;

  const handleAdvance = useCallback(() => {
    setState((current) => advance(current, gameContent));
  }, []);

  const handleChoose = useCallback((choiceIndex: number) => {
    setState((current) => choose(current, choiceIndex, gameContent));
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || controllerRef.current) {
      return undefined;
    }

    controllerRef.current = createVrScene({
      container,
      content: gameContent,
      state,
      node,
      onAdvance: handleAdvance,
      onWebXrSupport: setWebXrSupported
    });

    return () => {
      controllerRef.current?.dispose();
      controllerRef.current = null;
    };
  }, [handleAdvance, node, state]);

  useEffect(() => {
    controllerRef.current?.update(state, node);
  }, [node, state]);

  return (
    <main className="relative h-dvh overflow-hidden bg-ocean-900 text-pearl">
      <div ref={containerRef} className="absolute inset-0" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_40%,rgba(5,20,35,0.24))]" />
      <a
        className="absolute left-3 top-3 z-30 rounded border border-white/20 bg-ocean-900/76 px-3 py-2 text-sm font-semibold backdrop-blur-md hover:bg-white/12"
        href="/"
      >
        返回首页
      </a>
      {webXrSupported === false && (
        <p className="absolute right-3 top-3 z-30 max-w-[min(70vw,26rem)] rounded border border-white/20 bg-ocean-900/76 px-3 py-2 text-xs leading-5 text-white/82 backdrop-blur-md">
          当前浏览器不支持沉浸式 VR，可继续使用 360° 预览模式。
        </p>
      )}
      <section className="absolute inset-x-0 bottom-0 z-20 px-3 pb-4 md:px-6">
        {node.type === "line" && (
          <DialogueBox
            key={node.id}
            node={node}
            speaker={speaker}
            textSpeed={gameContent.config.defaultTextSpeed}
            reducedMotion
            onAdvance={handleAdvance}
          />
        )}
        {node.type === "choice" && <ChoiceList prompt={node.text} choices={choices} onChoose={handleChoose} />}
        {node.type === "ending" && (
          <div className="space-y-3">
            <DialogueBox
              key={node.id}
              node={node}
              textSpeed={gameContent.config.defaultTextSpeed}
              reducedMotion
              onAdvance={() => setState(restart(gameContent))}
            />
            <div className="mx-auto flex w-[min(94vw,58rem)] justify-end">
              <button
                className="rounded bg-sunset px-4 py-3 text-sm font-semibold text-ocean-900"
                type="button"
                onClick={() => setState(restart(gameContent))}
              >
                重新开始
              </button>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
