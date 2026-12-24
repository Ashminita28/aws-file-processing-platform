import type { JobRowProps } from "../types/component.types.js";
import { formatBytes } from "../utils/format.utils.js";
import { canDownload, canRetry } from "../utils/job.utils.js";
import { DateTime } from "./date-time.component.js";
import { StatusBadge } from "./status-badge.component.js";

export const JobRow = ({ job, busy, onDownload, onRetry }: JobRowProps) => (
  <tr>
    <td className="job__file" data-label="File">
      <div className="job__cell">
        <span className="job__name" title={job.fileName}>
          {job.fileName}
        </span>
        <span className="job__id" title={job.jobId}>
          {job.jobId.slice(0, 8)}
        </span>
      </div>
    </td>
    <td data-label="Size">{formatBytes(job.size)}</td>
    <td data-label="Status">
      <div className="job__cell">
        <StatusBadge status={job.status} />
        {job.errorReason && <span className="job__error">{job.errorReason}</span>}
      </div>
    </td>
    <td data-label="Attempt">{job.attempt}</td>
    <td data-label="Uploaded">
      <DateTime iso={job.createdAt} />
    </td>
    <td className="job__actions">
      {canDownload(job) && (
        <button type="button" className="button button--primary" disabled={busy} onClick={() => onDownload(job)}>
          Download
        </button>
      )}
      {canRetry(job) && (
        <button type="button" className="button" disabled={busy} onClick={() => onRetry(job)}>
          {busy ? "Retrying…" : "Retry"}
        </button>
      )}
    </td>
  </tr>
);
