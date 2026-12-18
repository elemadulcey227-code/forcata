export interface Point {
  readonly x: number;
  readonly y: number;
}

export interface Size {
  readonly width: number;
  readonly height: number;
}

export interface Rect extends Point, Size {}

export interface EvasionOptions {
  readonly triggerRadius: number;
  readonly escapeDistance: number;
  readonly margin: number;
  readonly avoidGap: number;
}

export interface EscapeInput {
  readonly pointer: Point;
  readonly button: Rect;
  readonly viewport: Size;
  readonly avoid?: readonly Rect[];
}

export const DEFAULT_EVASION_OPTIONS: EvasionOptions = Object.freeze({
  triggerRadius: 8,
  escapeDistance: 250,
  margin: 20,
  avoidGap: 12,
});

const DIRECTION_OFFSETS_DEGREES = [0, 28, -28, 56, -56, 86, -86, 118, -118, 150, -150, 180];
const DISTANCE_STRETCHES = [1, 1.3];

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), Math.max(min, max));
}

function rectsOverlap(a: Rect, b: Rect): boolean {
  return (
    a.x < b.x + b.width &&
    a.x + a.width > b.x &&
    a.y < b.y + b.height &&
    a.y + a.height > b.y
  );
}

function centerOf(rect: Rect): Point {
  return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
}

interface Candidate {
  readonly position: Point;
  readonly distance: number;
  readonly offset: number;
  readonly blocked: boolean;
}

export class EvasionEngine {
  readonly options: EvasionOptions;

  constructor(options: Partial<EvasionOptions> = {}) {
    this.options = Object.freeze({ ...DEFAULT_EVASION_OPTIONS, ...options });
  }

  distanceToRect(point: Point, rect: Rect): number {
    const dx = Math.max(rect.x - point.x, 0, point.x - (rect.x + rect.width));
    const dy = Math.max(rect.y - point.y, 0, point.y - (rect.y + rect.height));
    return Math.hypot(dx, dy);
  }

  isThreat(pointer: Point, button: Rect): boolean {
    return this.distanceToRect(pointer, button) <= this.options.triggerRadius;
  }

  escape({ pointer, button, viewport, avoid = [] }: EscapeInput): Point {
    const { escapeDistance, margin, avoidGap } = this.options;
    const center = centerOf(button);
    const awayX = center.x - pointer.x;
    const awayY = center.y - pointer.y;
    const pointerDistance = Math.hypot(awayX, awayY);
    const baseAngle =
      pointerDistance > 0.001
        ? Math.atan2(awayY, awayX)
        : this.fallbackAngle(center, viewport);

    const inflatedAvoid = avoid.map((rect) => ({
      x: rect.x - avoidGap,
      y: rect.y - avoidGap,
      width: rect.width + avoidGap * 2,
      height: rect.height + avoidGap * 2,
    }));

    const minSafeDistance = escapeDistance * 0.85;
    const maxX = Math.max(margin, viewport.width - margin - button.width);
    const maxY = Math.max(margin, viewport.height - margin - button.height);

    const candidates: Candidate[] = [];

    for (const offset of DIRECTION_OFFSETS_DEGREES) {
      const angle = baseAngle + (offset * Math.PI) / 180;

      for (const stretch of DISTANCE_STRETCHES) {
        const wantedCenterX = pointer.x + Math.cos(angle) * escapeDistance * stretch;
        const wantedCenterY = pointer.y + Math.sin(angle) * escapeDistance * stretch;
        const x = clamp(wantedCenterX - button.width / 2, margin, maxX);
        const y = clamp(wantedCenterY - button.height / 2, margin, maxY);
        const position = { x, y };
        const candidateCenter = centerOf({ ...position, width: button.width, height: button.height });
        const distance = Math.hypot(candidateCenter.x - pointer.x, candidateCenter.y - pointer.y);
        const candidateRect: Rect = { ...position, width: button.width, height: button.height };
        const blocked = inflatedAvoid.some((rect) => rectsOverlap(candidateRect, rect));

        candidates.push({ position, distance, offset: Math.abs(offset), blocked });
      }
    }

    const safe = candidates.filter(
      (candidate) => !candidate.blocked && candidate.distance >= minSafeDistance,
    );

    if (safe.length > 0) {
      const best = safe.reduce((current, candidate) =>
        candidate.offset < current.offset ||
        (candidate.offset === current.offset && candidate.distance > current.distance)
          ? candidate
          : current,
      );
      return best.position;
    }

    const unblocked = candidates.filter((candidate) => !candidate.blocked);
    const pool = unblocked.length > 0 ? unblocked : candidates;
    const fallback = pool.reduce((current, candidate) => {
      if (candidate.distance > current.distance + 0.5) {
        return candidate;
      }
      if (Math.abs(candidate.distance - current.distance) <= 0.5 && candidate.offset < current.offset) {
        return candidate;
      }
      return current;
    });

    return fallback.position;
  }

  private fallbackAngle(center: Point, viewport: Size): number {
    const toCenterX = viewport.width / 2 - center.x;
    const toCenterY = viewport.height / 2 - center.y;

    if (Math.hypot(toCenterX, toCenterY) < 24) {
      return -Math.PI / 3;
    }

    return Math.atan2(toCenterY, toCenterX);
  }
}
