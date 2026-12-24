const SEMVER = /^\d+\.\d+\.\d+(?:[-+][0-9A-Za-z.-]+)?$/;

/**
 * The version the UI shows: the release version passed at build time
 * (`APP_VERSION`, with or without the tag's leading "v"), else the one in
 * package.json. Anything that is not a version ("dev", empty) is ignored.
 */
export function resolveAppVersion(
  fromEnv: string | undefined,
  fromPackage: string,
): string {
  const candidate = (fromEnv ?? "").trim().replace(/^v/, "");
  return SEMVER.test(candidate) ? candidate : fromPackage;
}
