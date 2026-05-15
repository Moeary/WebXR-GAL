import { getAvailableChoices } from "./choiceResolver";
import { getCurrentNode, getNode, type GameState, type VisibleCharacter } from "./gameState";
import { resolveNodeTarget } from "./nodeTarget";
import { type EventNode, type GameContent, type LineNode, type StoryNode } from "./schema";

const maxAutoTransitions = 25;

function defaultFlags(): GameState["flags"] {
  return {
    xieyin_affection: 0,
    aku_affection: 0,
    mako_affection: 0,
    huilan_affection: 0,
    trusted_aquatic_secret: false,
    chose_order: false,
    chose_speed: false,
    chose_memory: false,
    chose_science: false,
    chose_campus_life: false
  };
}

function firstExpression(content: GameContent, characterId: string): string {
  const character = content.characters.find((item) => item.id === characterId);
  if (!character) {
    return "neutral";
  }
  return Object.keys(character.sprite.expressions)[0] ?? "neutral";
}

function upsertVisibleCharacter(
  characters: VisibleCharacter[],
  nextCharacter: VisibleCharacter
): VisibleCharacter[] {
  const rest = characters.filter((character) => character.characterId !== nextCharacter.characterId);
  return [...rest, nextCharacter];
}

function applyLineVisuals(state: GameState, node: LineNode, content: GameContent): GameState {
  const nextState: GameState = {
    ...state,
    currentBackground: node.background ?? state.currentBackground,
    currentBgm: node.bgm ?? state.currentBgm,
    lastSfx: node.sfx,
    lastVoice: node.voice
  };

  if (node.setFlags) {
    nextState.flags = { ...nextState.flags, ...node.setFlags };
  }

  if (node.speaker === "narrator") {
    return nextState;
  }

  if (node.exit) {
    return {
      ...nextState,
      visibleCharacters: nextState.visibleCharacters.filter((character) => character.characterId !== node.speaker)
    };
  }

  const existing = nextState.visibleCharacters.find((character) => character.characterId === node.speaker);
  const character: VisibleCharacter = {
    characterId: node.speaker,
    expression: node.expression ?? existing?.expression ?? firstExpression(content, node.speaker),
    position: node.position ?? existing?.position ?? "front"
  };

  return {
    ...nextState,
    visibleCharacters: upsertVisibleCharacter(nextState.visibleCharacters, character)
  };
}

export function applyEvent(state: GameState, eventNode: EventNode): GameState {
  return {
    ...state,
    currentBackground: eventNode.background ?? state.currentBackground,
    currentBgm: eventNode.bgm ?? state.currentBgm,
    lastSfx: eventNode.sfx,
    flags: eventNode.setFlags ? { ...state.flags, ...eventNode.setFlags } : state.flags,
    visibleCharacters: eventNode.visibleCharacters ?? state.visibleCharacters
  };
}

function enterNode(content: GameContent, state: GameState, target: string, depth = 0): GameState {
  const { chapterId, nodeId } = resolveNodeTarget(state.chapterId, target);
  if (depth > maxAutoTransitions) {
    throw new Error(`Too many automatic event transitions near ${chapterId}.${nodeId}`);
  }

  const node: StoryNode = getNode(content, chapterId, nodeId);
  const stateAtNode: GameState = { ...state, chapterId, nodeId };

  if (node.type === "event") {
    const nextState = applyEvent(stateAtNode, node);
    return enterNode(content, nextState, node.next, depth + 1);
  }

  if (node.type === "line") {
    return applyLineVisuals(stateAtNode, node, content);
  }

  return {
    ...stateAtNode,
    lastSfx: undefined,
    lastVoice: undefined
  };
}

export function restart(content: GameContent): GameState {
  const initial: GameState = {
    chapterId: content.config.startChapter,
    nodeId: content.config.startNode,
    history: [],
    flags: defaultFlags(),
    visibleCharacters: []
  };
  return enterNode(content, initial, content.config.startNode);
}

export function advance(state: GameState, content: GameContent): GameState {
  const node = getCurrentNode(content, state);

  if (node.type !== "line") {
    return state;
  }

  const history = [
    ...state.history,
    {
      nodeId: node.id,
      speaker: node.speaker,
      text: node.text
    }
  ];

  return enterNode(content, { ...state, history }, node.next);
}

export function choose(state: GameState, choiceIndex: number, content: GameContent): GameState {
  const node = getCurrentNode(content, state);
  if (node.type !== "choice") {
    return state;
  }

  const availableChoices = getAvailableChoices(node, state.flags);
  const choice = availableChoices[choiceIndex];
  if (!choice) {
    return state;
  }

  const flags = choice.setFlags ? { ...state.flags, ...choice.setFlags } : state.flags;
  const history = [
    ...state.history,
    {
      nodeId: node.id,
      speaker: "choice",
      text: choice.label
    }
  ];

  return enterNode(content, { ...state, flags, history }, choice.next);
}
