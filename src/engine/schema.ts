import { z } from "zod";

export const flagValueSchema = z.union([z.boolean(), z.number(), z.string()]);
export const flagsSchema = z.record(z.string(), flagValueSchema);

export const positionSchema = z.enum(["front", "front-left", "front-right", "left", "right"]);

export const audioSettingsSchema = z.object({
  bgmVolume: z.number().min(0).max(1),
  voiceVolume: z.number().min(0).max(1),
  sfxVolume: z.number().min(0).max(1)
});

export const gameConfigSchema = z.object({
  gameId: z.string().min(1),
  title: z.string().min(1),
  contentVersion: z.number().int().positive(),
  startChapter: z.string().min(1),
  startNode: z.string().min(1),
  defaultTextSpeed: z.number().positive(),
  audio: audioSettingsSchema,
  routes: z.object({
    web: z.string().startsWith("/"),
    vr: z.string().startsWith("/")
  })
});

export const characterSchema = z.object({
  id: z.string().min(1),
  displayName: z.string().min(1),
  species: z.string().min(1),
  age: z.number().int().min(18),
  role: z.string().min(1),
  bio: z.string().min(1),
  sprite: z.object({
    basePath: z.string().min(1),
    expressions: z.record(z.string(), z.string().min(1)).refine((value) => Object.keys(value).length > 0, {
      message: "at least one expression is required"
    })
  }),
  voiceBasePath: z.string().min(1),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/)
});

const baseNodeSchema = z.object({
  id: z.string().min(1)
});

export const lineNodeSchema = baseNodeSchema.extend({
  type: z.literal("line"),
  speaker: z.union([z.literal("narrator"), z.string().min(1)]),
  text: z.string().min(1),
  background: z.string().min(1).optional(),
  bgm: z.string().min(1).optional(),
  sfx: z.string().min(1).optional(),
  voice: z.string().min(1).optional(),
  expression: z.string().min(1).optional(),
  position: positionSchema.optional(),
  enter: z.boolean().optional(),
  exit: z.boolean().optional(),
  setFlags: flagsSchema.optional(),
  next: z.string().min(1)
});

export const choiceOptionSchema = z.object({
  label: z.string().min(1),
  condition: flagsSchema.optional(),
  setFlags: flagsSchema.optional(),
  next: z.string().min(1)
});

export const choiceNodeSchema = baseNodeSchema.extend({
  type: z.literal("choice"),
  text: z.string().min(1).optional(),
  choices: z.array(choiceOptionSchema).min(1)
});

export const eventCharacterSchema = z.object({
  characterId: z.string().min(1),
  expression: z.string().min(1),
  position: positionSchema
});

export const eventNodeSchema = baseNodeSchema.extend({
  type: z.literal("event"),
  background: z.string().min(1).optional(),
  bgm: z.string().min(1).optional(),
  sfx: z.string().min(1).optional(),
  setFlags: flagsSchema.optional(),
  visibleCharacters: z.array(eventCharacterSchema).optional(),
  next: z.string().min(1)
});

export const endingNodeSchema = baseNodeSchema.extend({
  type: z.literal("ending"),
  title: z.string().min(1),
  text: z.string().min(1)
});

export const nodeSchema = z.discriminatedUnion("type", [
  lineNodeSchema,
  choiceNodeSchema,
  eventNodeSchema,
  endingNodeSchema
]);

export const chapterSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  nodes: z.array(nodeSchema).min(1)
});

export type FlagValue = z.infer<typeof flagValueSchema>;
export type Flags = z.infer<typeof flagsSchema>;
export type GameConfig = z.infer<typeof gameConfigSchema>;
export type CharacterDefinition = z.infer<typeof characterSchema>;
export type Position = z.infer<typeof positionSchema>;
export type LineNode = z.infer<typeof lineNodeSchema>;
export type ChoiceOption = z.infer<typeof choiceOptionSchema>;
export type ChoiceNode = z.infer<typeof choiceNodeSchema>;
export type EventNode = z.infer<typeof eventNodeSchema>;
export type EndingNode = z.infer<typeof endingNodeSchema>;
export type StoryNode = z.infer<typeof nodeSchema>;
export type Chapter = z.infer<typeof chapterSchema>;

export type GameContent = {
  config: GameConfig;
  characters: CharacterDefinition[];
  chapters: Chapter[];
};

export function formatZodIssues(error: z.ZodError, context: string): string {
  return error.issues
    .map((issue) => {
      const path = issue.path.length > 0 ? issue.path.join(".") : "(root)";
      return `${context} ${path}: ${issue.message}`;
    })
    .join("\n");
}

export function parseGameConfig(input: unknown): GameConfig {
  const result = gameConfigSchema.safeParse(input);
  if (!result.success) {
    throw new Error(formatZodIssues(result.error, "game.config"));
  }
  return result.data;
}

export function parseCharacters(input: unknown): CharacterDefinition[] {
  const result = z.array(characterSchema).safeParse(input);
  if (!result.success) {
    throw new Error(formatZodIssues(result.error, "characters"));
  }
  return result.data;
}

export function parseChapter(input: unknown): Chapter {
  const result = chapterSchema.safeParse(input);
  if (!result.success) {
    const rawChapter = typeof input === "object" && input !== null && "id" in input ? String(input.id) : "unknown";
    throw new Error(formatZodIssues(result.error, `chapter:${rawChapter}`));
  }
  return result.data;
}
