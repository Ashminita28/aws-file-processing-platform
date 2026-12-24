export const BYTE_UNITS = ["B", "KB", "MB", "GB"] as const;

export const BYTES_PER_UNIT = 1024;

export const DATE_TIME_FORMAT: Intl.DateTimeFormatOptions = {
  day: "2-digit",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
};

export const RELATIVE_TIME_STEPS = [
  { unit: "second", seconds: 60 },
  { unit: "minute", seconds: 60 * 60 },
  { unit: "hour", seconds: 24 * 60 * 60 },
  { unit: "day", seconds: Number.POSITIVE_INFINITY },
] as const;

export const UNIT_SECONDS = { second: 1, minute: 60, hour: 60 * 60, day: 24 * 60 * 60 } as const;
