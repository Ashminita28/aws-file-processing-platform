import { useCallback, useState } from "react";
import type { Job, SupportedContentType } from "@fpp/shared";
import { PERCENT, UPLOAD_STATE } from "../constants/upload.constants.js";
import { createUpload } from "../services/api.service.js";
import { putFile } from "../services/upload.service.js";
import type { UploadsState } from "../types/hook.types.js";
import type { UploadProgress } from "../types/upload.types.js";
import { toErrorMessage } from "../utils/error.utils.js";

export const useUploads = (onCreated: (job: Job) => void): UploadsState => {
  const [uploads, setUploads] = useState<UploadProgress[]>([]);

  const update = useCallback((id: string, changes: Partial<UploadProgress>) => {
    setUploads((current) => current.map((item) => (item.id === id ? { ...item, ...changes } : item)));
  }, []);

  const upload = useCallback(
    async (file: File) => {
      const id = crypto.randomUUID();
      setUploads((current) => [{ id, fileName: file.name, percent: 0, state: UPLOAD_STATE.uploading }, ...current]);

      try {
        const { job, upload: target } = await createUpload({
          fileName: file.name,
          contentType: file.type as SupportedContentType,
          size: file.size,
        });
        onCreated(job);
        await putFile(target, file, (percent) => update(id, { percent }));
        update(id, { percent: PERCENT, state: UPLOAD_STATE.done });
      } catch (error) {
        update(id, { state: UPLOAD_STATE.error, error: toErrorMessage(error) });
      }
    },
    [onCreated, update],
  );

  const dismiss = useCallback((id: string) => setUploads((current) => current.filter((item) => item.id !== id)), []);

  return { uploads, upload, dismiss };
};
