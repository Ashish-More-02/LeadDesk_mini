import BackgroundFX from "./BackgroundFX";
import DashboardPreview from "./DashboardPreview";

export default function Hero() {
  return (
    <section className="relative overflow-hidden px-6 pt-32 pb-20 sm:pt-40 sm:pb-28">
      <BackgroundFX />

      <div className="relative mx-auto grid max-w-6xl items-center gap-16 lg:grid-cols-[1.05fr_1fr]">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-accent-line bg-accent-soft px-3 py-1 text-sm font-medium text-accent">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" />
            Now taking new projects
          </span>

          <h1 className="mt-6 font-heading text-[2.75rem] leading-[1.05] font-bold tracking-tight text-heading sm:text-6xl">
            Turn enquiries into
            <span className="bg-linear-to-r from-accent to-indigo-400 bg-clip-text text-transparent">
              {" "}
              real conversations
            </span>
          </h1>

          <p className="mt-6 max-w-lg text-lg leading-relaxed">
            Share your project and budget in under a minute. Every enquiry lands
            in a real inbox and gets a straight answer on scope, timeline, and
            cost — usually within one business day.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-3">
            <a
              href="#lead-form"
              className="group inline-flex items-center gap-2 rounded-xl bg-accent px-6 py-3.5 font-semibold text-accent-fg shadow-[0_8px_24px_-6px_var(--accent-border)] transition hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              Get a quote
              <span
                aria-hidden="true"
                className="transition-transform group-hover:translate-x-0.5"
              >
                →
              </span>
            </a>
            <a
              href="#how-it-works"
              className="rounded-xl border border-line px-6 py-3.5 font-semibold text-heading transition hover:bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              How it works
            </a>
          </div>

          <dl className="mt-12 grid max-w-md grid-cols-3 gap-6 border-t border-line pt-8">
            {[
              { value: "< 1 day", label: "Typical reply" },
              { value: "60 sec", label: "To enquire" },
              { value: "$0", label: "To ask" },
            ].map((stat) => (
              <div key={stat.label}>
                <dt className="font-heading text-xl font-bold text-heading">
                  {stat.value}
                </dt>
                <dd className="mt-1 text-sm text-body/70">{stat.label}</dd>
              </div>
            ))}
          </dl>
        </div>

        <DashboardPreview />
      </div>
    </section>
  );
}
