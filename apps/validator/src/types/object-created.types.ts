import type { EventBridgeEvent } from "aws-lambda";
import type { z } from "zod";
import type { objectCreatedDetailSchema } from "../schemas/object-created.schemas.js";

export type ObjectCreatedDetail = z.output<typeof objectCreatedDetailSchema>;

export type ObjectCreatedEvent = EventBridgeEvent<"Object Created", unknown>;

export interface UploadedObject {
  bucket: string;
  key: string;
  size: number;
}
