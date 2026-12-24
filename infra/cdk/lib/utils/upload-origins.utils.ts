import type { Node } from "constructs";
import { CONTEXT_KEYS } from "../constants/context.constants.js";
import { LOCAL_UPLOAD_ORIGINS } from "../constants/storage.constants.js";
import { getStringContext } from "./context.utils.js";

// The site's address exists only after WebStack is deployed, so it is passed in afterwards:
// -c siteOrigin=... or SITE_ORIGIN in .env, which keeps it on later deploys
export const getUploadOrigins = (node: Node): string[] => {
  const siteOrigin = getStringContext(node, CONTEXT_KEYS.siteOrigin, process.env.SITE_ORIGIN ?? "");
  return siteOrigin ? [...LOCAL_UPLOAD_ORIGINS, siteOrigin] : [...LOCAL_UPLOAD_ORIGINS];
};
