import { execFileSync } from "node:child_process";
import { DockerImage } from "aws-cdk-lib";
import { Source, type ISource } from "aws-cdk-lib/aws-s3-deployment";
import { WEB_APP_DIR, REPO_ROOT } from "../constants/path.constants.js";
import { WEB_ASSET_EXCLUDE, WEB_BUILD_IMAGE, WEB_WORKSPACE } from "../constants/web.constants.js";

const npm = process.platform === "win32" ? "npm.cmd" : "npm";

// Builds the dashboard during synth, so a deploy always uploads the current code
export const webBuildSource = (): ISource =>
  Source.asset(WEB_APP_DIR, {
    exclude: WEB_ASSET_EXCLUDE,
    bundling: {
      image: DockerImage.fromRegistry(WEB_BUILD_IMAGE),
      local: {
        tryBundle(outputDir: string): boolean {
          execFileSync(npm, ["run", "build", "-w", WEB_WORKSPACE, "--", "--outDir", outputDir, "--emptyOutDir"], {
            cwd: REPO_ROOT,
            stdio: "inherit",
            shell: process.platform === "win32",
          });
          return true;
        },
      },
    },
  });
