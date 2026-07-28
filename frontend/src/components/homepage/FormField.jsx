// Reusable labeled control with an error slot.
// Renders the right control for `type` so LeadForm doesn't repeat the label /
// error / aria wiring four times.
export default function FormField({
  id,
  label,
  type = "text",
  value,
  onChange,
  onBlur,
  error,
  hint,
  required = false,
  disabled = false,
  placeholder,
  options = [],
  rows = 4,
  maxLength,
}) {
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;

  // point screen readers at whichever helper text is actually rendered
  const describedBy = [error ? errorId : null, hint ? hintId : null]
    .filter(Boolean)
    .join(" ");

  const base =
    "w-full rounded-xl border bg-surface/40 px-3.5 py-3 text-base text-heading " +
    "placeholder:text-body/45 transition outline-none " +
    "focus:border-accent focus:bg-page focus:ring-4 focus:ring-accent/15 " +
    "disabled:opacity-60 disabled:cursor-not-allowed";
  const borderClass = error
    ? "border-red-500/60 focus:border-red-500 focus:ring-red-500/15"
    : "border-line";

  const shared = {
    id,
    name: id,
    value,
    onChange,
    onBlur,
    disabled,
    required,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": describedBy || undefined,
    className: `${base} ${borderClass}`,
  };

  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-sm font-medium text-heading">
          {label}
          {required && (
            <span className="text-accent" aria-hidden="true">
              {" "}
              *
            </span>
          )}
        </label>

        {/* hint sits beside the label so it doesn't fight with the error slot */}
        {hint && !error && (
          <span id={hintId} className="text-xs text-body/60">
            {hint}
          </span>
        )}
      </div>

      {type === "select" ? (
        <select {...shared}>
          <option value="">{placeholder}</option>
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      ) : type === "textarea" ? (
        <textarea
          {...shared}
          rows={rows}
          placeholder={placeholder}
          maxLength={maxLength}
          className={`${shared.className} resize-y`}
        />
      ) : (
        <input
          {...shared}
          type={type}
          placeholder={placeholder}
          maxLength={maxLength}
        />
      )}

      {/* role=alert so the error is announced the moment it appears */}
      {error && (
        <p
          id={errorId}
          role="alert"
          className="mt-2 flex items-center gap-1.5 text-sm text-red-500"
        >
          <span aria-hidden="true">⚠</span>
          {error}
        </p>
      )}
    </div>
  );
}
