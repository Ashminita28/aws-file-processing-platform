import type { JobRowProps } from "../types/component.types.js";
import { formatBytes, formatTime } from "../utils/format.utils.js";
import { canDownload, canRetry } from "../utils/job.utils.js";
import { StatusBadge } from "./status-badge.component.js";

export const JobRow = ({ job, onDownload, onRetry }: JobRowProps) => (
  <tr>
    <td className="job__name" title={job.jobId}>
      {job.fileName}
    </td>
    <td>{formatBytes(job.size)}</td>
    <td>
      <StatusBadge status={job.status} />
      {job.errorReason && <div className="job__error">{job.errorReason}</div>}
    </td>
    <td>{job.attempt}</td>
    <td>{formatTime(job.createdAt)}</td>
    <td className="job__actions">
      {canDownload(job) && (
        <button type="button" onClick={() => onDownload(job)}>
          Download
        </button>
      )}
      {canRetry(job) && (
        <button type="button" onClick={() => onRetry(job)}>
          Retry
        </button>
      )}
    </td>
  </tr>
);
