const STEPS = [
  {
    title: "Tell us the shape of it",
    body: "Four fields. What you're building, and the budget range you're working with. No discovery call to book first.",
  },
  {
    title: "We scope it properly",
    body: "A real person reads it and works out what the project actually takes — not a templated auto-reply.",
  },
  {
    title: "You get a straight answer",
    body: "Scope, timeline, and cost, usually within one business day. Take it or leave it, nothing to cancel.",
  },
];

export default function Benefits() {
  return (
    <section id="how-it-works" className="scroll-mt-24 px-6 py-24">
      <div className="mx-auto max-w-6xl">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-sm font-semibold tracking-wide text-accent uppercase">
            How it works
          </span>
          <h2 className="mt-3 font-heading text-3xl font-bold tracking-tight text-heading sm:text-4xl">
            Three steps, no runaround
          </h2>
          <p className="mt-4 text-lg">
            The whole point is to get you an answer quickly. Here&apos;s exactly
            what happens after you hit send.
          </p>
        </div>

        <ol className="mt-16 grid gap-6 md:grid-cols-3">
          {STEPS.map((step, index) => (
            <li
              key={step.title}
              className="group relative rounded-2xl border border-line bg-surface/30 p-7 transition hover:border-accent-line hover:bg-surface/60"
            >
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-linear-to-br from-accent to-indigo-500 font-heading text-lg font-bold text-accent-fg shadow-[0_6px_18px_-6px_var(--accent-border)]">
                {index + 1}
              </span>

              <h3 className="mt-5 font-heading text-lg font-semibold text-heading">
                {step.title}
              </h3>
              <p className="mt-2.5 text-[0.95rem] leading-relaxed">{step.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
