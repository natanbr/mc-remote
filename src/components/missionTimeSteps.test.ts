import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MISSION_TIME_STEPS } from './missionTimeSteps.ts';

test('the time buttons read −10 −5 −1 +1 +5 +10, left to right', () => {
  assert.deepEqual(MISSION_TIME_STEPS.map(s => s.delta), [-10, -5, -1, 1, 5, 10]);
});

test('minus buttons are red and plus buttons green', () => {
  for (const s of MISSION_TIME_STEPS) {
    assert.match(s.className, s.delta < 0 ? /\brose-/ : /\bemerald-/, `${s.label}`);
    assert.doesNotMatch(s.className, s.delta < 0 ? /emerald-/ : /rose-/, `${s.label}`);
  }
});

test('each button keeps the action id it had before the reorder', () => {
  const ids = Object.fromEntries(MISSION_TIME_STEPS.map(s => [s.delta, s.idSuffix]));
  assert.deepEqual(ids, { '-10': 'neg10', '-5': 'neg5', '-1': 'neg1', '1': '1', '5': '5', '10': '10' });
});

test('the mission card draws its time buttons from this list only', () => {
  const card = readFileSync(new URL('./MissionCard.tsx', import.meta.url), 'utf8');
  assert.match(card, /MISSION_TIME_STEPS\.map/);
  assert.equal((card.match(/ADJUST_MISSION_END/g) ?? []).length, 1, 'one dispatch, inside the map');
});
