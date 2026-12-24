import type { JobTableProps } from "../types/component.types.js";
import { JobRow } from "./job-row.component.js";

export const JobTable = ({ jobs, loading, busyIds, onDownload, onRetry }: JobTableProps) => (
  <section className="card card--flush">
    <h2 className="card__title">Recent files</h2>
    {loading && jobs.length === 0 ? (
      <p className="empty">Loading files…</p>
    ) : jobs.length === 0 ? (
      <p className="empty">No files yet. Upload one above to get started.</p>
    ) : (
      <table className="jobs">
        <thead>
          <tr>
            <th>File</th>
            <th>Size</th>
            <th>Status</th>
            <th>Attempt</th>
            <th>Uploaded</th>
            <th>
              <span className="visually-hidden">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {jobs.map((job) => (
            <JobRow
              key={job.jobId}
              job={job}
              busy={busyIds.has(job.jobId)}
              onDownload={onDownload}
              onRetry={onRetry}
            />
          ))}
        </tbody>
      </table>
    )}
  </section>
);
