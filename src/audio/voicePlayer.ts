import { resolveVoicePath } from "../engine/assetResolver";
import { type GameContent, type LineNode } from "../engine/schema";
import { type AudioBus } from "./audioBus";

export function playLineVoice(audioBus: AudioBus, content: GameContent, node: LineNode) {
  if (node.speaker === "narrator" || !node.voice) {
    audioBus.stopVoice();
    return;
  }

  audioBus.playVoice(resolveVoicePath(content, node.speaker, node.voice));
}
