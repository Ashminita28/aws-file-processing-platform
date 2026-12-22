import { buildApp } from "./app.js";
import { loadEnv } from "./env/api.env.js";
import { createServices } from "./container.js";

const env = loadEnv();
const services = createServices(env);
const app = await buildApp(services);


for (const signal of ["SIGINT", "SIGTERM"] as const) {
  process.once(signal, async () => {
    services.logger.info({ signal }, "Shutting down");
    await app.close();
    process.exit(0);
  });
}

await app.listen({ port: env.API_PORT, host: env.API_HOST });
