import { useCallback, useEffect, useRef, useState } from "react";
import { MAX_TOASTS, TOAST_DURATION_MS } from "../constants/toast.constants.js";
import type { ToastsState } from "../types/hook.types.js";
import type { Toast, ToastInput } from "../types/toast.types.js";
import { createLocalId } from "../utils/id.utils.js";

export const useToasts = (): ToastsState => {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const timers = useRef(new Map<string, ReturnType<typeof setTimeout>>());

  const dismiss = useCallback((id: string) => {
    clearTimeout(timers.current.get(id));
    timers.current.delete(id);
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const notify = useCallback(
    (input: ToastInput) => {
      const id = createLocalId();
      setToasts((current) => [...current, { ...input, id }].slice(-MAX_TOASTS));
      timers.current.set(
        id,
        setTimeout(() => dismiss(id), TOAST_DURATION_MS[input.kind]),
      );
    },
    [dismiss],
  );

  useEffect(() => {
    const pending = timers.current;
    return () => {
      for (const timer of pending.values()) clearTimeout(timer);
      pending.clear();
    };
  }, []);

  return { toasts, notify, dismiss };
};
