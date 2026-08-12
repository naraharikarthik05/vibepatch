export function ShieldLogo({ size = 26 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M12 2L4 5.5V11C4 15.55 7.41 19.74 12 21C16.59 19.74 20 15.55 20 11V5.5L12 2Z"
        fill="#D86A4C"
        fillOpacity="0.12"
        stroke="#D86A4C"
        strokeWidth="1.5"
      />
      <path
        d="M9 12L11 14L15 10"
        stroke="#D86A4C"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
