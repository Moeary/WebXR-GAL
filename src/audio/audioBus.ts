import { resolveBgmPath, resolveSfxPath } from "../engine/assetResolver";
import { type GameConfig } from "../engine/schema";

export type AudioSettings = GameConfig["audio"];

const storageKey = "shou-gal-audio-settings";

function loadStoredSettings(defaults: AudioSettings): AudioSettings {
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) {
      return defaults;
    }
    return { ...defaults, ...JSON.parse(raw) } as AudioSettings;
  } catch {
    return defaults;
  }
}

export class AudioBus {
  private unlocked = false;
  private bgm?: HTMLAudioElement;
  private voice?: HTMLAudioElement;
  private settings: AudioSettings;

  constructor(defaultSettings: AudioSettings) {
    this.settings = loadStoredSettings(defaultSettings);
  }

  getSettings(): AudioSettings {
    return this.settings;
  }

  updateSettings(settings: AudioSettings) {
    this.settings = settings;
    if (this.bgm) {
      this.bgm.volume = settings.bgmVolume;
    }
    if (this.voice) {
      this.voice.volume = settings.voiceVolume;
    }
    window.localStorage.setItem(storageKey, JSON.stringify(settings));
  }

  unlock() {
    this.unlocked = true;
  }

  playBgm(bgmId: string | undefined) {
    if (!bgmId || !this.unlocked) {
      return;
    }

    const src = resolveBgmPath(bgmId);
    if (this.bgm?.src.endsWith(src)) {
      return;
    }

    const previous = this.bgm;
    const next = new Audio(src);
    next.loop = true;
    next.volume = this.settings.bgmVolume;
    next.play().catch(() => undefined);
    this.bgm = next;

    if (previous) {
      this.fadeOutAndStop(previous);
    }
  }

  playVoice(voicePath: string | undefined) {
    if (!voicePath || !this.unlocked) {
      return;
    }

    this.voice?.pause();
    this.voice = new Audio(voicePath);
    this.voice.volume = this.settings.voiceVolume;
    this.voice.play().catch(() => undefined);
  }

  playSfx(sfxId: string | undefined) {
    if (!sfxId || !this.unlocked) {
      return;
    }

    const sfx = new Audio(resolveSfxPath(sfxId));
    sfx.volume = this.settings.sfxVolume;
    sfx.play().catch(() => undefined);
  }

  stopVoice() {
    this.voice?.pause();
    this.voice = undefined;
  }

  dispose() {
    this.bgm?.pause();
    this.voice?.pause();
    this.bgm = undefined;
    this.voice = undefined;
  }

  private fadeOutAndStop(audio: HTMLAudioElement) {
    const startVolume = audio.volume;
    const steps = 12;
    let currentStep = 0;
    const timer = window.setInterval(() => {
      currentStep += 1;
      audio.volume = Math.max(0, startVolume * (1 - currentStep / steps));
      if (currentStep >= steps) {
        window.clearInterval(timer);
        audio.pause();
      }
    }, 50);
  }
}
