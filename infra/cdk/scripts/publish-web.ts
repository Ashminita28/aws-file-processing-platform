import { execFileSync } from "node:child_process";
import { readdir } from "node:fs/promises";
import { join } from "node:path";
import { REPO_ROOT, WEB_BUILD_DIR } from "../lib/constants/path.constants.js";
import { OUTPUT_NAMES, STACK_NAMES } from "../lib/constants/stack.constants.js";
import { WEB_WORKSPACE } from "../lib/constants/web.constants.js";
import { readStackOutputs } from "../lib/services/stack-output.service.js";
import { deleteKeys, invalidateDistribution, listKeys, uploadFile } from "../lib/services/web-bucket.service.js";
import { findStaleKeys, toWebFile } from "../lib/utils/web-files.utils.js";

// Uploads the dashboard when WebStack is deployed with SITE_DEPLOYMENT=script (the Floci setup)
execFileSync("npm", ["run", "build", "-w", WEB_WORKSPACE], { cwd: REPO_ROOT, stdio: "inherit", shell: true });

const outputs = await readStackOutputs(STACK_NAMES.web);
const bucket = outputs[OUTPUT_NAMES.webBucket];
const distributionId = outputs[OUTPUT_NAMES.distributionId];
if (!bucket || !distributionId) throw new Error(`${STACK_NAMES.web} has no web bucket or distribution output`);

const entries = await readdir(WEB_BUILD_DIR, { recursive: true, withFileTypes: true });
const files = entries.filter((entry) => entry.isFile()).map((entry) => toWebFile(WEB_BUILD_DIR, join(entry.parentPath, entry.name)));

for (const file of files) await uploadFile(bucket, file);
const stale = findStaleKeys(await listKeys(bucket), files);
await deleteKeys(bucket, stale);
await invalidateDistribution(distributionId);

console.log(`Uploaded ${files.length} files to ${bucket}, removed ${stale.length}, invalidated ${distributionId}`);
