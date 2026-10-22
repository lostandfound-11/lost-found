export function Arrow({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden className={className}>
      <path d="M5 19 19 5M8 5h11v11" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
