// A session command (start, restart, stop, reset) is acknowledged by the channel
// in about 100 ms, but the desktop broadcasts its new state debounced by about
// 1 s. Until that state arrives the phone still shows the old controls, so a
// second tap sent a second command: a second Restart restarted the timer again.
// The controls keep waiting until the desktop's mission state changes, or for
// SESSION_AWAIT_MS at most, so a lost answer never leaves them disabled.

export const SESSION_AWAIT_MS = 5_000;

export interface PendingSession {
  signature: string;
  untilMs: number;
}

const SESSION_COMMAND = /^(morning|evening)-(start|restart|stop|reset)$/;

export const isSessionCommandId = (actionId: string) => SESSION_COMMAND.test(actionId);

/**
 * The commands whose answer changes the mission signature. Reset tasks clears
 * the checklist only, so nothing in the signature would end its wait; sent
 * twice it clears the same checklist twice, which is harmless.
 */
export const awaitsDesktop = (actionId: string) => isSessionCommandId(actionId) && !actionId.endsWith('-reset');

/** What a session command changes on the desktop: which mission runs, and when each run started. */
export function missionSignature(
  activeMission: string | undefined,
  morningStartedAt: string | null | undefined,
  eveningStartedAt: string | null | undefined,
): string {
  return `${activeMission ?? '?'}|${morningStartedAt ?? ''}|${eveningStartedAt ?? ''}`;
}

export const awaitSession = (signature: string, nowMs: number): PendingSession => ({ signature, untilMs: nowMs + SESSION_AWAIT_MS });

/** Whether the controls still wait on the desktop's answer to `pending`. */
export function sessionAwaited(pending: PendingSession | null, signature: string, nowMs: number): boolean {
  return pending !== null && pending.signature === signature && nowMs < pending.untilMs;
}
