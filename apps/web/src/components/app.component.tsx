import { useCallback, useState } from "react";
import type { Job } from "@fpp/shared";
import { useJobs } from "../hooks/use-jobs.hook.js";
import { useUploads } from "../hooks/use-uploads.hook.js";
import { getDownload, retryJob } from "../services/api.service.js";
import { toErrorMessage } from "../utils/error.utils.js";
import { JobTable } from "./job-table.component.js";
import { UploadPanel } from "./upload-panel.component.js";

export const App = () => {
  const { jobs, error: listError, upsert } = useJobs();
  const { uploads, upload, dismiss } = useUploads(upsert);
  const [actionError, setActionError] = useState<string>();

  const runAction = useCallback(async (action: () => Promise<void>) => {
    setActionError(undefined);
    try {
      await action();
    } catch (error) {
      setActionError(toErrorMessage(error));
    }
  }, []);

  const handleDownload = (job: Job) =>
    runAction(async () => {
      const { download } = await getDownload(job.jobId);
      window.location.assign(download.url);
    });

  const handleRetry = (job: Job) => runAction(async () => upsert((await retryJob(job.jobId)).job));

  const error = actionError ?? listError;

  return (
    <main className="app">
      <h1>File processing</h1>
      <UploadPanel uploads={uploads} onSelect={(files) => files.forEach((file) => void upload(file))} onDismiss={dismiss} />
      {error && <p className="alert">{error}</p>}
      <JobTable jobs={jobs} onDownload={(job) => void handleDownload(job)} onRetry={(job) => void handleRetry(job)} />
    </main>
  );
};
