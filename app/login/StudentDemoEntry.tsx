"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { fieldClass, linkClass } from "@/components/demo/PortalUi";
import { names, selectStudent, useDemoStudent, usePortal } from "@/lib/demo-portal";
import Link from "next/link";

export function StudentDemoEntry() {
  const router = useRouter();
  const { students } = usePortal();
  const student = useDemoStudent();

  return (
    <div className="grid gap-3 border-t border-border pt-4">
      <label htmlFor="demo-student" className="text-sm font-medium">Choose a demo student</label>
      <select id="demo-student" value={student.id} onChange={event => selectStudent(event.target.value)} className={fieldClass}>
        {students.map(item => <option key={item.id} value={item.id}>{names(item)}</option>)}
      </select>
      <Button type="button" variant="outline" className="w-full" onClick={() => router.push("/student")}>
        Enter student demo
      </Button>
      <Link href="/admin/login" className={`mx-auto ${linkClass}`}>Tutor demo</Link>
    </div>
  );
}
