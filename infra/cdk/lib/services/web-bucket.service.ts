import { readFile } from "node:fs/promises";
import { CloudFrontClient, CreateInvalidationCommand } from "@aws-sdk/client-cloudfront";
import { DeleteObjectsCommand, ListObjectsV2Command, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { INVALIDATION_PATHS } from "../constants/web.constants.js";
import type { WebFile } from "../types/web.types.js";

const s3 = new S3Client({ forcePathStyle: Boolean(process.env.AWS_ENDPOINT_URL) });
const cloudFront = new CloudFrontClient({});

export const listKeys = async (bucket: string): Promise<string[]> => {
  const keys: string[] = [];
  let token: string | undefined;
  do {
    const page = await s3.send(new ListObjectsV2Command({ Bucket: bucket, ContinuationToken: token }));
    keys.push(...(page.Contents ?? []).flatMap(({ Key }) => (Key ? [Key] : [])));
    token = page.NextContinuationToken;
  } while (token);
  return keys;
};

export const uploadFile = async (bucket: string, file: WebFile): Promise<void> => {
  await s3.send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: file.key,
      Body: await readFile(file.path),
      ContentType: file.contentType,
      CacheControl: file.cacheControl,
    }),
  );
};

export const deleteKeys = async (bucket: string, keys: string[]): Promise<void> => {
  if (keys.length === 0) return;
  await s3.send(new DeleteObjectsCommand({ Bucket: bucket, Delete: { Objects: keys.map((Key) => ({ Key })) } }));
};

export const invalidateDistribution = async (distributionId: string): Promise<void> => {
  await cloudFront.send(
    new CreateInvalidationCommand({
      DistributionId: distributionId,
      InvalidationBatch: {
        CallerReference: String(Date.now()),
        Paths: { Quantity: INVALIDATION_PATHS.length, Items: [...INVALIDATION_PATHS] },
      },
    }),
  );
};
