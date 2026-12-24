import { setTimeout as sleep } from "node:timers/promises";
import { CloudWatchLogsClient, GetQueryResultsCommand, StartQueryCommand } from "@aws-sdk/client-cloudwatch-logs";
import { TRACE_MAX_POLLS, TRACE_POLL_INTERVAL_MS } from "../constants/monitoring.constants.js";

const client = new CloudWatchLogsClient({});

export const runLogsQuery = async (
  logGroupNames: string[],
  queryString: string,
  startTime: number,
): Promise<Record<string, string>[]> => {
  const { queryId } = await client.send(
    new StartQueryCommand({ logGroupNames, queryString, startTime, endTime: Math.floor(Date.now() / 1000) }),
  );
  for (let poll = 0; poll < TRACE_MAX_POLLS; poll += 1) {
    const { status, results } = await client.send(new GetQueryResultsCommand({ queryId }));
    if (status === "Complete") {
      return (results ?? []).map((row) =>
        Object.fromEntries(row.flatMap(({ field, value }) => (field && value !== undefined ? [[field, value]] : []))),
      );
    }
    if (status === "Failed" || status === "Cancelled" || status === "Timeout") throw new Error(`Query ${status}`);
    await sleep(TRACE_POLL_INTERVAL_MS);
  }
  throw new Error("Query did not finish in time");
};
