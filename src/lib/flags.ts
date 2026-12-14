/**
 * Tiny feature-flag helper. A flag is on when NEXT_PUBLIC_FLAG_<NAME>=1 is set at build time,
 * or when the URL has ?flags=name1,name2 (handy for reviewing a feature on a preview deploy).
 */
export type FlagName = "trend";

export function isFlagOn(name: FlagName, search: URLSearchParams): boolean {
  const fromUrl = (search.get("flags") ?? "").split(",").includes(name);
  const fromEnv = process.env[`NEXT_PUBLIC_FLAG_${name.toUpperCase()}`] === "1";
  return fromUrl || fromEnv;
}
