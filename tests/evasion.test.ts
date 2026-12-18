import { describe, expect, it } from 'vitest';
import { EvasionEngine, type Rect } from '../src/domain/evasion';

const viewport = { width: 1280, height: 800 };
const MIN_SAFE = 250 * 0.85;

function center(rect: Rect): { x: number; y: number } {
  return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
}

function overlaps(a: Rect, b: Rect): boolean {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}

describe('EvasionEngine', () => {
  it('uses gentle defaults that flee only when the pointer reaches the button', () => {
    const engine = new EvasionEngine();
    expect(engine.options).toEqual({
      triggerRadius: 8,
      escapeDistance: 250,
      margin: 20,
      avoidGap: 12,
    });
  });

  it('detects threats by distance to the button rectangle', () => {
    const engine = new EvasionEngine();
    const button: Rect = { x: 400, y: 300, width: 120, height: 52 };

    expect(engine.isThreat({ x: 398, y: 310 }, button)).toBe(true);
    expect(engine.isThreat({ x: 400 - 8, y: 326 }, button)).toBe(true);
    expect(engine.isThreat({ x: 400 - 9, y: 326 }, button)).toBe(false);
    expect(engine.isThreat({ x: 350, y: 326 }, button)).toBe(false);
    expect(engine.isThreat({ x: 100, y: 100 }, button)).toBe(false);
    expect(engine.distanceToRect({ x: 400 - 30, y: 300 - 40 }, button)).toBe(50);
  });

  it('escapes directly away from the pointer and stays in the viewport', () => {
    const engine = new EvasionEngine();
    const button: Rect = { x: 560, y: 360, width: 120, height: 52 };
    const pointer = { x: 600, y: 386 };
    const next = engine.escape({ pointer, button, viewport });

    expect(next.x).toBeGreaterThanOrEqual(20);
    expect(next.y).toBeGreaterThanOrEqual(20);
    expect(next.x + button.width).toBeLessThanOrEqual(viewport.width - 20);
    expect(next.y + button.height).toBeLessThanOrEqual(viewport.height - 20);

    const nextRect: Rect = { ...next, width: button.width, height: button.height };
    const oldCenter = center(button);
    const nextCenter = center(nextRect);
    const distance = Math.hypot(nextCenter.x - pointer.x, nextCenter.y - pointer.y);
    expect(distance).toBeGreaterThanOrEqual(MIN_SAFE);

    const away = { x: oldCenter.x - pointer.x, y: oldCenter.y - pointer.y };
    const moved = { x: nextCenter.x - pointer.x, y: nextCenter.y - pointer.y };
    expect(away.x * moved.x + away.y * moved.y).toBeGreaterThan(0);
  });

  it('escapes safely when cornered in the top-left', () => {
    const engine = new EvasionEngine();
    const button: Rect = { x: 20, y: 20, width: 120, height: 52 };
    const pointer = { x: 34, y: 34 };
    const next = engine.escape({ pointer, button, viewport });
    const nextRect: Rect = { ...next, width: button.width, height: button.height };
    const nextCenter = center(nextRect);

    expect(next.x).toBeGreaterThanOrEqual(20);
    expect(next.y).toBeGreaterThanOrEqual(20);
    expect(Math.hypot(nextCenter.x - pointer.x, nextCenter.y - pointer.y)).toBeGreaterThanOrEqual(
      MIN_SAFE,
    );
  });

  it('prefers landing outside avoided rectangles', () => {
    const engine = new EvasionEngine();
    const button: Rect = { x: 560, y: 300, width: 120, height: 52 };
    const avoid: Rect = { x: 300, y: 280, width: 190, height: 70 };
    const pointer = { x: 545, y: 326 };
    const next = engine.escape({ pointer, button, viewport, avoid: [avoid] });
    const nextRect: Rect = { ...next, width: button.width, height: button.height };

    expect(overlaps(nextRect, avoid)).toBe(false);
  });

  it('keeps the button inside tiny viewports', () => {
    const engine = new EvasionEngine();
    const tinyViewport = { width: 320, height: 180 };
    const button: Rect = { x: 90, y: 64, width: 140, height: 52 };
    const next = engine.escape({
      pointer: { x: 160, y: 90 },
      button,
      viewport: tinyViewport,
    });

    expect(Number.isFinite(next.x)).toBe(true);
    expect(Number.isFinite(next.y)).toBe(true);
    expect(next.x).toBeGreaterThanOrEqual(20);
    expect(next.y).toBeGreaterThanOrEqual(20);
    expect(next.x + button.width).toBeLessThanOrEqual(tinyViewport.width - 20);
    expect(next.y + button.height).toBeLessThanOrEqual(tinyViewport.height - 20);
  });

  it('moves when the pointer is exactly at the center', () => {
    const engine = new EvasionEngine();
    const button: Rect = { x: 560, y: 360, width: 120, height: 52 };
    const pointer = center(button);
    const next = engine.escape({ pointer, button, viewport });
    const nextCenter = center({ ...next, width: button.width, height: button.height });

    expect(Math.hypot(nextCenter.x - pointer.x, nextCenter.y - pointer.y)).toBeGreaterThan(200);
  });

  it('honors custom options and does not mutate input', () => {
    const engine = new EvasionEngine({ triggerRadius: 50, escapeDistance: 180, margin: 24 });
    const button: Rect = { x: 500, y: 300, width: 120, height: 52 };
    const snapshot = { ...button };
    const next = engine.escape({
      pointer: { x: 520, y: 320 },
      button,
      viewport: { width: 900, height: 600 },
    });

    expect(engine.options.triggerRadius).toBe(50);
    expect(engine.isThreat({ x: 449, y: 326 }, button)).toBe(false);
    expect(engine.isThreat({ x: 450, y: 326 }, button)).toBe(true);
    expect(button).toEqual(snapshot);
    expect(next.x).toBeGreaterThanOrEqual(24);
    expect(next.x + button.width).toBeLessThanOrEqual(900 - 24);
    expect(next.y).toBeGreaterThanOrEqual(24);
    expect(next.y + button.height).toBeLessThanOrEqual(600 - 24);
  });
});
