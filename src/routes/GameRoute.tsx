import { useCallback, useEffect, useMemo, useState } from "react";
import { AudioBus } from "../audio/audioBus";
import { playLineVoice } from "../audio/voicePlayer";
import { ChoiceList } from "../components/ChoiceList";
import { DialogueBox } from "../components/DialogueBox";
import { GalStage } from "../components/GalStage";
import { GameControls } from "../components/GameControls";
import { getAvailableChoices } from "../engine/choiceResolver";
import { getCurrentNode } from "../engine/gameState";
import { gameContent } from "../engine/loadContent";
import { advance, choose, restart } from "../engine/reducer";
import { type CharacterDefinition, type GameContent } from "../engine/schema";

const content: GameContent = gameContent;

export function GameRoute() {
  const [state, setState] = useState(() => restart(content));
  const [autoMode, setAutoMode] = useState(false);
  const [skipMode, setSkipMode] = useState(false);
  const [logOpen, setLogOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [motionEnabled, setMotionEnabled] = useState(() => !window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [audioBus] = useState(() => new AudioBus(content.config.audio));
  const [audioSettings, setAudioSettings] = useState(() => audioBus.getSettings());

  const currentNode = getCurrentNode(content, state);
  const speaker = currentNode.type === "line" ? findCharacter(content, currentNode.speaker) : undefined;
  const choices = useMemo(
    () => (currentNode.type === "choice" ? getAvailableChoices(currentNode, state.flags) : []),
    [currentNode, state.flags]
  );

  const unlockAudio = useCallback(() => {
    audioBus.unlock();
    audioBus.playBgm(state.currentBgm);
  }, [audioBus, state.currentBgm]);

  const handleAdvance = useCallback(() => {
    unlockAudio();
    setState((current) => advance(current, content));
  }, [unlockAudio]);

  const handleChoose = useCallback(
    (choiceIndex: number) => {
      unlockAudio();
      setAutoMode(false);
      setSkipMode(false);
      setState((current) => choose(current, choiceIndex, content));
    },
    [unlockAudio]
  );

  const handleRestart = useCallback(() => {
    unlockAudio();
    setAutoMode(false);
    setSkipMode(false);
    setState(restart(content));
  }, [unlockAudio]);

  useEffect(() => {
    audioBus.playBgm(state.currentBgm);
    audioBus.playSfx(state.lastSfx);
    if (currentNode.type === "line") {
      playLineVoice(audioBus, content, currentNode);
    } else {
      audioBus.stopVoice();
    }
  }, [audioBus, currentNode, state.currentBgm, state.lastSfx]);

  useEffect(() => {
    return () => audioBus.dispose();
  }, [audioBus]);

  useEffect(() => {
    if (!autoMode || currentNode.type !== "line") {
      return undefined;
    }
    const timer = window.setTimeout(handleAdvance, 2600);
    return () => window.clearTimeout(timer);
  }, [autoMode, currentNode.type, handleAdvance, state.nodeId]);

  useEffect(() => {
    if (!skipMode || currentNode.type !== "line") {
      return undefined;
    }
    const timer = window.setTimeout(handleAdvance, 180);
    return () => window.clearTimeout(timer);
  }, [currentNode.type, handleAdvance, skipMode, state.nodeId]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setSettingsOpen((open) => !open);
        return;
      }

      if (currentNode.type === "choice" && /^[1-9]$/.test(event.key)) {
        const index = Number(event.key) - 1;
        if (index < choices.length) {
          event.preventDefault();
          handleChoose(index);
        }
        return;
      }

      if (event.key === " " || event.key === "Enter") {
        event.preventDefault();
        handleAdvance();
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [choices.length, currentNode.type, handleAdvance, handleChoose]);

  const bottomUi = useMemo(() => {
    if (currentNode.type === "line") {
      return (
        <DialogueBox
          key={currentNode.id}
          node={currentNode}
          speaker={speaker}
          textSpeed={content.config.defaultTextSpeed}
          reducedMotion={!motionEnabled}
          onAdvance={handleAdvance}
        />
      );
    }

    if (currentNode.type === "choice") {
      return <ChoiceList prompt={currentNode.text} choices={choices} onChoose={handleChoose} />;
    }

    if (currentNode.type === "ending") {
      return (
        <div className="space-y-4">
          <DialogueBox
            key={currentNode.id}
            node={currentNode}
            textSpeed={content.config.defaultTextSpeed}
            reducedMotion
            onAdvance={handleRestart}
          />
          <div className="mx-auto flex w-[min(94vw,58rem)] justify-end gap-3">
            <button className="rounded bg-white/12 px-4 py-3 text-sm font-semibold text-pearl" type="button" onClick={handleRestart}>
              重新开始
            </button>
            <a className="rounded bg-sunset px-4 py-3 text-sm font-semibold text-ocean-900" href="/">
              返回首页
            </a>
          </div>
        </div>
      );
    }

    return null;
  }, [choices, currentNode, handleAdvance, handleChoose, handleRestart, motionEnabled, speaker]);

  return (
    <GalStage
      content={content}
      currentBackground={state.currentBackground}
      motionEnabled={motionEnabled}
      visibleCharacters={state.visibleCharacters}
    >
      <GameControls
        autoMode={autoMode}
        skipMode={skipMode}
        onToggleAuto={() => {
          unlockAudio();
          setAutoMode((value) => !value);
          setSkipMode(false);
        }}
        onToggleSkip={() => {
          unlockAudio();
          setSkipMode((value) => !value);
          setAutoMode(false);
        }}
        onToggleLog={() => setLogOpen((value) => !value)}
        onToggleSettings={() => setSettingsOpen((value) => !value)}
        onRestart={handleRestart}
      />

      <div className="flex min-h-dvh flex-col justify-end px-3 pb-[env(safe-area-inset-bottom)] pt-20 md:px-6">
        {bottomUi}
      </div>

      {logOpen && (
        <aside className="absolute left-3 top-16 z-40 max-h-[58dvh] w-[min(92vw,26rem)] overflow-y-auto rounded border border-white/20 bg-ocean-900/88 p-4 shadow-glow backdrop-blur-md md:left-5 md:top-20">
          <div className="mb-3 flex items-center justify-between gap-3">
            <h2 className="font-semibold text-pearl">日志</h2>
            <button className="text-sm text-white/70 hover:text-white" type="button" onClick={() => setLogOpen(false)}>
              关闭
            </button>
          </div>
          <div className="space-y-3 text-sm leading-6 text-white/82">
            {state.history.length === 0 ? (
              <p>还没有历史对白。</p>
            ) : (
              state.history.map((item, index) => (
                <p key={`${item.nodeId}-${index}`}>
                  <span className="mr-2 font-semibold text-sunset">{displaySpeaker(content, item.speaker)}</span>
                  {item.text}
                </p>
              ))
            )}
          </div>
        </aside>
      )}

      {settingsOpen && (
        <aside className="absolute right-3 top-16 z-40 w-[min(92vw,24rem)] rounded border border-white/20 bg-ocean-900/90 p-4 shadow-glow backdrop-blur-md md:right-5 md:top-20">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="font-semibold text-pearl">设置</h2>
            <button className="text-sm text-white/70 hover:text-white" type="button" onClick={() => setSettingsOpen(false)}>
              关闭
            </button>
          </div>
          <label className="mb-4 flex items-center justify-between gap-3 text-sm">
            <span>动态背景</span>
            <input
              checked={motionEnabled}
              className="h-5 w-5 accent-sunset"
              type="checkbox"
              onChange={(event) => setMotionEnabled(event.currentTarget.checked)}
            />
          </label>
          <VolumeSlider
            label="BGM"
            value={audioSettings.bgmVolume}
            onChange={(bgmVolume) => {
              const next = { ...audioSettings, bgmVolume };
              setAudioSettings(next);
              audioBus.updateSettings(next);
            }}
          />
          <VolumeSlider
            label="Voice"
            value={audioSettings.voiceVolume}
            onChange={(voiceVolume) => {
              const next = { ...audioSettings, voiceVolume };
              setAudioSettings(next);
              audioBus.updateSettings(next);
            }}
          />
          <VolumeSlider
            label="SFX"
            value={audioSettings.sfxVolume}
            onChange={(sfxVolume) => {
              const next = { ...audioSettings, sfxVolume };
              setAudioSettings(next);
              audioBus.updateSettings(next);
            }}
          />
        </aside>
      )}
    </GalStage>
  );
}

function findCharacter(content: GameContent, characterId: string): CharacterDefinition | undefined {
  if (characterId === "narrator") {
    return undefined;
  }
  return content.characters.find((character) => character.id === characterId);
}

function displaySpeaker(content: GameContent, speakerId: string): string {
  if (speakerId === "narrator") {
    return "旁白";
  }
  if (speakerId === "choice") {
    return "选择";
  }
  return findCharacter(content, speakerId)?.displayName ?? speakerId;
}

type VolumeSliderProps = {
  label: string;
  value: number;
  onChange: (value: number) => void;
};

function VolumeSlider({ label, value, onChange }: VolumeSliderProps) {
  return (
    <label className="mb-3 block text-sm text-white/86">
      <span className="mb-2 flex items-center justify-between">
        <span>{label}</span>
        <span>{Math.round(value * 100)}%</span>
      </span>
      <input
        className="w-full accent-sunset"
        max={1}
        min={0}
        step={0.05}
        type="range"
        value={value}
        onChange={(event) => onChange(Number(event.currentTarget.value))}
      />
    </label>
  );
}
