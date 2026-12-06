import type { Metadata } from "next";
import { PageHead } from "@/components/page-head";
import { ProjectIndex } from "@/components/project-index";

export const metadata: Metadata = {
  title: "Work",
  description:
    "YouthNexus, Handwritten Digit Recognizer and ArchGuard. Case studies pending.",
  alternates: { canonical: "/work" },
};

export default function WorkPage() {
  return (
    <>
      <PageHead title="Work" note="Three projects. Case studies pending." />
      <div className="shell">
        <ProjectIndex />
      </div>
    </>
  );
}
