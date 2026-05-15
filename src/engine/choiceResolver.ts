import { type ChoiceNode, type ChoiceOption, type Flags } from "./schema";

export function isConditionMet(condition: Flags | undefined, flags: Flags): boolean {
  if (!condition) {
    return true;
  }

  return Object.entries(condition).every(([key, expected]) => flags[key] === expected);
}

export function getAvailableChoices(node: ChoiceNode, flags: Flags): ChoiceOption[] {
  return node.choices.filter((choice) => isConditionMet(choice.condition, flags));
}
