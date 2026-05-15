import { describe, expect, it } from "vitest";
import { getNode } from "../engine/gameState";
import { gameContent } from "../engine/loadContent";
import { targetExists } from "../engine/nodeTarget";
import { parseChapter } from "../engine/schema";

describe("content validation", () => {
  it("loads valid game config, characters, and chapters", () => {
    expect(gameContent.config.gameId).toBe("shou-aquatic-demo");
    expect(gameContent.characters).toHaveLength(4);
    expect(gameContent.chapters).toHaveLength(5);
  });

  it("keeps chapter and node IDs unique", () => {
    const chapterIds = new Set(gameContent.chapters.map((chapter) => chapter.id));
    expect(chapterIds.size).toBe(gameContent.chapters.length);

    for (const chapter of gameContent.chapters) {
      const nodeIds = new Set(chapter.nodes.map((node) => node.id));
      expect(nodeIds.size, `duplicate node ID in chapter ${chapter.id}`).toBe(chapter.nodes.length);
    }
  });

  it("start chapter and start node exist", () => {
    expect(() => getNode(gameContent, gameContent.config.startChapter, gameContent.config.startNode)).not.toThrow();
  });

  it("resolves next targets, speakers, expressions, and adult romanceable characters", () => {
    const characterIds = new Set(gameContent.characters.map((character) => character.id));

    for (const character of gameContent.characters) {
      expect(character.age, `${character.id} must be adult`).toBeGreaterThanOrEqual(18);
    }

    for (const chapter of gameContent.chapters) {
      for (const node of chapter.nodes) {
        if ((node.type === "line" || node.type === "event") && "next" in node) {
          expect(targetExists(gameContent, chapter.id, node.next), `${chapter.id}.${node.id}.next -> ${node.next}`).toBe(
            true
          );
        }

        if (node.type === "choice") {
          expect(node.choices.length, `${chapter.id}.${node.id}.choices`).toBeGreaterThan(0);
          for (const choice of node.choices) {
            expect(
              targetExists(gameContent, chapter.id, choice.next),
              `${chapter.id}.${node.id}.choice.next -> ${choice.next}`
            ).toBe(true);
          }
        }

        if (node.type === "line" && node.speaker !== "narrator") {
          expect(characterIds.has(node.speaker), `${chapter.id}.${node.id}.speaker`).toBe(true);
          const character = gameContent.characters.find((item) => item.id === node.speaker);
          if (node.expression) {
            expect(character?.sprite.expressions[node.expression], `${chapter.id}.${node.id}.expression`).toBeTruthy();
          }
        }

        if (node.type === "event" && node.visibleCharacters) {
          for (const visibleCharacter of node.visibleCharacters) {
            expect(characterIds.has(visibleCharacter.characterId), `${chapter.id}.${node.id}.visibleCharacters`).toBe(true);
            const character = gameContent.characters.find((item) => item.id === visibleCharacter.characterId);
            expect(
              character?.sprite.expressions[visibleCharacter.expression],
              `${chapter.id}.${node.id}.${visibleCharacter.characterId}.expression`
            ).toBeTruthy();
          }
        }
      }
    }
  });

  it("reports schema paths with chapter context", () => {
    expect(() => parseChapter({ id: "broken", title: "Broken", nodes: [{ id: "x", type: "choice", choices: [] }] })).toThrow(
      /chapter:broken nodes\.0\.choices/
    );
  });
});
