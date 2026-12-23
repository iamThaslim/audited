import Link from "next/link";
import { linkClass, panelClass, PortalHeading } from "@/components/demo/PortalUi";

export default function AuditPage() {
  return <section className={panelClass + " grid gap-3"}>
    <Link href="/student" className={linkClass}>← My Papers</Link>
    <PortalHeading title="Practical Audit">Coming soon</PortalHeading>
  </section>;
}
