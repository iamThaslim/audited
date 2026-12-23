"use client";

import { panelClass, PortalHeading } from "@/components/demo/PortalUi";
import { SignOut, useStudyUser } from "@/components/study/client";

export default function ProfilePage() {
  const user = useStudyUser();
  return <section className={panelClass + " grid gap-4"}>
    <PortalHeading title="Your profile" />
    <p>{user.name}</p><p className="text-sm text-muted-foreground">{user.email}</p><div><SignOut /></div>
  </section>;
}
