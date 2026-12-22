import { objectCreatedDetailSchema } from "../schemas/object-created.schemas.js";
import type { ObjectCreatedEvent, UploadedObject } from "../types/object-created.types.js";

export const toUploadedObject = (event: ObjectCreatedEvent): UploadedObject => {
  const { bucket, object } = objectCreatedDetailSchema.parse(event.detail);
  return { bucket: bucket.name, key: object.key, size: object.size };
};
