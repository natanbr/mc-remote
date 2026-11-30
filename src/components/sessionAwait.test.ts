import { test } from 'node:test';
import assert from 'node:assert/strict';
import { awaitSession, awaitsDesktop, isSessionCommandId, missionSignature, sessionAwaited, SESSION_AWAIT_MS } from './sessionAwait.ts';

const idle = missionSignature('none', null, null);

test('only start, restart, stop and reset are session commands', () => {
  for (const id of ['morning-start', 'evening-restart', 'morning-stop', 'evening-reset']) assert.equal(isSessionCommandId(id), true);
  for (const id of ['morning-time-1', 'evening-whining', 'task-x']) assert.equal(isSessionCommandId(id), false);
});

test('a session command keeps the controls waiting after the send until the desktop state changes', () => {
  const pending = awaitSession(idle, 1_000);
  // The send was acknowledged, but the desktop's debounced state has not arrived yet.
  assert.equal(sessionAwaited(pending, idle, 1_500), true);
  // The desktop now reports the morning running: the wait is over.
  assert.equal(sessionAwaited(pending, missionSignature('morning', '2026-11-30T07:00:00Z', null), 1_600), false);
});

test('a restart waits until the running mission reports a new start', () => {
  const running = missionSignature('morning', '2026-11-30T07:00:00Z', null);
  const pending = awaitSession(running, 1_000);
  assert.equal(sessionAwaited(pending, running, 1_900), true);
  assert.equal(sessionAwaited(pending, missionSignature('morning', '2026-11-30T07:05:00Z', null), 2_000), false);
});

test('the wait never sticks: it ends on its own when the desktop never answers', () => {
  const pending = awaitSession(idle, 1_000);
  assert.equal(sessionAwaited(pending, idle, 1_000 + SESSION_AWAIT_MS), false);
  assert.equal(sessionAwaited(null, idle, 1_000), false);
});

test('start, restart and stop wait for the desktop; reset tasks does not (its answer changes no signature)', () => {
  for (const id of ['morning-start', 'evening-restart', 'morning-stop']) assert.equal(awaitsDesktop(id), true);
  assert.equal(awaitsDesktop('evening-reset'), false);
  assert.equal(awaitsDesktop('morning-time-1'), false);
});
