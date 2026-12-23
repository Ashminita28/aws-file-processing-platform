import { GetObjectCommand, type S3Client } from "@aws-sdk/client-s3";
import type { StorageService } from "../types/service.types.js";

export const createStorageService = (client: S3Client): StorageService => ({
  async readHeader({ bucket, key }, length) {
    const { Body } = await client.send(
      new GetObjectCommand({ Bucket: bucket, Key: key, Range: `bytes=0-${length - 1}` }),
    );
    return Body ? Body.transformToByteArray() : new Uint8Array();
  },
});
