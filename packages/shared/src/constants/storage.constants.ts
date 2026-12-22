export const UPLOADS_PREFIX = "uploads/";

export const OUTPUTS_PREFIX = "outputs/";

export const UPLOAD_OBJECT_NAME = "source";


export const UPLOAD_KEY_PATTERN = new RegExp(`^${UPLOADS_PREFIX}([^/]+)/${UPLOAD_OBJECT_NAME}\\.[a-z0-9]+$`);

export const FILE_RETENTION_DAYS = 7;

export const UPLOAD_URL_EXPIRES_SECONDS = 300;

export const DOWNLOAD_URL_EXPIRES_SECONDS = 300;
