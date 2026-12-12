"use client";

import { useRef, useState, type FormEvent } from "react";

const EXAMPLES = [
  {
    label: "Weekend in the hills",
    text: "2 days from Mumbai for 6 people, ₹3,000 each, next weekend. Two are vegetarian.",
  },
  {
    label: "Beach on a budget",
    text: "3 days in Alibaug for 8 college friends, ₹4,500 each. We want beaches and a fort.",
  },
  {
    label: "One-day trek",
    text: "A one-day trek near Pune for 5 people, ₹1,000 each, this Saturday. One person is a beginner.",
  },
];

export function TripRequestForm() {
  const [request, setRequest] = useState("");
  const [message, setMessage] = useState("");
  const inputRef = useRef<HTMLTextAreaElement>(null);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!request.trim()) {
      setMessage("Describe your trip first, or pick an example.");
      inputRef.current?.focus();
      return;
    }
    // Replaced by the agent in Phase 3.
    setMessage("The planning agent isn't connected yet. It arrives in the next update.");
  }

  function pickExample(text: string) {
    setRequest(text);
    setMessage("");
    inputRef.current?.focus();
  }

  return (
    <div>
      <form onSubmit={handleSubmit} className="rounded-2xl border border-line bg-card p-5">
        <label htmlFor="trip-request" className="block text-lg font-bold">
          What trip are you organising?
        </label>
        <textarea
          id="trip-request"
          ref={inputRef}
          value={request}
          onChange={(event) => setRequest(event.target.value)}
          rows={3}
          maxLength={1000}
          aria-describedby="trip-message"
          placeholder="Where from, how many people, how many days, and the budget each"
          className="mt-2 w-full resize-none text-lg leading-relaxed placeholder:text-ink-soft focus-visible:outline-none"
        />
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <p id="trip-message" role="status" className="text-ink-soft">
            {message}
          </p>
          <button
            type="submit"
            className="rounded-full bg-marigold px-6 py-2.5 text-lg font-bold text-ink transition-transform hover:-translate-y-0.5 active:translate-y-0"
          >
            Plan this trip
          </button>
        </div>
      </form>

      <div className="mt-4 flex flex-wrap gap-2">
        {EXAMPLES.map((example) => (
          <button
            key={example.label}
            type="button"
            onClick={() => pickExample(example.text)}
            className="rounded-full border border-ink-soft px-4 py-1.5 transition-colors hover:bg-ink hover:text-sky"
          >
            {example.label}
          </button>
        ))}
      </div>
    </div>
  );
}
