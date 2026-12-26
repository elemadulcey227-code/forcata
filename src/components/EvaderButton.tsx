import { motion } from 'motion/react';
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type FocusEvent as ReactFocusEvent,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
} from 'react';
import { createPortal } from 'react-dom';
import { EvasionEngine, type Point, type Rect } from '../domain/evasion';
import { BrokenHeartIcon } from './icons/HeartIcons';

const engine = new EvasionEngine();

const EVADER_BUTTON_CLASSES =
  'focus-ring inline-flex min-h-[3.25rem] min-w-[8.5rem] select-none items-center justify-center gap-2.5 whitespace-nowrap rounded-full border border-berry/15 bg-white/85 px-6 py-3.5 text-base font-bold leading-none text-ink shadow-soft transition-[transform,background-color,border-color,box-shadow,filter,color] duration-200 ease-out hover:border-berry/30 hover:bg-white active:scale-[0.98] sm:min-h-[3.5rem] sm:min-w-[10rem] sm:px-7 sm:text-[1.05rem]';

const EVADER_TRANSITION = { duration: 0.65, ease: [0.45, 0, 0.25, 1] } as const;
const EVADE_COOLDOWN_MS = 320;

export interface EvaderButtonProps {
  readonly active?: boolean;
  readonly avoidRef?: RefObject<HTMLElement | null>;
  readonly onDodge?: (count: number) => void;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), Math.max(min, max));
}

function pointOf(event: { clientX: number; clientY: number }): Point {
  return { x: event.clientX, y: event.clientY };
}

export function EvaderButton({ active = true, avoidRef, onDodge }: EvaderButtonProps) {
  const placeholderRef = useRef<HTMLDivElement>(null);
  const boxRef = useRef<Rect | null>(null);
  const hasEvadedRef = useRef(false);
  const dodgeCountRef = useRef(0);
  const lastPointerAtRef = useRef(0);
  const lastEvadeAtRef = useRef(0);
  const onDodgeRef = useRef(onDodge);
  const [box, setBox] = useState<Rect | null>(null);

  useEffect(() => {
    onDodgeRef.current = onDodge;
  }, [onDodge]);

  const syncWithPlaceholder = useCallback(() => {
    const placeholder = placeholderRef.current;
    if (!placeholder) {
      return;
    }

    const rect = placeholder.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) {
      return;
    }

    const margin = engine.options.margin;
    const previous = boxRef.current;
    let x = rect.left;
    let y = rect.top;

    if (previous && hasEvadedRef.current) {
      x = clamp(previous.x, margin, window.innerWidth - margin - rect.width);
      y = clamp(previous.y, margin, window.innerHeight - margin - rect.height);
    }

    const nextBox: Rect = { x, y, width: rect.width, height: rect.height };
    boxRef.current = nextBox;
    setBox(nextBox);
  }, []);

  useLayoutEffect(() => {
    syncWithPlaceholder();

    const handleResize = () => syncWithPlaceholder();
    window.addEventListener('resize', handleResize);
    window.visualViewport?.addEventListener('resize', handleResize);

    let observer: ResizeObserver | undefined;
    if (typeof ResizeObserver !== 'undefined' && placeholderRef.current) {
      observer = new ResizeObserver(() => syncWithPlaceholder());
      observer.observe(placeholderRef.current);
    }

    let cancelled = false;
    if (typeof document !== 'undefined' && document.fonts) {
      document.fonts.ready
        .then(() => {
          if (!cancelled) {
            syncWithPlaceholder();
          }
        })
        .catch(() => undefined);
    }

    return () => {
      cancelled = true;
      window.removeEventListener('resize', handleResize);
      window.visualViewport?.removeEventListener('resize', handleResize);
      observer?.disconnect();
    };
  }, [syncWithPlaceholder]);

  useEffect(() => {
    if (!active) {
      return;
    }

    hasEvadedRef.current = false;
    lastEvadeAtRef.current = 0;
    dodgeCountRef.current = 0;
    syncWithPlaceholder();
  }, [active, syncWithPlaceholder]);

  const moveAway = useCallback(
    (pointer: Point, force = false) => {
      const current = boxRef.current;
      if (!current) {
        return;
      }

      const now = Date.now();
      if (!force && hasEvadedRef.current && now - lastEvadeAtRef.current < EVADE_COOLDOWN_MS) {
        return;
      }

      const avoid: Rect[] = [];
      const avoidElement = avoidRef?.current;
      if (avoidElement) {
        const rect = avoidElement.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          avoid.push({ x: rect.left, y: rect.top, width: rect.width, height: rect.height });
        }
      }

      const viewport = { width: window.innerWidth, height: window.innerHeight };
      const margin = engine.options.margin;
      const target = engine.escape({ pointer, button: current, viewport, avoid });
      const nextBox: Rect = {
        x: clamp(target.x, margin, viewport.width - margin - current.width),
        y: clamp(target.y, margin, viewport.height - margin - current.height),
        width: current.width,
        height: current.height,
      };

      boxRef.current = nextBox;
      hasEvadedRef.current = true;
      lastEvadeAtRef.current = now;
      setBox(nextBox);
      dodgeCountRef.current += 1;
      onDodgeRef.current?.(dodgeCountRef.current);
    },
    [avoidRef],
  );

  const moveFromCenter = useCallback(() => {
    const current = boxRef.current;
    const pointer = current
      ? { x: current.x + current.width / 2, y: current.y + current.height / 2 }
      : { x: 0, y: 0 };
    moveAway(pointer, true);
  }, [moveAway]);

  useEffect(() => {
    if (!active) {
      return;
    }

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType && event.pointerType !== 'mouse') {
        return;
      }

      const current = boxRef.current;
      if (!current) {
        return;
      }

      lastPointerAtRef.current = Date.now();
      const pointer = { x: event.clientX, y: event.clientY };
      if (engine.isThreat(pointer, current)) {
        moveAway(pointer);
      }
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', handlePointerMove);
  }, [active, moveAway]);

  const handlePointerEnter = (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (!active || (event.pointerType && event.pointerType !== 'mouse')) {
      return;
    }
    lastPointerAtRef.current = Date.now();
    moveAway(pointOf(event));
  };

  const handlePointerDown = (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (!active) {
      return;
    }
    lastPointerAtRef.current = Date.now();
    event.preventDefault();
    moveAway(pointOf(event), true);
  };

  const handleClick = (event: ReactMouseEvent<HTMLButtonElement>) => {
    if (!active) {
      return;
    }
    event.preventDefault();
    lastPointerAtRef.current = Date.now();
    if (event.detail === 0) {
      moveFromCenter();
      return;
    }
    moveAway(pointOf(event), true);
  };

  const handleFocus = (event: ReactFocusEvent<HTMLButtonElement>) => {
    if (!active) {
      return;
    }

    let keyboardFocus: boolean;
    try {
      keyboardFocus = event.currentTarget.matches(':focus-visible');
    } catch {
      keyboardFocus = false;
    }

    if (keyboardFocus || Date.now() - lastPointerAtRef.current > 400) {
      moveFromCenter();
    }
  };

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>) => {
    if (!active) {
      return;
    }

    if (event.key === 'Enter' || event.key === ' ' || event.key === 'Spacebar') {
      event.preventDefault();
      event.stopPropagation();
      moveFromCenter();
    }
  };

  const placeholder = (
    <div ref={placeholderRef} aria-hidden="true" className={`${EVADER_BUTTON_CLASSES} invisible`}>
      <BrokenHeartIcon className="h-5 w-5" />
      <span>No</span>
    </div>
  );

  if (typeof document === 'undefined') {
    return placeholder;
  }

  return (
    <>
      {placeholder}
      {active && box
        ? createPortal(
            <motion.button
              type="button"
              data-evader="no"
              title="Este botón se escapa 😌"
              initial={false}
              animate={{ x: box.x, y: box.y }}
              transition={EVADER_TRANSITION}
              style={{
                position: 'fixed',
                left: 0,
                top: 0,
                width: box.width,
                height: box.height,
              }}
              className={`${EVADER_BUTTON_CLASSES} z-[60] will-change-transform`}
              onPointerEnter={handlePointerEnter}
              onPointerDown={handlePointerDown}
              onClick={handleClick}
              onFocus={handleFocus}
              onKeyDown={handleKeyDown}
            >
              <BrokenHeartIcon className="h-5 w-5 text-berry" />
              <span>No</span>
            </motion.button>,
            document.body,
          )
        : null}
    </>
  );
}
