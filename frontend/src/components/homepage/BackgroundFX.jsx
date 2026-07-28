// Purely decorative hero backdrop: a faint grid that fades out toward the edges,
// plus soft colour glows. Built from CSS only — no image asset to load.
// `bg-grid` and `fade-edges` are custom utilities defined in src/index.css.

// One blurred colour blob. Position, size, and colour come from the caller.
function Glow({ className }) {
  return <div className={`absolute rounded-full blur-[120px] ${className}`} />;
}

export default function BackgroundFX() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {/* grid lines */}
      {/* styling written in index.css */}
      <div className="bg-grid fade-edges absolute inset-0 opacity-60" />

      {/* backdrop colors */}
      <Glow className="-top-48 left-1/2 size-[34rem] -translate-x-1/2 bg-accent/25" />
      <Glow className="top-24 -right-24 size-[26rem] bg-indigo-500/15" />
      <Glow className="-bottom-32 -left-24 size-[22rem] bg-fuchsia-500/10" />
      <Glow className="top-32 -left-24 size-[22rem] bg-[#407dc832]" />
    </div>
  );
}
