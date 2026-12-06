/**
 * The three approved projects. Names only: case-study copy is deferred (D-15),
 * so nothing here describes, measures or dates the work.
 */
export type Project = {
  name: string;
  slug: string;
};

export const projects: readonly Project[] = [
  { name: "YouthNexus", slug: "youthnexus" },
  { name: "Handwritten Digit Recognizer", slug: "handwritten-digit-recognizer" },
  { name: "ArchGuard", slug: "archguard" },
];
