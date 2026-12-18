import { motion } from 'motion/react';

interface ConfettiPiece {
  readonly left: string;
  readonly delay: number;
  readonly duration: number;
  readonly drift: number;
  readonly rotate: number;
  readonly className: string;
}

const PIECES: readonly ConfettiPiece[] = [
  { left: '5%', delay: 0.05, duration: 2.1, drift: 18, rotate: 190, className: 'h-2 w-2 rounded-full bg-cata' },
  { left: '12%', delay: 0.25, duration: 2.4, drift: -22, rotate: -160, className: 'h-3 w-1.5 rounded-[2px] bg-for' },
  { left: '21%', delay: 0.1, duration: 2, drift: 14, rotate: 140, className: 'h-2.5 w-2.5 rounded-full bg-butter-ink/70' },
  { left: '30%', delay: 0.35, duration: 2.5, drift: -12, rotate: -210, className: 'h-3 w-1.5 rounded-[2px] bg-cata/70' },
  { left: '39%', delay: 0.02, duration: 2.2, drift: 10, rotate: 170, className: 'h-2 w-2 rounded-full bg-mint-ink/70' },
  { left: '48%', delay: 0.3, duration: 2.3, drift: -18, rotate: 230, className: 'h-3 w-1.5 rounded-[2px] bg-for/60' },
  { left: '57%', delay: 0.15, duration: 2.1, drift: 16, rotate: -150, className: 'h-2.5 w-2.5 rounded-full bg-cata/80' },
  { left: '66%', delay: 0.4, duration: 2.4, drift: -10, rotate: 200, className: 'h-3 w-1.5 rounded-[2px] bg-butter-ink/60' },
  { left: '75%', delay: 0.08, duration: 2.2, drift: 20, rotate: -180, className: 'h-2 w-2 rounded-full bg-for/70' },
  { left: '84%', delay: 0.28, duration: 2.6, drift: -16, rotate: 160, className: 'h-3 w-1.5 rounded-[2px] bg-cata/60' },
  { left: '93%', delay: 0.18, duration: 2.2, drift: 12, rotate: 220, className: 'h-2.5 w-2.5 rounded-full bg-mint-ink/70' },
];

export function CelebrationConfetti() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]"
    >
      {PIECES.map((piece, index) => (
        <motion.span
          key={index}
          className={`absolute top-0 ${piece.className}`}
          style={{ left: piece.left }}
          initial={{ y: -24, x: 0, opacity: 0, rotate: 0 }}
          animate={{
            y: 560,
            x: [0, piece.drift, piece.drift * 0.4],
            opacity: [0, 1, 1, 0],
            rotate: piece.rotate,
          }}
          transition={{
            duration: piece.duration,
            delay: piece.delay,
            ease: 'easeOut',
            times: [0, 0.12, 0.78, 1],
          }}
        />
      ))}
    </div>
  );
}
