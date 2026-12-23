import { useCallback, useEffect, useState } from "react";
import type { Job } from "@fpp/shared";
import { POLL_INTERVAL_MS } from "../constants/polling.constants.js";
import { listRecentJobs } from "../services/api.service.js";
import type { JobsState } from "../types/hook.types.js";
import { toErrorMessage } from "../utils/error.utils.js";
import { hasUnfinishedJobs, upsertJob } from "../utils/job.utils.js";

export const useJobs = (): JobsState => {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [error, setError] = useState<string>();

  const refresh = useCallback(async () => {
    try {
      setJobs((await listRecentJobs()).jobs);
      setError(undefined);
    } catch (caught) {
      setError(toErrorMessage(caught));
    }
  }, []);

  const upsert = useCallback((job: Job) => setJobs((current) => upsertJob(current, job)), []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const polling = hasUnfinishedJobs(jobs);
  useEffect(() => {
    if (!polling) return undefined;
    const timer = setInterval(() => void refresh(), POLL_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [polling, refresh]);

  return { jobs, ...(error && { error }), refresh, upsert };
};
