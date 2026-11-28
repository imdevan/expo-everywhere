import { useWindowDimensions } from 'react-native';

import { type Breakpoint, breakpoints } from '../theme/tokens';

const order: Breakpoint[] = ['sm', 'md', 'lg', 'xl'];

export function breakpointForWidth(width: number): Breakpoint {
  let current: Breakpoint = 'sm';
  for (const bp of order) if (width >= breakpoints[bp]) current = bp;
  return current;
}

/** Current breakpoint, plus helpers for "at least" comparisons. */
export function useBreakpoint() {
  const { width } = useWindowDimensions();
  const bp = breakpointForWidth(width);
  const index = order.indexOf(bp);
  return {
    breakpoint: bp,
    width,
    /** True when the screen is at least `target` wide. */
    up: (target: Breakpoint) => index >= order.indexOf(target),
  };
}

/** A plain value, or per-breakpoint values that cascade upward from `base`. */
export type Responsive<T> = T | { base: T; md?: T; lg?: T; xl?: T };

const isResponsiveObject = <T>(v: Responsive<T>): v is { base: T; md?: T; lg?: T; xl?: T } =>
  typeof v === 'object' && v !== null && 'base' in (v as object);

export function resolveResponsive<T>(value: Responsive<T>, bp: Breakpoint): T {
  if (!isResponsiveObject(value)) return value;
  let result = value.base;
  for (const key of ['md', 'lg', 'xl'] as const) {
    if (order.indexOf(bp) >= order.indexOf(key) && value[key] !== undefined) {
      result = value[key] as T;
    }
  }
  return result;
}

/** Resolve a responsive value for the current window width. */
export function useResponsive<T>(value: Responsive<T>): T {
  const { breakpoint } = useBreakpoint();
  return resolveResponsive(value, breakpoint);
}
