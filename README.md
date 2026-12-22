# AWS file processing platform

Upload a PDF, PNG or JPG, process it in the background, and follow its status on a dashboard. Runs locally on [Floci](https://floci.io/floci/), an open source AWS emulator. No AWS account is needed.



## Local setup

Requires Node.js 22 and Docker.

```sh
npm install
cp .env.example .env
npm run local:up        # start Floci
npm run cdk:bootstrap   # once per fresh Floci volume
npm run cdk -- deploy FppDataStack
npm run env:sync        # copy bucket and table names into .env (after every deploy)
npm run dev:api         # API on http://localhost:3000
npm test                # unit tests
npm run aws -- s3 ls    # AWS CLI against Floci
npm run local:down      # stop Floci, keep its data
```

## Structure

```text
apps/api, worker, validator, web   Applications
packages/shared                    Code used by more than one app
infra/cdk                          CDK app: bin/, lib/, scripts/, tests/
infra/local                        Docker Compose
```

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
| `tests/` | `utils/key.utils.test.ts` |
| `tests/fixtures/` | `job.fixtures.ts` |

An `index.ts` inside a folder only re-exports. Entry points are `src/index.ts` (start), `app.ts` (Fastify app) and `container.ts` (creates the services).

### Shared package

`@fpp/shared` is safe in the browser: constants, types, status rules and key builders. `@fpp/shared/server` is Node.js only: AWS clients, logger, job repository and environment parsing. Code moves to `packages/shared` only when a second app needs it.
