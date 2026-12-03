interface TaskFlowLogoProps {
  size?: 'sm' | 'md';
}

export function TaskFlowLogo({ size = 'md' }: TaskFlowLogoProps) {
  const iconSize = size === 'sm' ? 'h-7 w-7' : 'h-8 w-8';
  const textSize = size === 'sm' ? 'text-base' : 'text-lg';

  return (
    <div className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 select-none">
      <span
        className={`${iconSize} inline-flex items-center justify-center rounded-lg bg-blue-700 text-white shrink-0`}
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="h-4 w-4"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M4 6h10" />
          <path d="M4 12h6" />
          <path d="M4 18h5" />
          <path d="m13 15 2.5 2.5L21 11" />
        </svg>
      </span>
      <span
        className={`${textSize} font-bold tracking-tight text-slate-900 whitespace-nowrap`}
        style={{ fontFamily: 'var(--font-display)' }}
      >
        TaskFlow
      </span>
    </div>
  );
}
