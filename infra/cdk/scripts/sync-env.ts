import { readFile, writeFile } from "node:fs/promises";
import { ROOT_ENV_FILE } from "../lib/constants/path.constants.js";
import { OUTPUT_ENV_VARS, STACK_NAMES } from "../lib/constants/stack.constants.js";
import { readStackOutputs } from "../lib/services/stack-output.service.js";
import { mapOutputsToEnv, upsertEnvLines } from "../lib/utils/env-file.utils.js";

const outputs = await readStackOutputs(STACK_NAMES.data);
const values = mapOutputsToEnv(outputs, OUTPUT_ENV_VARS, STACK_NAMES.data);

await writeFile(ROOT_ENV_FILE, upsertEnvLines(await readFile(ROOT_ENV_FILE, "utf8"), values));
for (const [name, value] of Object.entries(values)) console.log(`${name}=${value}`);
