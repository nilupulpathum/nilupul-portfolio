import { existsSync } from "node:fs";
import { join } from "node:path";

/**
 * Option B (Q-04): the CV is linked only when the owner has supplied the file.
 * Nothing is published until `public/cv/nilupul-pathum.pdf` exists.
 */
export const cvPath = "/cv/nilupul-pathum.pdf";

export function hasCv() {
  return existsSync(join(process.cwd(), "public", cvPath));
}
