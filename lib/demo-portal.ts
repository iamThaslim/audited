"use client";

import { useMemo, useSyncExternalStore } from "react";
import { ASSIGNED_PAPERS, DEMO_STUDENT } from "@/data/demo-student";

export type Student = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  assigned: boolean;
};
export type Material = {
  id: string;
  title: string;
} & ({ type: "video"; href: string } | { type: "article"; text: string } | { type: "document"; filename: string });
export type AuditWork = {
  answers: Record<string, string>;
  started: boolean;
  submitted?: { at: string; calculations: Record<string, string | number | boolean | null> };
  feedback?: { at: string; text: string };
};
type StudentActivity = {
  materials?: Record<string, { opened?: string; reviewed?: string }>;
  audit?: AuditWork;
  quiz?: { score: number; total: number; at: string; choices: number[] };
};
type PortalState = {
  students: Student[];
  materials: Material[];
  activity: Record<string, StudentActivity>;
};

export const names = (student: Student) => `${student.firstName} ${student.lastName}`;
const key = "audited:aa-demo:v1";
const selectionKey = "audited:aa-demo:student";
const change = "audited:aa-demo:change";
const seed: PortalState = {
  students: [
    { id: DEMO_STUDENT.id, firstName: DEMO_STUDENT.firstName, lastName: DEMO_STUDENT.lastName, email: DEMO_STUDENT.email, assigned: true },
    { id: "demo-student-two", firstName: "Rohan", lastName: "Nair", email: "rohan@example.com", assigned: false },
  ],
  materials: [...ASSIGNED_PAPERS[0].resources],
  activity: {},
};
const seedSnapshot = JSON.stringify(seed);
let fallbackSnapshot: string | undefined;
let fallbackStudent: string | null = null;

function subscribe(listener: () => void) {
  window.addEventListener(change, listener);
  window.addEventListener("storage", listener);
  return () => {
    window.removeEventListener(change, listener);
    window.removeEventListener("storage", listener);
  };
}

function snapshot() {
  if (fallbackSnapshot) return fallbackSnapshot;
  try {
    const saved = localStorage.getItem(key);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed?.students) && Array.isArray(parsed.materials) && parsed.activity) return saved;
    }
    // Carry over review flags from the first student portal preview.
    const materials: NonNullable<StudentActivity["materials"]> = {};
    for (const item of seed.materials) {
      if (localStorage.getItem(`audited:demo:${DEMO_STUDENT.id}:aa:${item.id}:reviewed`) === "1") {
        materials[item.id] = { reviewed: "Previously reviewed" };
      }
    }
    return Object.keys(materials).length ? JSON.stringify({ ...seed, activity: { [DEMO_STUDENT.id]: { materials } } }) : seedSnapshot;
  } catch {
    return seedSnapshot;
  }
}

export function usePortal(): PortalState {
  const serialized = useSyncExternalStore(subscribe, snapshot, () => seedSnapshot);
  return useMemo(() => JSON.parse(serialized), [serialized]);
}

export function updatePortal(update: (state: PortalState) => void) {
  const state: PortalState = JSON.parse(snapshot());
  update(state);
  const serialized = JSON.stringify(state);
  try {
    localStorage.setItem(key, serialized);
    fallbackSnapshot = undefined;
  } catch {
    fallbackSnapshot = serialized;
  }
  window.dispatchEvent(new Event(change));
}

export function updateStudent(id: string, update: (activity: StudentActivity) => void) {
  updatePortal(state => {
    if (state.students.some(student => student.id === id && student.assigned)) {
      update(state.activity[id] ??= {});
    }
  });
}

export function useDemoStudent() {
  const state = usePortal();
  const selected = useSyncExternalStore(subscribe, () => {
    try {
      return sessionStorage.getItem(selectionKey);
    } catch {
      return fallbackStudent;
    }
  }, () => null);
  return state.students.find(student => student.id === selected) ?? state.students[0];
}

export function selectStudent(id: string) {
  try {
    sessionStorage.setItem(selectionKey, id);
  } catch {
    fallbackStudent = id;
  }
  window.dispatchEvent(new Event(change));
}

export function materialStatus(activity: StudentActivity | undefined, id: string) {
  const resource = activity?.materials?.[id];
  return resource?.reviewed ? "Reviewed" : resource?.opened ? "Opened" : "Not opened";
}

export function auditStatus(audit?: AuditWork) {
  return audit?.feedback ? "Reviewed" : audit?.submitted ? "Submitted" : audit?.started ? "In progress" : "Not started";
}

function documentRequest<T>(mode: IDBTransactionMode, operation: (store: IDBObjectStore) => IDBRequest<T>) {
  return new Promise<T>((resolve, reject) => {
    if (!window.indexedDB) {
      reject(new Error("Document storage is unavailable in this browser."));
      return;
    }
    const open = indexedDB.open("audited-aa-demo-documents", 1);
    open.onupgradeneeded = () => open.result.createObjectStore("documents");
    open.onerror = () => reject(open.error);
    open.onblocked = () => reject(new Error("Close other Audited tabs and try again."));
    open.onsuccess = () => {
      const db = open.result;
      try {
        const tx = db.transaction("documents", mode);
        const request = operation(tx.objectStore("documents"));
        tx.oncomplete = () => { db.close(); resolve(request.result); };
        tx.onabort = () => { db.close(); reject(tx.error ?? request.error); };
      } catch (error) {
        db.close();
        reject(error);
      }
    };
  });
}

export function saveDocument(id: string, file: File) {
  return documentRequest("readwrite", store => store.put(file, id));
}

export async function resetDemoPortal() {
  if (window.indexedDB) await documentRequest("readwrite", store => store.clear());
  updatePortal(state => {
    state.students = [...seed.students];
    state.materials = [...seed.materials];
    state.activity = {};
  });
  selectStudent(DEMO_STUDENT.id);
}

export async function readDocument(id: string) {
  const file: Blob | undefined = await documentRequest("readonly", store => store.get(id));
  if (!file) throw new Error("This document is not available in this browser.");
  return file;
}

export async function openDocument(id: string, filename: string) {
  const url = URL.createObjectURL(await readDocument(id));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 30_000);
}
