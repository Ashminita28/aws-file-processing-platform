import { SERVICE_IMAGES } from "../lib/constants/image.constants.js";
import { buildImage, loginToRegistry, pushImage } from "../lib/services/docker.service.js";
import { getRegistryCredentials, getRepositoryUri, hasImageTag } from "../lib/services/ecr.service.js";
import { getCommitSha, getUncommittedChanges } from "../lib/services/git.service.js";
import { toImageReference, toRegistryHost } from "../lib/utils/ecr-token.utils.js";

const changes = getUncommittedChanges();
if (changes.length > 0) {
  console.error(`Commit these changes first, so the image matches its tag:\n${changes.join("\n")}`);
  process.exit(1);
}

const tag = getCommitSha();
const credentials = await getRegistryCredentials();
const loggedIn = new Set<string>();

for (const { service, dockerfile, repositoryName } of SERVICE_IMAGES) {
  const repositoryUri = await getRepositoryUri(repositoryName);
  const image = toImageReference(repositoryUri, tag);
  if (await hasImageTag(repositoryName, tag)) {
    console.log(`${service}: ${image} already exists`);
    continue;
  }

  const registry = toRegistryHost(repositoryUri);
  if (!loggedIn.has(registry)) {
    loginToRegistry({ registry, ...credentials });
    loggedIn.add(registry);
  }
  buildImage(dockerfile, image);
  pushImage(image);
  console.log(`${service}: pushed ${image}`);
}
