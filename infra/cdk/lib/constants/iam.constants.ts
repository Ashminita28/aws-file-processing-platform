export const LAMBDA_SERVICE_PRINCIPAL = "lambda.amazonaws.com";

export const VALIDATOR_ACTIONS = {
  readUpload: ["s3:GetObject"],
  readAndUpdateJob: ["dynamodb:GetItem", "dynamodb:UpdateItem"],
  sendJob: ["sqs:SendMessage"],
  writeLogs: ["logs:CreateLogStream", "logs:PutLogEvents"],
} as const;
