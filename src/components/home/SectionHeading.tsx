import type { ReactNode } from 'react';

interface SectionHeadingProps {
  title: string;
  description?: string;
  /** A quiet link or button aligned to the end of the heading row. */
  action?: ReactNode;
}

export function SectionHeading({ title, description, action }: SectionHeadingProps) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-2xl">
        <h2 className="font-display text-[2rem] leading-[1.15] tracking-[-0.01em] text-ink-strong sm:text-4xl sm:leading-[1.12]">
          {title}
        </h2>
        {description ? (
          <p className="mt-3 text-base leading-relaxed text-ink-soft">{description}</p>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}
