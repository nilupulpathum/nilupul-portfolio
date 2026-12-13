import type { Metadata } from "next";
import { PageHead } from "@/components/page-head";
import { ProjectIndex } from "@/components/project-index";

export const metadata: Metadata = {
  title: "Work",
  description:
    "YouthNexus, Handwritten Digit Recognizer, ArchGuard, ComfyUI-DLSS5-Neural and this portfolio — five case studies.",
  alternates: { canonical: "/work" },
};

export default function WorkPage() {
  return (
    <>
      <PageHead title="Work" note="Five projects. Open a case study." />
      <div className="shell">
        <ProjectIndex />
      </div>
    </>
  );
}
