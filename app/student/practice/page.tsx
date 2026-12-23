import { Suspense } from "react";
import Practice from "./Practice";

export default function PracticePage() {
  return <Suspense fallback={<p>Loading practice…</p>}><Practice /></Suspense>;
}
