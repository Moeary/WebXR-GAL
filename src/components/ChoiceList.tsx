import { type ChoiceOption } from "../engine/schema";

type ChoiceListProps = {
  prompt?: string;
  choices: ChoiceOption[];
  onChoose: (choiceIndex: number) => void;
};

export function ChoiceList({ prompt, choices, onChoose }: ChoiceListProps) {
  return (
    <section className="mx-auto mb-5 w-[min(92vw,42rem)] rounded border border-white/20 bg-ocean-900/82 p-4 shadow-glow backdrop-blur-md md:mb-8 md:p-5">
      {prompt && <h2 className="mb-3 text-base font-semibold text-pearl md:text-lg">{prompt}</h2>}
      <div className="grid gap-3">
        {choices.map((choice, index) => (
          <button
            className="rounded border border-white/20 bg-white/10 px-4 py-3 text-left text-sm font-medium text-pearl transition hover:border-sunset hover:bg-sunset/18 focus:outline-none focus:ring-2 focus:ring-sunset md:text-base"
            key={choice.label}
            type="button"
            onClick={() => onChoose(index)}
          >
            <span className="mr-3 inline-grid h-6 w-6 place-items-center rounded bg-white/12 text-xs text-white/75">
              {index + 1}
            </span>
            {choice.label}
          </button>
        ))}
      </div>
    </section>
  );
}
