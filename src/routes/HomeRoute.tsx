import { ArrowRight, Glasses, PenLine } from "lucide-react";
import { resolvePanoramaPath } from "../engine/assetResolver";
import { gameContent } from "../engine/loadContent";

export function HomeRoute() {
  return (
    <main className="relative min-h-dvh overflow-hidden bg-ocean-900 text-pearl">
      <img
        className="absolute inset-0 h-full w-full object-cover"
        src={resolvePanoramaPath("panorama_library_day")}
        alt=""
        draggable={false}
      />
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(5,20,35,0.82),rgba(5,20,35,0.34)_62%,rgba(5,20,35,0.12))]" />
      <section className="relative z-10 flex min-h-dvh max-w-4xl flex-col justify-center px-6 py-12 md:px-12">
        <p className="mb-3 max-w-xl text-sm font-semibold text-sunset">非官方 fan prototype</p>
        <h1 className="max-w-3xl text-4xl font-bold leading-tight text-pearl md:text-6xl">{gameContent.config.title}</h1>
        <p className="mt-5 max-w-2xl text-base leading-8 text-white/82 md:text-lg">
          临港海风、社团招新、食堂潮汐，以及一张只有你能读完的水生生物叙事社报名表。
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <a
            className="inline-flex items-center gap-2 rounded bg-sunset px-5 py-3 text-sm font-bold text-ocean-900 shadow-glow transition hover:brightness-110"
            href="/game"
          >
            开始 Demo
            <ArrowRight aria-hidden size={18} />
          </a>
          <a
            className="inline-flex items-center gap-2 rounded border border-white/24 bg-white/10 px-5 py-3 text-sm font-bold text-pearl transition hover:bg-white/16"
            href="/vr"
          >
            360° 预览
            <Glasses aria-hidden size={18} />
          </a>
          <a
            className="inline-flex items-center gap-2 rounded border border-white/24 bg-white/10 px-5 py-3 text-sm font-bold text-pearl transition hover:bg-white/16"
            href="/editor"
          >
            内容预览
            <PenLine aria-hidden size={18} />
          </a>
        </div>
      </section>
    </main>
  );
}
