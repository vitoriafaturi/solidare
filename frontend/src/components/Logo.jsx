export default function LogoMark() {
  return (
    <svg viewBox="0 0 70 70">
      <defs>
        <clipPath id="solidareCrossTop">
          <rect x="16" y="10" width="38" height="20" />
        </clipPath>
      </defs>
      <ellipse cx="30" cy="35" rx="24" ry="14" fill="none" stroke="#DDC3B5" strokeWidth="11" transform="rotate(25 30 35)" />
      <ellipse cx="40" cy="35" rx="24" ry="14" fill="none" stroke="#7B4A32" strokeWidth="11" transform="rotate(-25 40 35)" />
      <g clipPath="url(#solidareCrossTop)">
        <ellipse cx="30" cy="35" rx="24" ry="14" fill="none" stroke="#DDC3B5" strokeWidth="11" transform="rotate(25 30 35)" />
      </g>
    </svg>
  );
}
