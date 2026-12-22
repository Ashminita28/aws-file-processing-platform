import { Duration } from "aws-cdk-lib";


export const UPLOAD_CORS_ORIGINS = ["http://localhost:5173"];


export const OBJECT_EXPIRATION = Duration.days(7);


export const INCOMPLETE_UPLOAD_EXPIRATION = Duration.days(1);


export const CORS_MAX_AGE_SECONDS = 3000;
