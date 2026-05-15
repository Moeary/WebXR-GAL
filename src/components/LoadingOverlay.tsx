type LoadingOverlayProps = {
  label?: string;
};

export function LoadingOverlay({ label = "正在载入" }: LoadingOverlayProps) {
  return (
    <div className="grid min-h-dvh place-items-center bg-ocean-900 text-pearl">
      <div className="flex items-center gap-3 rounded bg-white/10 px-4 py-3 text-sm shadow-glow">
        <span className="h-3 w-3 animate-ping rounded-full bg-sunset" />
        <span>{label}</span>
      </div>
    </div>
  );
}
