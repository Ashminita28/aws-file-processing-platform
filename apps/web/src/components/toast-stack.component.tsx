import type { ToastStackProps } from "../types/component.types.js";

export const ToastStack = ({ toasts, onDismiss }: ToastStackProps) => (
  <div className="toasts" role="status" aria-live="polite">
    {toasts.map((toast) => (
      <div key={toast.id} className={`toast toast--${toast.kind}`}>
        <div className="toast__body">
          <p className="toast__title">{toast.title}</p>
          {toast.message && <p className="toast__message">{toast.message}</p>}
        </div>
        <button type="button" className="toast__close" aria-label="Dismiss" onClick={() => onDismiss(toast.id)}>
          ×
        </button>
      </div>
    ))}
  </div>
);
