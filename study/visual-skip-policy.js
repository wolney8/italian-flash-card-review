/* One waiting period for each fresh round. A draft keeps its original deadline. */
export const SKIP_DELAY_MS = 30_000;

export const createSkipDeadline = (now = Date.now()) => now + SKIP_DELAY_MS;

export function normaliseSkipDeadline(deadline, now = Date.now()) {
  return typeof deadline === 'number' && Number.isFinite(deadline) && deadline >= 0 &&
    deadline <= now + SKIP_DELAY_MS ? deadline : createSkipDeadline(now);
}

export function remainingSkipSeconds(deadline, now = Date.now()) {
  return Math.max(0, Math.ceil((normaliseSkipDeadline(deadline, now) - now) / 1000));
}

export function canSkip(state, now = Date.now()) {
  return Boolean(state && !state.finished && remainingSkipSeconds(state.skipReadyAt, now) === 0);
}
