import type { UPLOAD_STATE } from "../constants/upload.constants.js";

export type UploadState = (typeof UPLOAD_STATE)[keyof typeof UPLOAD_STATE];

export interface UploadProgress {
  id: string;
  fileName: string;
  percent: number;
  state: UploadState;
  error?: string;
}
