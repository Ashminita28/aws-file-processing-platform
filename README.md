# AWS file processing platform

Upload a PDF, PNG or JPG, process it in the background, and follow its status on a dashboard. Runs locally on [Floci](https://floci.io/floci/), an open source AWS emulator. No AWS account is needed.



## Local setup

Requires Node.js 22 and Docker.

```sh
npm install
cp .env.example .env
npm run local:up        # start Floci
npm run cdk:bootstrap   # once per fresh Floci volume
npm run aws -- s3 ls    # AWS CLI against Floci
npm run local:down      # stop Floci, keep its data
```

## Structure

```text
apps/api, worker, validator, web   Applications
packages/shared                    Code used by more than one app
infra/cdk                          CDK app (bin/) and its stacks (lib/stacks/)
infra/local                        Docker Compose
```

Inside each `src/`:

| Folder | Holds |
| --- | --- |
| `constants/` | Fixed values |
| `env/` | Reading and validating environment variables; nothing else touches `process.env` |
| `types/` | TypeScript types |
| `utils/` | Small pure functions |
| `services/` | Business logic and AWS calls |
| `routes/` (API) | HTTP endpoints |
| `components/`, `hooks/` (web) | React UI |


