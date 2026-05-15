import charactersJson from "../content/characters.json";
import gameConfigJson from "../content/game.config.json";
import chapter1Json from "../content/chapters/chapter1.json";
import chapter2Json from "../content/chapters/chapter2.json";
import chapter3Json from "../content/chapters/chapter3.json";
import chapter4Json from "../content/chapters/chapter4.json";
import prologueJson from "../content/chapters/prologue.json";
import {
  type Chapter,
  type CharacterDefinition,
  type GameContent,
  parseChapter,
  parseCharacters,
  parseGameConfig
} from "./schema";

export function loadGameContent(): GameContent {
  return {
    config: parseGameConfig(gameConfigJson),
    characters: parseCharacters(charactersJson),
    chapters: [
      parseChapter(prologueJson),
      parseChapter(chapter1Json),
      parseChapter(chapter2Json),
      parseChapter(chapter3Json),
      parseChapter(chapter4Json)
    ]
  };
}

export function indexCharacters(characters: CharacterDefinition[]): Map<string, CharacterDefinition> {
  return new Map(characters.map((character) => [character.id, character]));
}

export function indexChapters(chapters: Chapter[]): Map<string, Chapter> {
  return new Map(chapters.map((chapter) => [chapter.id, chapter]));
}

export const gameContent = loadGameContent();
