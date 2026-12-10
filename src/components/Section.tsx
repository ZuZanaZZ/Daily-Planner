import type { ReactNode } from 'react';

interface Props {
  title: string;
  /** Whether the section starts unfolded (clicking the title folds / unfolds it). */
  defaultOpen?: boolean;
  children: ReactNode;
}

/** A folding section of the editor sidebar: purple title with a chevron, content below. */
export function Section({ title, defaultOpen = true, children }: Props) {
  return (
    <details className="ed-section" open={defaultOpen}>
      <summary>{title}</summary>
      {children}
    </details>
  );
}
