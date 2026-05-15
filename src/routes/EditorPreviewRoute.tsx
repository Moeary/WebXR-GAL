import { gameContent } from "../engine/loadContent";

export function EditorPreviewRoute() {
  const chapter = gameContent.chapters[0];

  return (
    <main className="min-h-dvh bg-[#f6fbff] px-4 py-6 text-ocean-900 md:px-8">
      <div className="mx-auto max-w-5xl">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-ocean-700">JSON 内容预览</p>
            <h1 className="text-2xl font-bold">{gameContent.config.title}</h1>
          </div>
          <a className="rounded bg-ocean-900 px-4 py-2 text-sm font-semibold text-pearl" href="/">
            返回首页
          </a>
        </div>
        <section className="mb-6 rounded border border-ocean-100 bg-white p-4">
          <h2 className="mb-2 text-lg font-semibold">角色</h2>
          <div className="grid gap-3 md:grid-cols-2">
            {gameContent.characters.map((character) => (
              <article className="rounded border border-ocean-100 p-3" key={character.id}>
                <div className="mb-1 flex items-center gap-2">
                  <span className="h-3 w-3 rounded-full" style={{ backgroundColor: character.color }} />
                  <h3 className="font-semibold">{character.displayName}</h3>
                  <span className="text-sm text-ocean-700">{character.age}+</span>
                </div>
                <p className="text-sm leading-6 text-slate-700">{character.bio}</p>
              </article>
            ))}
          </div>
        </section>
        <section className="rounded border border-ocean-100 bg-white p-4">
          <h2 className="mb-2 text-lg font-semibold">
            {chapter.title} · {chapter.nodes.length} nodes
          </h2>
          <ol className="space-y-2">
            {chapter.nodes.map((node) => (
              <li className="rounded border border-ocean-100 bg-ocean-50 p-3 text-sm" key={node.id}>
                <span className="mr-2 font-mono text-ocean-700">{node.id}</span>
                <span className="mr-2 rounded bg-white px-2 py-0.5 font-semibold">{node.type}</span>
                {node.type === "line"
                  ? node.text
                  : node.type === "choice"
                    ? (node.text ?? "choice")
                    : node.type === "ending"
                      ? node.title
                      : "event"}
              </li>
            ))}
          </ol>
        </section>
      </div>
    </main>
  );
}
