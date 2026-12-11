// The phone's mission time buttons, in the order they are drawn: minus on the
// left, plus on the right (owner, 2026-12-11), so the row reads like a number
// line. Minus is red, plus green, and a bigger step is a stronger shade. The
// action id of each button is unchanged, so the loading state and the desktop's
// answer still find it.

export interface MissionTimeStep {
  delta: -10 | -5 | -1 | 1 | 5 | 10;
  label: string;
  idSuffix: string;
  className: string;
}

export const MISSION_TIME_STEPS: readonly MissionTimeStep[] = [
  { delta: -10, label: '−10m', idSuffix: 'neg10', className: 'bg-rose-200 text-rose-900 border-rose-300' },
  { delta: -5,  label: '−5m',  idSuffix: 'neg5',  className: 'bg-rose-100 text-rose-800 border-rose-200' },
  { delta: -1,  label: '−1m',  idSuffix: 'neg1',  className: 'bg-rose-50 text-rose-700 border-rose-200' },
  { delta: 1,   label: '+1m',  idSuffix: '1',     className: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  { delta: 5,   label: '+5m',  idSuffix: '5',     className: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
  { delta: 10,  label: '+10m', idSuffix: '10',    className: 'bg-emerald-200 text-emerald-900 border-emerald-300' },
];
