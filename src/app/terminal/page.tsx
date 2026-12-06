import type { Metadata } from "next";
import { PageHead } from "@/components/page-head";
import { Terminal } from "@/components/terminal";

export const metadata: Metadata = {
  title: "Terminal",
  description: "A safe command interface to Nilupul's site. No shell, just answers.",
  alternates: { canonical: "/terminal" },
};

export default function TerminalPage() {
  return (
    <>
      <PageHead
        title="Terminal"
        note="A safe command interface. Real answers from this site, never a shell."
      />
      <div className="shell">
        <Terminal />
      </div>
    </>
  );
}
