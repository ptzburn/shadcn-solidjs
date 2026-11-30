/**
 * Rewrites registry-internal import paths to the paths the shadcn CLI
 * installs to, so source shown on a docs page can be copied as is.
 */
export function toDisplaySource(source: string): string {
  return source.replaceAll("~/registry/", "~/components/").replaceAll("~/lib/hooks/", "~/hooks/");
}
