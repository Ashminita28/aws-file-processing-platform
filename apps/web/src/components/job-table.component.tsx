import type { JobTableProps } from "../types/component.types.js";
import { JobRow } from "./job-row.component.js";

export const JobTable = ({ jobs, onDownload, onRetry }: JobTableProps) => {
  if (jobs.length === 0) return <p className="empty">No files yet.</p>;

  return (
    <table className="jobs">
      <thead>
        <tr>
          <th>File</th>
          <th>Size</th>
          <th>Status</th>
          <th>Attempt</th>
          <th>Created</th>
          <th aria-label="Actions" />
        </tr>
      </thead>
      <tbody>
        {jobs.map((job) => (
          <JobRow key={job.jobId} job={job} onDownload={onDownload} onRetry={onRetry} />
        ))}
      </tbody>
    </table>
  );
};
