export function DineDuraLogo({
  variant = 'light',
}: {
  variant?: 'light' | 'dark';
}) {
  return (
    <span
      className="wordmark"
      style={{ color: variant === 'light' ? '#fffdf3' : '#183c29' }}
    >
      <svg
        width="35"
        height="39"
        viewBox="0 0 40 44"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M20 41C21 28 7 23 5 7C19 7 23 16 20 28C15 21 14 14 5 7M20 41C21 27 35 25 36 14C26 14 23 21 20 33M20 20C20 12 22 6 30 2C31 9 27 14 23 17"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
      </svg>
      Dine Dura
    </span>
  );
}
