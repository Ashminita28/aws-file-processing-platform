import { useCallback, useState } from "react";
import type { SupportedContentType } from "@fpp/shared";
import { TOAST_KIND } from "../constants/toast.constants.js";
import { PERCENT, UPLOAD_ROW_LINGER_MS, UPLOAD_STATE } from "../constants/upload.constants.js";
import { createUpload } from "../services/api.service.js";
import { putFile } from "../services/upload.service.js";
import type { UploadsOptions, UploadsState } from "../types/hook.types.js";
import type { UploadProgress } from "../types/upload.types.js";
import { toErrorMessage } from "../utils/error.utils.js";
import { createLocalId } from "../utils/id.utils.js";
import { findUploadProblem } from "../utils/upload-check.utils.js";

export const useUploads = ({ onCreated, notify }: UploadsOptions): UploadsState => {
  const [uploads, setUploads] = useState<UploadProgress[]>([]);

  const update = useCallback((id: string, changes: Partial<UploadProgress>) => {
    setUploads((current) => current.map((item) => (item.id === id ? { ...item, ...changes } : item)));
  }, []);

  const dismiss = useCallback((id: string) => setUploads((current) => current.filter((item) => item.id !== id)), []);

  const upload = useCallback(
    async (file: File) => {
      const problem = findUploadProblem(file);
      if (problem) {
        notify({ kind: TOAST_KIND.error, title: `${file.name} was not uploaded`, message: problem });
        return;
      }

      const id = createLocalId();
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
        notify({ kind: TOAST_KIND.success, title: `${file.name} uploaded`, message: "Processing has started." });
        setTimeout(() => dismiss(id), UPLOAD_ROW_LINGER_MS);
      } catch (error) {
        const message = toErrorMessage(error);
        update(id, { state: UPLOAD_STATE.error, error: message });
        notify({ kind: TOAST_KIND.error, title: `${file.name} could not be uploaded`, message });
      }
    },
    [dismiss, notify, onCreated, update],
  );

  return { uploads, upload, dismiss };
};
