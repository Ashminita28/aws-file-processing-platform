import type { FastifyPluginAsync } from "fastify";
import { HTTP_STATUS } from "../constants/error.constants.js";
import { createUploadBodySchema, jobIdParamsSchema, listJobsQuerySchema } from "../schemas/file.schemas.js";
import type { FileRoutesOptions } from "../types/route.types.js";

export const fileRoutes: FastifyPluginAsync<FileRoutesOptions> = async (app, { files }) => {
  app.post("/files", async (request, reply) => {
    const body = createUploadBodySchema.parse(request.body);
    return reply.status(HTTP_STATUS.created).send(await files.createUpload(body));
  });

  app.get("/files", async (request) => files.listJobs(listJobsQuerySchema.parse(request.query)));

  app.get("/files/:id", async (request) => {
    const { id } = jobIdParamsSchema.parse(request.params);
    return { job: await files.getJob(id) };
  });

  app.get("/files/:id/download", async (request) => {
    const { id } = jobIdParamsSchema.parse(request.params);
    return files.getDownload(id);
  });

  app.post("/files/:id/retry", async (request, reply) => {
    const { id } = jobIdParamsSchema.parse(request.params);
    return reply.status(HTTP_STATUS.accepted).send(await files.retryJob(id));
  });
};
