# AWS file processing platform

Upload a PDF, PNG or JPG, process it in the background, and follow its status on a dashboard. Runs locally on [Floci](https://floci.io/floci/), an open source AWS emulator. No AWS account is needed.



## Local setup

Requires Node.js 22 and Docker.

```sh
npm install
cp .env.example .env
npm run local:up        # start Floci
npm run cdk:bootstrap   # once per fresh Floci volume
npm run cdk -- deploy --all
npm run env:sync        # copy bucket, table and queue names into .env (after every deploy)
npm run images:push     # build the API and worker images and push them to ECR, tagged with the commit SHA
npm run cdk -- deploy FppServiceStack   # ECS API and worker behind the load balancer: http://127.0.0.1:4580/health
npm run cdk -- deploy FppWebStack       # CloudFront and the web bucket
npm run web:publish     # upload the dashboard (Floci); then set SITE_ORIGIN in .env and deploy FppDataStack again
npm run cdk -- deploy FppMonitoringStack   # DLQ and Lambda error alarms
npm run trace -- <jobId>   # every log line for one job, from the API, validator and worker
npm run app:up          # API, worker and dashboard in Docker: http://localhost:5173
npm run app:down        # stop them
npm test                # unit tests
npm run fixtures        # recreate the test files in fixtures/
npm run aws -- s3 ls    # AWS CLI against Floci
npm run local:down      # stop Floci, keep its data
```

To work on the code instead, run `npm run dev:api`, `npm run dev:worker` and `npm run dev:web` in three terminals. The dashboard is then on http://localhost:5173 and sends `/api` to the API on port 3000.

## Structure

```text
apps/api, worker, validator, web   Applications
packages/shared                    Code used by more than one app
infra/cdk                          CDK app: bin/, lib/, scripts/, tests/
infra/local                        Docker Compose
scripts                            Build scripts shared by the apps
fixtures                           Test files for manual checks
```

Each app with a container has its `Dockerfile` in its own folder; the dashboard's nginx config is in `apps/web/docker/`.

Each package keeps source in `src/` (`lib/` for CDK) and tests in `tests/`, mirroring the source path.

### Folders

| Folder | Holds |
| --- | --- |
| `constants/` | Fixed values |
| `types/` | TypeScript types and interfaces |
| `utils/` | Small pure functions |
| `schemas/` | zod schemas for requests and environment variables |
| `errors/` | Error classes |
| `services/` | Logic that calls AWS or other services |
| `repositories/` | Database access |
| `env/` | Loads and validates the environment at startup |
| `routes/` | HTTP endpoints (API) |
| `processors/` | One file type's processing (worker) |
| `plugins/` | Fastify plugins (API) |
| `constructs/`, `stacks/` | CDK building blocks and stacks |
| `components/`, `hooks/` | React UI (web) |
| `tests/fixtures/` | Test data and fakes |

### File names

`<domain>.<role>.ts`, in kebab-case. The role matches the folder: plural for files holding several items, singular for files that build one thing.

| Folder | Example |
| --- | --- |
| `constants/` | `job.constants.ts` |
| `types/` | `job.types.ts` |
| `utils/` | `key.utils.ts` |
| `schemas/` | `file.schemas.ts` |
| `errors/` | `job.errors.ts` |
| `routes/` | `file.routes.ts` |
| `services/` | `file.service.ts` |
| `repositories/` | `job.repository.ts` |
| `plugins/` | `error-handler.plugin.ts` |
| `constructs/` | `jobs-table.construct.ts` |
| `stacks/` | `data.stack.ts` |
| `processors/` | `image.processor.ts` |
| `components/` | `job-table.component.tsx` |
| `hooks/` | `use-jobs.hook.ts` |
| `tests/` | `utils/key.utils.test.ts` |
| `tests/fixtures/` | `job.fixtures.ts` |

An `index.ts` inside a folder only re-exports. Entry points are `src/index.ts` (start), `app.ts` (Fastify app) and `container.ts` (creates the services).

### Shared package

`@fpp/shared` is safe in the browser: constants, types, status rules and key builders. `@fpp/shared/server` is Node.js only: AWS clients, logger, job repository and environment parsing. Code moves to `packages/shared` only when a second app needs it.
