import { useCallback, useState } from "react";
import { JOB_STATUS, type Job } from "@fpp/shared";
import { TOAST_KIND } from "../constants/toast.constants.js";
import { useJobs } from "../hooks/use-jobs.hook.js";
import { useToasts } from "../hooks/use-toasts.hook.js";
import { useUploads } from "../hooks/use-uploads.hook.js";
import { getDownload, retryJob } from "../services/api.service.js";
import { toErrorMessage } from "../utils/error.utils.js";
import { JobSummary } from "./job-summary.component.js";
import { JobTable } from "./job-table.component.js";
import { ToastStack } from "./toast-stack.component.js";
import { UploadPanel } from "./upload-panel.component.js";

export const App = () => {
  const { toasts, notify, dismiss: dismissToast } = useToasts();
  const [busyIds, setBusyIds] = useState<ReadonlySet<string>>(new Set());

  const handleFinished = useCallback(
    (job: Job) =>
      job.status === JOB_STATUS.completed
        ? notify({ kind: TOAST_KIND.success, title: `${job.fileName} is ready`, message: "You can download it now." })
        : notify({ kind: TOAST_KIND.error, title: `${job.fileName} failed`, message: job.errorReason }),
    [notify],
  );

  const { jobs, loading, error, upsert } = useJobs({ onFinished: handleFinished });
  const { uploads, upload, dismiss } = useUploads({ onCreated: upsert, notify });

  const runAction = async (job: Job, failureTitle: string, action: () => Promise<void>) => {
    setBusyIds((current) => new Set(current).add(job.jobId));
    try {
      await action();
    } catch (caught) {
      notify({ kind: TOAST_KIND.error, title: failureTitle, message: toErrorMessage(caught) });
    } finally {
      setBusyIds((current) => {
        const next = new Set(current);
        next.delete(job.jobId);
        return next;
      });
    }
  };

  const handleDownload = (job: Job) =>
    runAction(job, `Could not download ${job.fileName}`, async () => {
      const { download } = await getDownload(job.jobId);
      window.location.assign(download.url);
      notify({ kind: TOAST_KIND.info, title: "Download started", message: job.fileName });
    });

  const handleRetry = (job: Job) =>
    runAction(job, `Could not retry ${job.fileName}`, async () => {
      const { job: retried } = await retryJob(job.jobId);
      upsert(retried);
      notify({ kind: TOAST_KIND.info, title: `Retrying ${job.fileName}`, message: `Attempt ${retried.attempt} has started.` });
    });

  return (
    <div className="page">
      <header className="header">
        <div>
          <h1 className="header__title">File processing</h1>
          <p className="header__subtitle">Upload images or PDFs to create thumbnails and read PDF details.</p>
        </div>
        <JobSummary jobs={jobs} />
      </header>

      <main className="content">
        <UploadPanel uploads={uploads} onSelect={(files) => files.forEach((file) => void upload(file))} onDismiss={dismiss} />
        {error && (
          <p className="alert" role="alert">
            Could not load files: {error}
          </p>
        )}
        <JobTable
          jobs={jobs}
          loading={loading}
          busyIds={busyIds}
          onDownload={(job) => void handleDownload(job)}
          onRetry={(job) => void handleRetry(job)}
        />
      </main>

      <ToastStack toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
};
