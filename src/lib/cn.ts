/**
 * Join class names, dropping anything falsy.
 *
 * Deliberately not `clsx` + `tailwind-merge`: this project writes almost no
 * conditional Tailwind, and conflict resolution is not worth two dependencies
 * plus their bundle weight on a static site.
 */
export function cn(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(' ');
}
