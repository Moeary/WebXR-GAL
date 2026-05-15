import { type CharacterDefinition, type GameContent } from "./schema";

const panoramaFiles: Record<string, string> = {
  panorama_campus_gate_morning: "shou_main_building_rain.jpg",
  panorama_sports_center_day: "shou_library_lingang.jpg",
  panorama_library_day: "shou_library_lingang.jpg",
  panorama_main_building_rain: "shou_main_building_rain.jpg"
};

export function resolvePanoramaPath(backgroundId: string | undefined): string {
  const fileName = panoramaFiles[backgroundId ?? "panorama_library_day"] ?? panoramaFiles.panorama_library_day;
  return `/assets/panoramas/${fileName}`;
}

export function resolveBgmPath(bgmId: string): string {
  return `/assets/bgm/${bgmId}.mp3`;
}

export function resolveSfxPath(sfxId: string): string {
  return `/assets/sfx/${sfxId}.mp3`;
}

export function resolveCharacterExpressionPath(character: CharacterDefinition, expression: string): string {
  const fileName = character.sprite.expressions[expression] ?? character.sprite.expressions.neutral;
  return `${character.sprite.basePath}${fileName}`;
}

export function resolveVoicePath(content: GameContent, speakerId: string, voiceFile: string): string | undefined {
  const character = content.characters.find((item) => item.id === speakerId);
  if (!character) {
    return undefined;
  }
  return `${character.voiceBasePath}${voiceFile}`;
}
