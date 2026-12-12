import type {ReactNode} from 'react';

interface PageHeaderProps {
  /** Id of the <h1>, so the page section can point at it with aria-labelledby. */
  id: string;
  title: string;
  intro: string;
  /** Optional extras on the right, like a filter or a button. */
  children?: ReactNode;
}

export default function PageHeader({id, title, intro, children}: PageHeaderProps) {
  return (
    <div className="page-header">
      <div>
        <h1 id={id}>{title}</h1>
        <p>{intro}</p>
      </div>
      {children}
    </div>
  );
}
