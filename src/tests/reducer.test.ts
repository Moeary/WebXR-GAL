import { describe, expect, it } from "vitest";
import { getCurrentNode } from "../engine/gameState";
import { gameContent } from "../engine/loadContent";
import { advance, choose, restart } from "../engine/reducer";

describe("game reducer", () => {
  it("starts at the configured prologue node and applies line visuals", () => {
    const state = restart(gameContent);
    const node = getCurrentNode(gameContent, state);

    expect(node.id).toBe("p001");
    expect(state.currentBackground).toBe("panorama_library_day");
    expect(state.currentBgm).toBe("morning_breeze");
  });

  it("advances dialogue into a choice", () => {
    const start = restart(gameContent);
    const afterFirst = advance(start, gameContent);
    const afterSecond = advance(afterFirst, gameContent);
    const node = getCurrentNode(gameContent, afterSecond);

    expect(node.type).toBe("choice");
    expect(afterSecond.visibleCharacters[0]).toMatchObject({
      characterId: "xieyin",
      expression: "proud",
      position: "front"
    });
  });

  it("applies choice flags and branches", () => {
    const start = restart(gameContent);
    const choiceState = advance(advance(start, gameContent), gameContent);
    const branchState = choose(choiceState, 0, gameContent);
    const node = getCurrentNode(gameContent, branchState);

    expect(node.id).toBe("p004a");
    expect(branchState.flags.xieyin_affection).toBe(1);
    expect(branchState.flags.chose_order).toBe(true);
  });

  it("auto-applies event nodes while preserving serializable state", () => {
    const start = restart(gameContent);
    const choiceState = advance(advance(start, gameContent), gameContent);
    const branchLine = choose(choiceState, 0, gameContent);
    const afterBranchLine = advance(branchLine, gameContent);

    expect(afterBranchLine.nodeId).toBe("p006");
    expect(afterBranchLine.flags.trusted_aquatic_secret).toBe(true);
    expect(JSON.parse(JSON.stringify(afterBranchLine))).toMatchObject({ nodeId: "p006" });
  });

  it("continues from the prologue into the chapter 1 completion beat", () => {
    let state = restart(gameContent);

    state = advanceUntilChoice(state);
    state = choose(state, 0, gameContent);
    state = advanceUntilChoice(state);

    expect(state.chapterId).toBe("chapter1");
    expect(state.nodeId).toBe("c108");

    state = choose(state, 2, gameContent);
    state = advanceUntilChoice(state);

    expect(state.nodeId).toBe("c117");

    state = choose(state, 0, gameContent);
    state = advanceUntilNode(state, "chapter1", "c123");

    const node = getCurrentNode(gameContent, state);
    expect(state.chapterId).toBe("chapter1");
    expect(state.nodeId).toBe("c123");
    expect(node.type).toBe("line");
    expect(node.type === "line" ? node.text : "").toContain("Chapter 1 完成");
    expect(state.flags.chapter1_complete).toBe(true);
    expect(state.flags.noticed_aku_aura).toBe(true);
  });

  it("plays through the remaining chapters into the demo finale", () => {
    let state = restart(gameContent);

    state = advanceUntilChoice(state);
    state = choose(state, 0, gameContent);

    state = advanceUntilChoice(state);
    state = choose(state, 2, gameContent);

    state = advanceUntilChoice(state);
    state = choose(state, 0, gameContent);

    state = advanceUntilChoice(state);
    expect(state.chapterId).toBe("chapter2");
    expect(state.nodeId).toBe("c205");
    state = choose(state, 0, gameContent);

    state = advanceUntilChoice(state);
    expect(state.nodeId).toBe("c211");
    state = choose(state, 2, gameContent);

    state = advanceUntilChoice(state);
    expect(state.chapterId).toBe("chapter3");
    expect(state.nodeId).toBe("c306");
    state = choose(state, 1, gameContent);

    state = advanceUntilChoice(state);
    expect(state.nodeId).toBe("c310");
    state = choose(state, 1, gameContent);

    state = advanceUntilChoice(state);
    expect(state.chapterId).toBe("chapter4");
    expect(state.nodeId).toBe("c407");
    state = choose(state, 2, gameContent);

    state = advanceUntilEnding(state);

    const node = getCurrentNode(gameContent, state);
    expect(state.chapterId).toBe("chapter4");
    expect(state.nodeId).toBe("c422");
    expect(node.type).toBe("ending");
    expect(state.flags.chapter2_complete).toBe(true);
    expect(state.flags.chapter3_complete).toBe(true);
    expect(state.flags.demo_complete).toBe(true);
    expect(state.flags.final_focus).toBe("huilan");
  });
});

function advanceUntilChoice(state: ReturnType<typeof restart>) {
  let current = state;
  for (let index = 0; index < 80; index += 1) {
    const node = getCurrentNode(gameContent, current);
    if (node.type === "choice") {
      return current;
    }
    current = advance(current, gameContent);
  }
  throw new Error("Expected to reach a choice node");
}

function advanceUntilNode(state: ReturnType<typeof restart>, chapterId: string, nodeId: string) {
  let current = state;
  for (let index = 0; index < 80; index += 1) {
    if (current.chapterId === chapterId && current.nodeId === nodeId) {
      return current;
    }
    current = advance(current, gameContent);
  }
  throw new Error(`Expected to reach ${chapterId}.${nodeId}`);
}

function advanceUntilEnding(state: ReturnType<typeof restart>) {
  let current = state;
  for (let index = 0; index < 120; index += 1) {
    const node = getCurrentNode(gameContent, current);
    if (node.type === "ending") {
      return current;
    }
    current = advance(current, gameContent);
  }
  throw new Error("Expected to reach an ending node");
}
