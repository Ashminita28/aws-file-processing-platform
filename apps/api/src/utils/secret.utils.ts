import { createHash, timingSafeEqual } from "node:crypto";

const digest = (value: string): Buffer => createHash("sha256").update(value).digest();

// Hashing first gives equal-length buffers, so the comparison time does not reveal the secret's length
export const secretsMatch = (received: string | undefined, expected: string): boolean =>
  received !== undefined && timingSafeEqual(digest(received), digest(expected));
