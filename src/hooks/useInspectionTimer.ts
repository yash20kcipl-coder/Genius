import { useCallback, useEffect, useRef, useState } from 'react';
import { AssignmentStatus } from '../types';

/**
 * Tracks elapsed inspection seconds while a survey is in progress,
 * seeding from `startDateTime` when available and exposing `stopTimer`.
 */
export const useInspectionTimer = (
  surveyStatus: AssignmentStatus,
  startDateTime?: string | null
) => {
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const stopTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (surveyStatus === 'in_progress') {
      if (startDateTime) {
        const diffSec = Math.floor(
          (Date.now() - new Date(startDateTime).getTime()) / 1000
        );
        setElapsedSeconds(diffSec > 0 ? diffSec : 0);
      }
      stopTimer();
      timerRef.current = setInterval(() => {
        setElapsedSeconds((sec) => sec + 1);
      }, 1000);
    } else {
      stopTimer();
    }

    return stopTimer;
  }, [surveyStatus, startDateTime, stopTimer]);

  return { elapsedSeconds, stopTimer };
};
