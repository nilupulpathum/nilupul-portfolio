/**
 * Option B (Q-04): the CV is linked because the owner has supplied the
 * file, committed at `public/cv/nilupul-pathum.pdf` and deployed as a
 * static asset. Runtime filesystem checks do not exist on Workers, so
 * presence is a repo fact, not a runtime probe. If the PDF is ever
 * removed from the repo, flip this to false in the same commit.
 */
export const cvPath = "/cv/nilupul-pathum.pdf";

export function hasCv() {
  return true;
}
