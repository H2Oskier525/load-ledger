import type { ReactNode } from 'react';

/** A settings section that folds away. Keeps the Settings screen scannable instead of one long page. */
export function Fold({ title, children, open }: { title: string; children: ReactNode; open?: boolean }) {
  return (
    <details className="card fold" open={open}>
      <summary>{title}</summary>
      <div className="fold-body">{children}</div>
    </details>
  );
}
