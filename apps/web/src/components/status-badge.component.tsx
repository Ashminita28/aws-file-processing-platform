import { STATUS_LABELS } from "../constants/job-display.constants.js";
import type { StatusBadgeProps } from "../types/component.types.js";

export const StatusBadge = ({ status }: StatusBadgeProps) => (
  <span className={`badge badge--${status}`}>{STATUS_LABELS[status]}</span>
);
