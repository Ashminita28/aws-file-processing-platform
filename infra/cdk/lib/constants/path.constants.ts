import { fileURLToPath } from "node:url";

export const REPO_ROOT = fileURLToPath(new URL("../../../../", import.meta.url));

export const ROOT_ENV_FILE = fileURLToPath(new URL("../../../../.env", import.meta.url));

export const ROOT_LOCK_FILE = fileURLToPath(new URL("../../../../package-lock.json", import.meta.url));

export const VALIDATOR_ENTRY = fileURLToPath(new URL("../../../../apps/validator/src/index.ts", import.meta.url));
