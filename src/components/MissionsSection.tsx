import { useEffect, useState } from 'react';
import { Section } from './Section';
import { awaitSession, awaitsDesktop, missionSignature, sessionAwaited, type PendingSession } from './sessionAwait';
import { MissionCard } from './MissionCard';
import { useMissionCountdown } from './useMissionCountdown';
import type { RemoteAction, RemoteMission } from '../types';

interface MissionsSectionProps {
  connected: boolean;
  activeMission?: 'morning' | 'evening' | 'none';
  missionStartedAt?: string | null;
  missionDurationMins?: number | null;
  whiningDetected?: boolean;
  missionTasks?: Array<{ id: string; label: string; icon: string; completed: boolean; locked: boolean }>;
  missions?: RemoteMission[];
  lastCompletedOrFailedMorningDate?: string | null;
  lastCompletedOrFailedEveningDate?: string | null;
  loadingActions: Set<string>;
  dispatchAction: (action: RemoteAction, actionId: string) => void;
}

export function MissionsSection({
  activeMission,
  connected,
  missionStartedAt,
  missionDurationMins,
  whiningDetected,
  missionTasks,
  missions,
  lastCompletedOrFailedMorningDate,
  lastCompletedOrFailedEveningDate,
  loadingActions,
  dispatchAction,
}: MissionsSectionProps) {
  
  // Find detailed missions or build fallbacks
  const morningMissionData = missions?.find(m => m.phase === 'morning') ?? {
    phase: 'morning' as const,
    active: activeMission === 'morning',
    startsAt: '06:00',
    startedAt: activeMission === 'morning' ? missionStartedAt : null,
    durationMins: activeMission === 'morning' ? missionDurationMins : null,
    whiningDetected: activeMission === 'morning' ? !!whiningDetected : false,
    tasks: activeMission === 'morning' ? (missionTasks ?? []) : [],
  };

  const eveningMissionData = missions?.find(m => m.phase === 'evening') ?? {
    phase: 'evening' as const,
    active: activeMission === 'evening',
    startsAt: '19:00',
    startedAt: activeMission === 'evening' ? missionStartedAt : null,
    durationMins: activeMission === 'evening' ? missionDurationMins : null,
    whiningDetected: activeMission === 'evening' ? !!whiningDetected : false,
    tasks: activeMission === 'evening' ? (missionTasks ?? []) : [],
  };

  const morningCountdown = useMissionCountdown(morningMissionData.startedAt, morningMissionData.durationMins);
  const eveningCountdown = useMissionCountdown(eveningMissionData.startedAt, eveningMissionData.durationMins);

  // An outcome date includes failed attempts; it labels history without restricting another start.
  const todayStr = new Date().toLocaleDateString('sv');
  const morningAttemptedToday = lastCompletedOrFailedMorningDate === todayStr;
  const eveningAttemptedToday = lastCompletedOrFailedEveningDate === todayStr;

  const isAnyActive = morningMissionData.active || eveningMissionData.active;

  // A session command waits for the desktop's new state, not only the send (sessionAwait.ts).
  const signature = missionSignature(activeMission, morningMissionData.startedAt, eveningMissionData.startedAt);
  const [pending, setPending] = useState<(PendingSession & { actionId: string }) | null>(null);
  useEffect(() => {
    if (!pending) return;
    // Answered (the desktop's state changed): drop it now; else when the wait runs out.
    const delay = pending.signature !== signature ? 0 : Math.max(0, pending.untilMs - Date.now());
    const timer = setTimeout(() => setPending(null), delay);
    return () => clearTimeout(timer);
  }, [pending, signature]);
  // The timer above ends the wait at SESSION_AWAIT_MS; render reads no clock.
  const awaited = pending !== null && sessionAwaited(pending, signature, pending.untilMs - 1);
  const sessionLoading = awaited ? new Set([...loadingActions, pending.actionId]) : loadingActions;
  const sendAction = (action: RemoteAction, actionId: string) => {
    if (awaitsDesktop(actionId)) setPending({ ...awaitSession(signature, Date.now()), actionId });
    dispatchAction(action, actionId);
  };

  return (
    <Section title="Missions">
      <div className="flex flex-col gap-4">
        {(!isAnyActive || morningMissionData.active) && (
          <MissionCard
            mission={morningMissionData}
            countdown={morningCountdown}
            attemptedToday={morningAttemptedToday}
            activeMission={activeMission}
            connected={connected}
            loadingActions={sessionLoading}
            dispatchAction={sendAction}
          />
        )}
        {(!isAnyActive || eveningMissionData.active) && (
          <MissionCard
            mission={eveningMissionData}
            countdown={eveningCountdown}
            attemptedToday={eveningAttemptedToday}
            activeMission={activeMission}
            connected={connected}
            loadingActions={sessionLoading}
            dispatchAction={sendAction}
          />
        )}
      </div>
    </Section>
  );
}
