import { SendMessageCommand } from "@aws-sdk/client-sqs";
import { FIRST_ATTEMPT } from "@fpp/shared";
import { createSqsClient, jobMessageSchema, parseEnv } from "@fpp/shared/server";
import { queueEnvSchema } from "../src/schemas/env.schemas.js";

const env = parseEnv(queueEnvSchema);
const [jobId, attempt = String(FIRST_ATTEMPT)] = process.argv.slice(2);
const message = jobMessageSchema.parse({ jobId, attempt: Number(attempt) });

const client = createSqsClient({ region: env.AWS_REGION, endpointUrl: env.AWS_ENDPOINT_URL });
const { MessageId } = await client.send(
  new SendMessageCommand({ QueueUrl: env.JOB_QUEUE_URL, MessageBody: JSON.stringify(message) }),
);

console.log(`Sent ${JSON.stringify(message)} as message ${MessageId}`);
