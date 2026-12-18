interface InvitationHeartProps {
  readonly className?: string;
}

export function InvitationHeart({ className = '' }: InvitationHeartProps) {
  return (
    <svg
      viewBox="0 0 240 176"
      className={className}
      aria-hidden="true"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id="forcata-heart-main" x1="58" y1="30" x2="176" y2="148" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FF7FA8" />
          <stop offset="1" stopColor="#D42A66" />
        </linearGradient>
        <linearGradient id="forcata-heart-small" x1="168" y1="108" x2="214" y2="146" gradientUnits="userSpaceOnUse">
          <stop stopColor="#8475F4" />
          <stop offset="1" stopColor="#5B4BDB" />
        </linearGradient>
      </defs>

      <ellipse cx="120" cy="158" rx="72" ry="10" fill="#D42A66" opacity="0.1" />
      <circle cx="120" cy="88" r="70" fill="#FFE4EC" opacity="0.65" />
      <circle
        cx="120"
        cy="88"
        r="82"
        stroke="#FF4F8B"
        strokeOpacity="0.22"
        strokeWidth="2"
        strokeDasharray="3 10"
        strokeLinecap="round"
      />

      <g transform="rotate(-5 120 88)">
        <path
          d="M120 148C110 141 50 104 50 65C50 40 68 24 90 24C104 24 114 32 120 44C126 32 136 24 150 24C172 24 190 40 190 65C190 104 130 141 120 148Z"
          fill="url(#forcata-heart-main)"
        />
        <path
          d="M78 47C83 38 92 34 101 35"
          stroke="#FFD3E0"
          strokeLinecap="round"
          strokeWidth="6"
          opacity="0.85"
        />
        <path
          d="M120 44C124 51 129 55 136 58"
          stroke="#B21F52"
          strokeOpacity="0.18"
          strokeLinecap="round"
          strokeWidth="5"
        />
      </g>

      <g transform="translate(154 102) rotate(12) scale(0.38)">
        <path
          d="M120 148C110 141 50 104 50 65C50 40 68 24 90 24C104 24 114 32 120 44C126 32 136 24 150 24C172 24 190 40 190 65C190 104 130 141 120 148Z"
          fill="url(#forcata-heart-small)"
        />
        <path
          d="M80 46C85 38 93 34 102 35"
          stroke="#E4DEFF"
          strokeLinecap="round"
          strokeWidth="7"
          opacity="0.85"
        />
      </g>

      <path
        d="M47 46C47 42.7 49.7 40 53 40C55.6 40 57.7 41.6 58.5 43.8C59.3 41.6 61.4 40 64 40C67.3 40 70 42.7 70 46C70 51.4 62.7 56.7 58.5 59.4C54.3 56.7 47 51.4 47 46Z"
        fill="#FFB2C9"
        transform="rotate(-18 58.5 49.7)"
      />
      <path
        d="M186 38L188.8 45.2L196 48L188.8 50.8L186 58L183.2 50.8L176 48L183.2 45.2L186 38Z"
        fill="#FFD45C"
      />
      <path
        d="M42 106L43.8 110.2L48 112L43.8 113.8L42 118L40.2 113.8L36 112L40.2 110.2L42 106Z"
        fill="#8475F4"
        opacity="0.65"
      />
      <circle cx="199" cy="76" r="3.5" fill="#FF4F8B" opacity="0.45" />
      <circle cx="37" cy="79" r="2.5" fill="#5B4BDB" opacity="0.35" />
    </svg>
  );
}
