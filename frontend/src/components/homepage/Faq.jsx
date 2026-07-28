const ITEMS = [
  {
    q: "What happens to my details?",
    a: "They're stored so we can reply to your enquiry, and that's it. No mailing list, no reselling, no third-party trackers on this page.",
  },
  {
    q: "Why do you ask for a budget range?",
    a: "So the first reply is useful. Knowing the range means we can tell you honestly whether the project fits before either of us spends time on a call.",
  },
  {
    q: "What if I don't know my budget yet?",
    a: "Pick the closest range and say so in the message. A rough number is enough to shape a sensible first answer.",
  },
  {
    q: "How quickly will I hear back?",
    a: "Usually within one business day. Every enquiry reaches a real person — there's no auto-responder standing in for one.",
  },
];

// Native <details> — an accessible accordion with zero JavaScript and no library.
export default function Faq() {
  return (
    <section id="faq" className="scroll-mt-24 px-6 py-24">
      <div className="mx-auto max-w-3xl">
        <div className="text-center">
          <span className="text-sm font-semibold tracking-wide text-accent uppercase">
            FAQ
          </span>
          <h2 className="mt-3 font-heading text-3xl font-bold tracking-tight text-heading sm:text-4xl">
            Questions worth asking
          </h2>
        </div>

        <div className="mt-12 divide-y divide-[var(--border)] overflow-hidden rounded-2xl border border-line">
          {ITEMS.map((item) => (
            <details key={item.q} className="group bg-surface/20 open:bg-surface/40">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-6 py-5 font-medium text-heading transition hover:bg-surface/50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent [&::-webkit-details-marker]:hidden">
                {item.q}
                <span
                  aria-hidden="true"
                  className="shrink-0 text-xl leading-none text-accent transition-transform duration-200 group-open:rotate-45"
                >
                  +
                </span>
              </summary>
              <p className="px-6 pb-5 leading-relaxed">{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
