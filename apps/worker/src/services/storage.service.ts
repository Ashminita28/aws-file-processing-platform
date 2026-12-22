import { GetObjectCommand, PutObjectCommand } from "@aws-sdk/client-s3";
import type { StorageService, StorageServiceOptions } from "../types/service.types.js";

export const createStorageService = ({ client, uploadsBucket, outputsBucket }: StorageServiceOptions): StorageService => ({
  async readUpload(key) {
    const { Body } = await client.send(new GetObjectCommand({ Bucket: uploadsBucket, Key: key }));
    if (!Body) throw new Error(`Upload ${key} has no body`);
    return Body.transformToByteArray();
  },

  async writeOutput(key, output) {
    await client.send(
      new PutObjectCommand({ Bucket: outputsBucket, Key: key, Body: output.body, ContentType: output.contentType }),
    );
  },
});
