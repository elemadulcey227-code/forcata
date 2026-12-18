import type { CSSProperties } from 'react';

function FloatingHeart({
  className,
  style,
}: {
  readonly className?: string;
  readonly style?: CSSProperties;
}) {
  return (
    <svg
      viewBox="0 0 32 32"
      className={`absolute ${className ?? ''}`}
      style={style}
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M16 28.2s-11.4-6.7-14.8-14.7C-1.2 7.7 2.6 2.3 8.3 2.3c3.1 0 5.8 1.8 7.7 4.7 1.9-2.9 4.6-4.7 7.7-4.7 5.7 0 9.5 5.4 7.1 11.2C27.4 21.5 16 28.2 16 28.2Z" />
    </svg>
  );
}

function FloatingSparkle({
  className,
  style,
}: {
  readonly className?: string;
  readonly style?: CSSProperties;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={`absolute ${className ?? ''}`}
      style={style}
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M12 0.8c.8 6.7 4.5 10.4 11.2 11.2-6.7.8-10.4 4.5-11.2 11.2C11.2 16.5 7.5 12.8.8 12 7.5 11.2 11.2 7.5 12 .8Z" />
    </svg>
  );
}

export function BackgroundDecor() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
    >
      <div className="absolute inset-0 bg-[radial-gradient(125%_95%_at_50%_0%,#fffdfb_0%,#fff8f5_52%,#fff3f1_100%)]" />

      <div className="absolute -left-32 -top-32 h-[27rem] w-[27rem] animate-float-slower rounded-full bg-cata/20 blur-3xl" />
      <div className="absolute -right-32 -top-24 h-[25rem] w-[25rem] animate-float-slow rounded-full bg-for/15 blur-3xl" />
      <div className="absolute -bottom-40 -left-24 h-[29rem] w-[29rem] animate-float-slow rounded-full bg-peach/70 blur-3xl" />
      <div className="absolute -bottom-36 -right-24 h-[26rem] w-[26rem] animate-float-slower rounded-full bg-mint/80 blur-3xl" />

      <div className="absolute inset-0 opacity-30 [background-image:radial-gradient(#ffbfd3_0.8px,transparent_0.8px)] [background-size:26px_26px]" />

      <FloatingHeart className="left-[8%] top-[22%] hidden w-7 animate-float-slow text-cata/25 md:block" />
      <FloatingHeart
        className="right-[9%] top-[30%] hidden w-5 animate-float-slower text-for/20 md:block"
        style={{ animationDelay: '-2.5s' }}
      />
      <FloatingHeart
        className="bottom-[17%] left-[13%] hidden w-5 animate-float-slower text-for/20 lg:block"
        style={{ animationDelay: '-4s' }}
      />
      <FloatingHeart
        className="bottom-[13%] right-[12%] hidden w-8 animate-float-slow text-cata/20 lg:block"
        style={{ animationDelay: '-1.2s' }}
      />

      <FloatingSparkle className="left-[16%] top-[13%] w-4 animate-pulse-soft text-butter-ink/35 sm:w-5" />
      <FloatingSparkle
        className="right-[17%] top-[16%] w-3 animate-pulse-soft text-cata/35 sm:w-4"
        style={{ animationDelay: '-1.1s' }}
      />
      <FloatingSparkle
        className="bottom-[22%] right-[7%] hidden w-4 animate-pulse-soft text-for/25 sm:block"
        style={{ animationDelay: '-1.8s' }}
      />
    </div>
  );
}
