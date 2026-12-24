import type { TOAST_KIND } from "../constants/toast.constants.js";

export type ToastKind = (typeof TOAST_KIND)[keyof typeof TOAST_KIND];

export interface ToastInput {
  kind: ToastKind;
  title: string;
  message?: string;
}

export interface Toast extends ToastInput {
  id: string;
}

export type Notify = (toast: ToastInput) => void;
