import { TRACE_LOOKBACK_SECONDS, toJobTraceQuery } from "../lib/constants/monitoring.constants.js";
import { OUTPUT_NAMES, STACK_NAMES } from "../lib/constants/stack.constants.js";
import { runLogsQuery } from "../lib/services/log-query.service.js";
import { readStackOutputs } from "../lib/services/stack-output.service.js";

const jobId = process.argv[2];
if (!jobId) {
  console.error("Usage: npm run trace -- <jobId>");
  process.exit(1);
}

const service = await readStackOutputs(STACK_NAMES.service);
const processing = await readStackOutputs(STACK_NAMES.processing);
const logGroups = [
  service[OUTPUT_NAMES.apiLogGroup],
  processing[OUTPUT_NAMES.validatorLogGroup],
  service[OUTPUT_NAMES.workerLogGroup],
].filter((name): name is string => Boolean(name));

const rows = await runLogsQuery(logGroups, toJobTraceQuery(jobId), Math.floor(Date.now() / 1000) - TRACE_LOOKBACK_SECONDS);
for (const row of rows) console.log(`${row["@timestamp"] ?? ""}  ${(row.service ?? "").padEnd(9)}  ${row.msg ?? ""}`);
console.log(`${rows.length} log lines for ${jobId}`);
