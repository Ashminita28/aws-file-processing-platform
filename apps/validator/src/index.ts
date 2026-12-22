import { createServices } from "./container.js";
import { loadEnv } from "./env/validator.env.js";
import type { ObjectCreatedEvent } from "./types/object-created.types.js";
import type { ValidationOutcome } from "./types/validation.types.js";
import { toUploadedObject } from "./utils/object-created.utils.js";

const { validator } = createServices(loadEnv());

export const handler = async (event: ObjectCreatedEvent): Promise<{ outcome: ValidationOutcome }> => ({
  outcome: await validator.validate(toUploadedObject(event)),
});
