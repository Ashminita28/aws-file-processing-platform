import { QueryDefinition, QueryString } from "aws-cdk-lib/aws-logs";
import { Construct } from "constructs";
import {
  JOB_ID_PLACEHOLDER,
  JOB_TRACE_FIELDS,
  JOB_TRACE_QUERY_NAME,
  JOB_TRACE_SORT,
} from "../constants/monitoring.constants.js";
import type { JobTraceProps } from "../types/monitoring.types.js";

export class JobTraceQuery extends Construct {
  readonly query: QueryDefinition;

  constructor(scope: Construct, id: string, { logGroups }: JobTraceProps) {
    super(scope, id);

    this.query = new QueryDefinition(this, "Query", {
      queryDefinitionName: JOB_TRACE_QUERY_NAME,
      logGroups,
      queryString: new QueryString({
        fields: JOB_TRACE_FIELDS,
        filterStatements: [`jobId = "${JOB_ID_PLACEHOLDER}"`],
        sort: JOB_TRACE_SORT,
      }),
    });
  }
}
