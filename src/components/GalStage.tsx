import { type GameContent } from "../engine/schema";
import { type ReactNode } from "react";
import { type VisibleCharacter } from "../engine/gameState";
import { ThreeGalStage } from "./ThreeGalStage";

type GalStageProps = {
  content: GameContent;
  currentBackground?: string;
  motionEnabled: boolean;
  visibleCharacters: VisibleCharacter[];
  children: ReactNode;
};

export function GalStage({
  content,
  currentBackground,
  motionEnabled,
  visibleCharacters,
  children
}: GalStageProps) {
  return (
    <main className="relative min-h-dvh overflow-hidden bg-ocean-900 text-pearl">
      <ThreeGalStage
        content={content}
        currentBackground={currentBackground}
        motionEnabled={motionEnabled}
        visibleCharacters={visibleCharacters}
      />
      <div className="absolute inset-0 z-10 bg-[linear-gradient(180deg,rgba(5,20,35,0.02),rgba(5,20,35,0.06)_48%,rgba(5,20,35,0.58))]" />
      <div className="relative z-20 min-h-dvh">{children}</div>
    </main>
  );
}
