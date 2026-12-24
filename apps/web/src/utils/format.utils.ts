import {
  BYTE_UNITS,
  BYTES_PER_UNIT,
  DATE_TIME_FORMAT,
  RELATIVE_TIME_STEPS,
  UNIT_SECONDS,
} from "../constants/format.constants.js";

export const formatBytes = (bytes: number): string => {
  let value = bytes;
  let unit = 0;
  while (value >= BYTES_PER_UNIT && unit < BYTE_UNITS.length - 1) {
    value /= BYTES_PER_UNIT;
    unit += 1;
  }
  return `${unit === 0 ? value : value.toFixed(1)} ${BYTE_UNITS[unit]}`;
};

export const formatDateTime = (iso: string, locale?: string): string =>
  new Intl.DateTimeFormat(locale, DATE_TIME_FORMAT).format(new Date(iso));

export const formatRelative = (iso: string, now: number = Date.now(), locale?: string): string => {
  const seconds = Math.min(0, Math.round((new Date(iso).getTime() - now) / 1000));
  const step = RELATIVE_TIME_STEPS.find(({ seconds: limit }) => Math.abs(seconds) < limit) ?? RELATIVE_TIME_STEPS[3];
  return new Intl.RelativeTimeFormat(locale, { numeric: "auto" }).format(
    Math.round(seconds / UNIT_SECONDS[step.unit]),
    step.unit,
  );
};
