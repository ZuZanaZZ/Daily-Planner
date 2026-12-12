import type { ReactNode } from 'react';

interface Props {
  title: string;
  /** Whether it starts unfolded; sub-sections start folded so the sidebar stays short. */
  defaultOpen?: boolean;
  children: ReactNode;
}

/** A group inside a sidebar section (e.g. "General" in Planner settings): small title with a chevron. */
export function SubSection({ title, defaultOpen = false, children }: Props) {
  return (
    <details className="ed-sub" open={defaultOpen}>
      <summary>{title}</summary>
      {children}
    </details>
  );
}
