import { BookOpenText, FastForward, Pause, Play, RotateCcw, Settings } from "lucide-react";
import { type ReactNode } from "react";

type GameControlsProps = {
  autoMode: boolean;
  skipMode: boolean;
  onToggleAuto: () => void;
  onToggleSkip: () => void;
  onToggleLog: () => void;
  onToggleSettings: () => void;
  onRestart: () => void;
};

export function GameControls({
  autoMode,
  skipMode,
  onToggleAuto,
  onToggleSkip,
  onToggleLog,
  onToggleSettings,
  onRestart
}: GameControlsProps) {
  return (
    <nav className="absolute right-3 top-3 z-30 flex max-w-[calc(100vw-1.5rem)] flex-wrap justify-end gap-2 md:right-5 md:top-5">
      <ControlButton
        title={autoMode ? "暂停自动" : "自动"}
        active={autoMode}
        onClick={onToggleAuto}
        icon={autoMode ? <Pause aria-hidden size={16} /> : <Play aria-hidden size={16} />}
      />
      <ControlButton
        title="快进"
        active={skipMode}
        onClick={onToggleSkip}
        icon={<FastForward aria-hidden size={16} />}
      />
      <ControlButton title="日志" onClick={onToggleLog} icon={<BookOpenText aria-hidden size={16} />} />
      <ControlButton title="设置" onClick={onToggleSettings} icon={<Settings aria-hidden size={16} />} />
      <ControlButton title="重开" onClick={onRestart} icon={<RotateCcw aria-hidden size={16} />} />
    </nav>
  );
}

type ControlButtonProps = {
  title: string;
  active?: boolean;
  icon: ReactNode;
  onClick: () => void;
};

function ControlButton({ title, active = false, icon, onClick }: ControlButtonProps) {
  return (
    <button
      className={`inline-flex h-10 items-center gap-1.5 rounded border px-3 text-xs font-semibold shadow transition focus:outline-none focus:ring-2 focus:ring-sunset ${
        active ? "border-sunset bg-sunset text-ocean-900" : "border-white/20 bg-ocean-900/70 text-pearl hover:bg-white/14"
      }`}
      type="button"
      title={title}
      aria-label={title}
      onClick={onClick}
    >
      {icon}
      <span>{title}</span>
    </button>
  );
}
