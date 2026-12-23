import type { PresignedRequest } from "@fpp/shared";
import { PERCENT } from "../constants/upload.constants.js";

export const putFile = (target: PresignedRequest, file: File, onProgress: (percent: number) => void): Promise<void> =>
  new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open(target.method, target.url);
    for (const [name, value] of Object.entries(target.headers)) xhr.setRequestHeader(name, value);

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress(Math.round((event.loaded / event.total) * PERCENT));
    };
    xhr.onload = () =>
      xhr.status >= 200 && xhr.status < 300 ? resolve() : reject(new Error(`Upload failed with HTTP ${xhr.status}`));
    xhr.onerror = () => reject(new Error("Upload failed: storage could not be reached"));
    xhr.send(file);
  });
