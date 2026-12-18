import type { ReactElement } from 'react';
import type { FoodId } from '../../domain/catalog';

interface FoodArtProps {
  readonly id: FoodId;
  readonly className?: string;
}

function PizzaArt() {
  return (
    <svg viewBox="10 10 76 76" className="h-full w-full" aria-hidden="true">
      <path d="M21 30c15-9 38-10 54-2l-3 11c-15-6-31-6-47 1Z" fill="#E9A15A" />
      <path
        d="M23 29.5c14-8 35-9 50-2"
        fill="none"
        stroke="#F8C98A"
        strokeLinecap="round"
        strokeWidth="4"
      />
      <path
        d="M25 36c14-6 29-6 43-1L50 80c-2 5-6 5-8 1Z"
        fill="#FFD45C"
        stroke="#F1B23B"
        strokeLinejoin="round"
        strokeWidth="2.5"
      />
      <path
        d="M34 42c3 2 5 1 8 0"
        fill="none"
        stroke="#FFE89A"
        strokeLinecap="round"
        strokeWidth="3"
      />
      <circle cx="39" cy="46" r="6" fill="#F0645A" />
      <circle cx="57" cy="43" r="5.5" fill="#F0645A" />
      <circle cx="48" cy="62" r="5.5" fill="#F0645A" />
      <circle cx="61.5" cy="55" r="3.8" fill="#F0645A" />
      <circle cx="37.5" cy="44.5" r="1.6" fill="#FF9A8E" />
      <circle cx="55.5" cy="41.5" r="1.4" fill="#FF9A8E" />
      <path d="M61 62c4-4 9-3 11 1-4 3-8 3-11-1Z" fill="#6DC77C" />
      <path d="M33 57c-3-4-8-4-10 0 3 4 7 4 10 0Z" fill="#6DC77C" />
      <path d="M67 64l6 1" fill="none" stroke="#4FAF63" strokeLinecap="round" strokeWidth="2" />
      <path d="M22.5 58l5-1" fill="none" stroke="#4FAF63" strokeLinecap="round" strokeWidth="2" />
      <path d="M78 19l1.7 4.3L84 25l-4.3 1.7L78 31l-1.7-4.3L72 25l4.3-1.7Z" fill="#FFF0C7" />
    </svg>
  );
}

function SushiArt() {
  return (
    <svg viewBox="10 10 76 76" className="h-full w-full" aria-hidden="true">
      <ellipse cx="48" cy="77" rx="34" ry="5.5" fill="#B9E7D9" />
      <circle cx="67" cy="58" r="16" fill="#2F3B3A" />
      <circle cx="67" cy="58" r="12" fill="#FFFDF7" />
      <circle cx="67" cy="58" r="6.5" fill="#FF8A65" />
      <path
        d="M63.5 56c2-1.5 5-1.5 7 0"
        fill="none"
        stroke="#FFB39B"
        strokeLinecap="round"
        strokeWidth="2"
      />
      <circle cx="57" cy="62" r="3" fill="#77C97C" />
      <g transform="rotate(-8 40 56)">
        <rect
          x="17"
          y="55"
          width="41"
          height="20"
          rx="10"
          fill="#FFFDF7"
          stroke="#EADCC7"
          strokeWidth="2"
        />
        <path
          d="M16.5 57c3-11 16-16 28.5-14 7 1 12 4 14 8 1.2 2.4 0 5-3 5H21c-2.5 0-4.5.2-4.5 1Z"
          fill="#FF8A65"
        />
        <path
          d="M25 50c7-4 17-5 25-3"
          fill="none"
          stroke="#FFB39B"
          strokeLinecap="round"
          strokeWidth="2.5"
        />
        <path
          d="M28 55c7-2 15-2 22 0"
          fill="none"
          stroke="#FFB39B"
          strokeLinecap="round"
          strokeWidth="1.8"
        />
        <rect x="35" y="42" width="8" height="33" rx="2.5" fill="#2F3B3A" />
      </g>
      <path
        d="M21 71c1-4 5-5 7-2 1 2-1 4-3 4-2 0-4.3-.2-4-2Z"
        fill="#8DD28C"
      />
      <path d="M79 24l1.4 3.6L84 29l-3.6 1.4L79 34l-1.4-3.6L74 29l3.6-1.4Z" fill="#EFFFF9" />
    </svg>
  );
}

function BurgersArt() {
  return (
    <svg viewBox="10 10 76 76" className="h-full w-full" aria-hidden="true">
      <ellipse cx="48" cy="79" rx="33" ry="5" fill="#F1D792" />
      <path d="M19 61h58c0 9-5 14-13 14H32c-8 0-13-5-13-14Z" fill="#EBAA5B" />
      <path
        d="M24 69c4 4 10 4 14 1"
        fill="none"
        stroke="#F8C884"
        strokeLinecap="round"
        strokeWidth="2.5"
      />
      <rect x="18" y="54" width="60" height="12" rx="6" fill="#8A4A3A" />
      <path
        d="M28 58c8 2 16 2 24 0"
        fill="none"
        stroke="#A65F4B"
        strokeLinecap="round"
        strokeWidth="2"
      />
      <path
        d="M21 51h54l-4 8-9-3-8 5-9-5-8 4-8-4Z"
        fill="#FFD45C"
        stroke="#F1B23B"
        strokeLinejoin="round"
        strokeWidth="1.5"
      />
      <path
        d="M19 45c5 6 10 1 15 5 5 4 10-2 15 1 5 3 10-2 15 0 5 2 9-1 13-5v6c-16 5-42 5-58 0Z"
        fill="#78C97A"
      />
      <rect x="24" y="40" width="48" height="7" rx="3.5" fill="#F0645A" />
      <path d="M19 43c0-13 12-24 29-24s29 11 29 24Z" fill="#F2B25F" />
      <path
        d="M29 29c8-6 24-8 35-2"
        fill="none"
        stroke="#FFD08C"
        strokeLinecap="round"
        strokeWidth="3"
      />
      <ellipse cx="38" cy="30" rx="1.8" ry="2.6" fill="#FFF3D6" transform="rotate(-25 38 30)" />
      <ellipse cx="50" cy="25" rx="1.8" ry="2.6" fill="#FFF3D6" transform="rotate(15 50 25)" />
      <ellipse cx="61" cy="32" rx="1.8" ry="2.6" fill="#FFF3D6" transform="rotate(35 61 32)" />
      <ellipse cx="44" cy="36" rx="1.6" ry="2.3" fill="#FFF3D6" transform="rotate(-5 44 36)" />
      <path d="M78 18l1.4 3.6L83 23l-3.6 1.4L78 28l-1.4-3.6L73 23l3.6-1.4Z" fill="#FFF0C7" />
    </svg>
  );
}

function TacosArt() {
  return (
    <svg viewBox="10 10 76 76" className="h-full w-full" aria-hidden="true">
      <ellipse cx="48" cy="80" rx="34" ry="5" fill="#C7DAF8" />
      <path
        d="M17 66C19 41 32 27 48 27s29 14 31 39c-9 7-19 10-31 10s-22-3-31-10Z"
        fill="#FFD45C"
        stroke="#EAB23E"
        strokeLinejoin="round"
        strokeWidth="2.5"
      />
      <path
        d="M23 58c4-6 8-1 12-4 5-4 9 1 14-1 5-2 10 1 15-1 4-1 7 2 9 6-5 4-11 6-15 7-5 2-10 1-15 1-6 0-14-2-20-8Z"
        fill="#76C77A"
      />
      <path
        d="M27 57c4-4 9-6 14-6 5 0 10 2 15 0 4-2 8 0 11 3"
        fill="none"
        stroke="#8F4D3A"
        strokeLinecap="round"
        strokeWidth="5"
      />
      <circle cx="35" cy="57" r="4" fill="#F0645A" />
      <circle cx="56" cy="55" r="4" fill="#F0645A" />
      <circle cx="46" cy="61" r="3.2" fill="#FFE28A" />
      <path
        d="M40 64c4-2 9-2 13 0"
        fill="none"
        stroke="#FFF3D6"
        strokeLinecap="round"
        strokeWidth="3"
      />
      <path
        d="M24 64c7 6 15 9 24 9s17-3 24-9"
        fill="none"
        stroke="#F1B23B"
        strokeLinecap="round"
        strokeWidth="2.5"
      />
      <g transform="rotate(18 74 68)">
        <circle cx="74" cy="68" r="10" fill="#8ED16F" />
        <circle cx="74" cy="68" r="6.5" fill="#D8F3B8" />
        <path d="M74 61.5v13M67.5 68h13" fill="none" stroke="#A6DD85" strokeWidth="1.5" />
      </g>
      <path d="M20 24l1.4 3.6L25 29l-3.6 1.4L20 34l-1.4-3.6L15 29l3.6-1.4Z" fill="#DCEBFF" />
    </svg>
  );
}

function TipicoArt() {
  return (
    <svg viewBox="10 10 76 76" className="h-full w-full" aria-hidden="true">
      <ellipse cx="48" cy="81" rx="34" ry="5" fill="#F7C5D3" />
      <circle cx="48" cy="51" r="34" fill="#FFFFFF" stroke="#F2D5DE" strokeWidth="3" />
      <circle cx="48" cy="51" r="27" fill="#FFF9F4" />
      <ellipse cx="35" cy="49" rx="13" ry="11" fill="#FFF3DA" />
      <path
        d="M28 45c2-2 4-2 6 0M36 42c2-2 4-2 6 0M31 52c2-2 4-2 6 0M39 51c2-2 4-2 6 0"
        fill="none"
        stroke="#EAD3A8"
        strokeLinecap="round"
        strokeWidth="1.6"
      />
      <ellipse cx="59" cy="59" rx="13" ry="9" fill="#9C4A3B" />
      <ellipse cx="54" cy="57" rx="2.6" ry="1.7" fill="#C06A59" transform="rotate(-20 54 57)" />
      <ellipse cx="62" cy="61" rx="2.6" ry="1.7" fill="#C06A59" transform="rotate(15 62 61)" />
      <ellipse cx="66" cy="56" rx="2.2" ry="1.5" fill="#C06A59" transform="rotate(-10 66 56)" />
      <path d="M58 42c5-2 10 1 10 6-4 3-9 1-10-6Z" fill="#8CCB6B" />
      <path
        d="M60 44c4-1 6 0 7 3"
        fill="none"
        stroke="#B7E39B"
        strokeLinecap="round"
        strokeWidth="1.8"
      />
      <path d="M68 49c4-1 8 2 8 6-4 2-8 0-8-6Z" fill="#7DC05D" />
      <ellipse cx="51" cy="41" rx="13" ry="10" fill="#FFFFFF" stroke="#F0E1D2" strokeWidth="1.8" />
      <circle cx="51" cy="41" r="5.2" fill="#FFC83D" />
      <circle cx="49.5" cy="39.5" r="1.3" fill="#FFE69A" />
      <path
        d="M27 34c5-5 12-6 17-3-5 2-9 4-12 9-4 0-6-2-5-6Z"
        fill="#FFD45C"
        stroke="#EAB23E"
        strokeLinejoin="round"
        strokeWidth="1.5"
      />
      <path
        d="M31 35c3-2 6-3 9-3"
        fill="none"
        stroke="#FFF0B8"
        strokeLinecap="round"
        strokeWidth="1.8"
      />
      <circle cx="40" cy="62" r="8.5" fill="#F0C07E" stroke="#DDA35B" strokeWidth="1.8" />
      <circle cx="40" cy="62" r="4.2" fill="#FFF1C9" />
      <path d="M80 21l1.5 3.8L85 26.5l-3.5 1.5L80 32l-1.5-3.8L75 26.5l3.5-1.5Z" fill="#FFE4EC" />
    </svg>
  );
}

const ART: Record<FoodId, () => ReactElement> = {
  pizza: PizzaArt,
  sushi: SushiArt,
  burgers: BurgersArt,
  tacos: TacosArt,
  tipico: TipicoArt,
};

export function FoodArt({ id, className = '' }: FoodArtProps) {
  const Art = ART[id];
  return (
    <div className={`aspect-square ${className}`}>
      <Art />
    </div>
  );
}
