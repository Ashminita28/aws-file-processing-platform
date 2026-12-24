export const TOAST_KIND = {
  success: "success",
  error: "error",
  info: "info",
} as const;

export const TOAST_DURATION_MS = {
  success: 4000,
  info: 4000,
  error: 8000,
} as const;

export const MAX_TOASTS = 4;
