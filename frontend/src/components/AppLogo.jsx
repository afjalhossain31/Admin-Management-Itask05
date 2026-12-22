export default function AppLogo({ height = 28 }) {
  return (
    <svg
      height={height}
      viewBox="0 0 210 38"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="THE APP"
      style={{ display: 'block' }}
    >
      <g
        stroke="#2563EB"
        strokeWidth="5.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {/* T */}
        <path d="M5 9H11" />
        <path d="M21 9H29" />
        <path d="M16 14V31" />

        {/* H */}
        <path d="M40 9V31" />
        <path d="M46 20H57" />
        <path d="M62 9V31" />

        {/* E */}
        <path d="M75 9H92" />
        <path d="M75 20H90" />
        <path d="M75 31H92" />

        {/* A (Triangle) */}
        <path d="M113 31L127 9L141 31Z" />

        {/* P */}
        <path d="M155 31V9H169C174.5 9 178 12 178 16.5C178 21 174.5 24 169 24H159" />

        {/* P */}
        <path d="M189 31V9H203C208.5 9 212 12 212 16.5C212 21 208.5 24 203 24H193" />
      </g>
    </svg>
  );
}