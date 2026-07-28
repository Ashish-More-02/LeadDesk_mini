import Logo from "./Logo";

// The Digital Heroes credit line is required — do not remove it.
export default function Footer() {
  return (
    <footer className="border-t border-line px-6 py-12">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col gap-8 sm:flex-row sm:items-start sm:justify-between">
          <div className="max-w-xs">
            <Logo />
            <p className="mt-3 text-sm leading-relaxed text-body/70">
              A small lead-capture tool: a public enquiry form and a protected
              dashboard to work the leads it collects.
            </p>
          </div>

          <nav className="flex gap-12 text-sm">
            <div>
              <p className="font-semibold text-heading">Product</p>
              <ul className="mt-3 space-y-2">
                <li>
                  <a href="#lead-form" className="transition hover:text-heading">
                    Get a quote
                  </a>
                </li>
                <li>
                  <a
                    href="#how-it-works"
                    className="transition hover:text-heading"
                  >
                    How it works
                  </a>
                </li>
                <li>
                  <a href="#faq" className="transition hover:text-heading">
                    FAQ
                  </a>
                </li>
              </ul>
            </div>
          </nav>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-line pt-6 text-sm sm:flex-row">
          <p>© {new Date().getFullYear()} LeadDesk Mini</p>
          <a
            href="https://digitalheroesco.com"
            target="_blank"
            rel="noreferrer"
            className="rounded text-accent underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            Built for Digital Heroes Training Task
          </a>
        </div>
      </div>
    </footer>
  );
}
