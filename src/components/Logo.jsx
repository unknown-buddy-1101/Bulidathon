export default function Logo({ showText = true, size = 'md' }) {
  const dim = size === 'lg' ? 'w-11 h-11' : 'w-8 h-8';
  const textClass = size === 'lg' ? 'text-xl' : 'text-base';

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 36 36"
        fill="none"
        className={`${dim} shrink-0 drop-shadow-sm`}
        aria-hidden="true"
      >
        <rect width="36" height="36" rx="10" fill="var(--ds-primary, #6D5CE8)" />
        <path
          d="M13 13L8.5 18L13 23"
          stroke="white"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M23 13L27.5 18L23 23"
          stroke="white"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M18 11V25M18 11L15 14M18 11L21 14"
          stroke="#34D399"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {showText && (
        <span className={`font-bold tracking-tight ${textClass}`}>DevSphere</span>
      )}
    </div>
  );
}
