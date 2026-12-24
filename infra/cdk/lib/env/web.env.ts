import { SITE_DEPLOYMENT_MODE, type SiteDeploymentMode } from "../constants/web.constants.js";


export const getSiteDeploymentMode = (): SiteDeploymentMode =>
  process.env.SITE_DEPLOYMENT === SITE_DEPLOYMENT_MODE.script ? SITE_DEPLOYMENT_MODE.script : SITE_DEPLOYMENT_MODE.cdk;


export const getApiOriginDomainOverride = (): string | undefined => process.env.API_ORIGIN_DOMAIN || undefined;
