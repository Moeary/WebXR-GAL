import { lazy, Suspense, useMemo } from "react";
import { LoadingOverlay } from "./components/LoadingOverlay";
import { EditorPreviewRoute } from "./routes/EditorPreviewRoute";
import { GameRoute } from "./routes/GameRoute";
import { HomeRoute } from "./routes/HomeRoute";

const VrRoute = lazy(() => import("./routes/VrRoute").then((module) => ({ default: module.VrRoute })));

export function App() {
  const path = useMemo(() => window.location.pathname, []);

  if (path.startsWith("/game")) {
    return <GameRoute />;
  }

  if (path.startsWith("/vr")) {
    return (
      <Suspense fallback={<LoadingOverlay label="正在载入 360° 预览" />}>
        <VrRoute />
      </Suspense>
    );
  }

  if (path.startsWith("/editor")) {
    return <EditorPreviewRoute />;
  }

  return <HomeRoute />;
}
