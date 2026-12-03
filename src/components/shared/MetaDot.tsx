/** Separator between the items of a one-line meta row. Screen readers skip it. */
export function MetaDot() {
  return (
    <span aria-hidden="true" className="text-ink-faint">
      &middot;
    </span>
  );
}
