/**
 * Formats a total number of seconds into "HH:MM:SS".
 */
export const formatTimer = (totalSeconds: number): string => {
  const safeSeconds = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(safeSeconds / 3600);
  const mins = Math.floor((safeSeconds % 3600) / 60);
  const secs = safeSeconds % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(hrs)}:${pad(mins)}:${pad(secs)}`;
};

/**
 * Formats the elapsed duration between two ISO timestamps into "HH:MM:SS".
 * Uses current time when endIso is omitted.
 */
export const formatDuration = (startIso: string, endIso?: string): string => {
  const startMs = new Date(startIso).getTime();
  const endMs = endIso ? new Date(endIso).getTime() : Date.now();
  const totalSeconds = Math.max(0, Math.floor((endMs - startMs) / 1000));
  return formatTimer(totalSeconds);
};
