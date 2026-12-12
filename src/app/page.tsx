import { GhatsScene } from "@/components/GhatsScene";
import { TripRequestForm } from "@/components/TripRequestForm";

export default function Home() {
  return (
    <main className="flex min-h-dvh flex-col">
      <div className="mx-auto w-full max-w-3xl flex-1 px-5 pt-8 pb-10 sm:pt-12">
        <p className="font-display text-2xl font-bold">Tripzy</p>
        <h1 className="mt-10 font-display text-4xl leading-[1.08] font-bold text-balance sm:text-6xl">
          You organise the trip. Tripzy does the running around.
        </h1>
        <p className="mt-5 mb-8 max-w-xl text-xl leading-relaxed text-ink-soft">
          Describe it once. Tripzy plans it, checks the budget, weather and travel time, and fixes
          whatever doesn&apos;t fit.
        </p>
        <TripRequestForm />
      </div>
      <GhatsScene />
    </main>
  );
}
