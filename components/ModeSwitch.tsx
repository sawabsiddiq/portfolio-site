/**
 * The light/dark switch. The script in lib/mode.ts answers it and keeps aria-pressed right, also before the first paint of a
 * dark visit, which is why React must leave that attribute alone. Without scripts it can't do anything, so it isn't shown.
 */
export function ModeSwitch({ className = "" }: { className?: string }) {
  return (
    <button
      type="button"
      className={`mode ${className}`}
      data-mode-switch=""
      aria-label="Dark mode"
      aria-pressed="false"
      suppressHydrationWarning
    >
      <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true">
        <path
          className="moon"
          d="M10.6 3.1c.9-.2 1.5.7 1.1 1.5a6.6 6.6 0 0 0 7.7 9.2c.9-.3 1.7.5 1.4 1.4A9.4 9.4 0 1 1 10.6 3.1Z"
        />
        <g className="sun">
          <circle cx="12" cy="12" r="4.7" />
          <path
            d="M12 2.6v1.9M12 19.5v1.9M2.6 12h1.9M19.5 12h1.9M5.35 5.35l1.35 1.35M17.3 17.3l1.35 1.35M18.65 5.35 17.3 6.7M6.7 17.3l-1.35 1.35"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </g>
      </svg>
    </button>
  );
}
