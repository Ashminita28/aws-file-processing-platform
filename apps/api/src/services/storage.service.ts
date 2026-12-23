import { GetObjectCommand, PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { DOWNLOAD_URL_EXPIRES_SECONDS, UPLOAD_URL_EXPIRES_SECONDS, isoAfterSeconds } from "@fpp/shared";
import type { StorageService, StorageServiceOptions } from "../types/service.types.js";
import { toAttachmentDisposition } from "../utils/file-name.utils.js";

export const createStorageService = ({ signer, uploadsBucket, outputsBucket }: StorageServiceOptions): StorageService => ({
  async presignUpload({ key, contentType, size }) {
    const command = new PutObjectCommand({ Bucket: uploadsBucket, Key: key, ContentType: contentType, ContentLength: size });
    const url = await getSignedUrl(signer, command, {
      expiresIn: UPLOAD_URL_EXPIRES_SECONDS,
      signableHeaders: new Set(["content-type", "content-length"]),
    });
    return {
      url,
      method: "PUT",
      headers: { "content-type": contentType },
      expiresAt: isoAfterSeconds(UPLOAD_URL_EXPIRES_SECONDS),
    };
  },

  async presignDownload({ key, fileName }) {
    const command = new GetObjectCommand({
      Bucket: outputsBucket,
      Key: key,
      ResponseContentDisposition: toAttachmentDisposition(fileName),
    });
    const url = await getSignedUrl(signer, command, { expiresIn: DOWNLOAD_URL_EXPIRES_SECONDS });
    return { url, method: "GET", headers: {}, expiresAt: isoAfterSeconds(DOWNLOAD_URL_EXPIRES_SECONDS) };
  },
});
