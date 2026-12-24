import { STATUS_LABELS, SUMMARY_STATUSES } from "../constants/job-display.constants.js";
import type { JobSummaryProps } from "../types/component.types.js";
import { countByStatus } from "../utils/job.utils.js";

export const JobSummary = ({ jobs }: JobSummaryProps) => {
  const counts = countByStatus(jobs);
  return (
    <ul className="summary">
      {SUMMARY_STATUSES.map((status) => (
        <li key={status} className={`summary__item summary__item--${status}`}>
          <span className="summary__count">{counts[status]}</span>
          <span className="summary__label">{STATUS_LABELS[status]}</span>
        </li>
      ))}
    </ul>
  );
};
