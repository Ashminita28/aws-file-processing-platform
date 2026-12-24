export interface ServiceImage {
  service: string;
  dockerfile: string;
  repositoryName: string;
}

export interface RegistryCredentials {
  username: string;
  password: string;
}

export interface RegistryLogin extends RegistryCredentials {
  registry: string;
}
