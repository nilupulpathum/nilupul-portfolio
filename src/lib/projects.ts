/**
 * The six portfolio projects, in display order. Each links to its
 * case study under /work/<slug>; copy lives in case-studies.ts.
 */
export type Project = {
  name: string;
  slug: string;
};

export const projects: readonly Project[] = [
  { name: "YouthNexus", slug: "youthnexus" },
  { name: "Handwritten Digit Recognizer", slug: "handwritten-digit-recognizer" },
  { name: "ArchGuard", slug: "archguard" },
  { name: "ComfyUI-DLSS5-Neural", slug: "comfyui-dlss5-neural" },
  { name: "Carromancy", slug: "carromancy" },
  { name: "This Portfolio", slug: "this-portfolio" },
];
