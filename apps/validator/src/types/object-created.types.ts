import type { EventBridgeEvent } from "aws-lambda";

export type ObjectCreatedEvent = EventBridgeEvent<"Object Created", unknown>;

export interface UploadedObject {
  bucket: string;
  key: string;
  size: number;
}
