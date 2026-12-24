export const MAX_AZS = 2;

export const SUBNET_CIDR_MASK = 24;

export const SUBNET_NAMES = {
  public: "Public",
  private: "Private",
} as const;

export const HTTP_PORT = 80;

export const HTTPS_PORT = 443;


export const ALB_LISTENER_PORT = HTTP_PORT;

export const API_CONTAINER_PORT = 3000;


export const CLOUDFRONT_PREFIX_LIST_CONTEXT_KEY = "cloudFrontPrefixListId";

export const DEFAULT_CLOUDFRONT_PREFIX_LIST_ID = "pl-3b927c52";
