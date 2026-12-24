import { useCallback, useEffect, useRef, useState } from "react";
import type { Job } from "@fpp/shared";
import { POLL_INTERVAL_MS } from "../constants/polling.constants.js";
import { listRecentJobs } from "../services/api.service.js";
import type { JobsOptions, JobsState } from "../types/hook.types.js";
import { toErrorMessage } from "../utils/error.utils.js";
import { findFinishedJobs, hasUnfinishedJobs, upsertJob } from "../utils/job.utils.js";

export const useJobs = ({ onFinished }: JobsOptions): JobsState => {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>();
  const current = useRef<Job[]>([]);
  const onFinishedRef = useRef(onFinished);

  useEffect(() => {
    onFinishedRef.current = onFinished;
  }, [onFinished]);

  const apply = useCallback((next: Job[]) => {
    current.current = next;
    setJobs(next);
  }, []);

  const refresh = useCallback(async () => {
    try {
      const next = (await listRecentJobs()).jobs;
      for (const job of findFinishedJobs(current.current, next)) onFinishedRef.current(job);
      apply(next);
      setError(undefined);
    } catch (caught) {
      setError(toErrorMessage(caught));
    } finally {
      setLoading(false);
    }
  }, [apply]);

  const upsert = useCallback((job: Job) => apply(upsertJob(current.current, job)), [apply]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const polling = hasUnfinishedJobs(jobs);
  useEffect(() => {
    if (!polling) return undefined;
    const timer = setInterval(() => void refresh(), POLL_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [polling, refresh]);

  return { jobs, loading, ...(error && { error }), refresh, upsert };
};
