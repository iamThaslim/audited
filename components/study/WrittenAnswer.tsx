"use client";

import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { useEffect } from "react";
import { readAnswer } from "@/lib/study/answer";

export function WrittenAnswer({ initial, disabled, label, onChange }: {
  initial: string; disabled: boolean; label: string; onChange: (value: string) => void;
}) {
  const editor = useEditor({
    extensions: [StarterKit.configure({ link: false, heading: false, code: false, codeBlock: false, horizontalRule: false })],
    content: readAnswer(initial) ?? undefined, editable: !disabled, immediatelyRender: false,
    editorProps: { attributes: { class: "study-markdown min-h-48 p-4 outline-none", "aria-label": label, role: "textbox", "aria-multiline": "true" } },
    onUpdate: ({ editor }) => onChange(JSON.stringify(editor.getJSON())),
  });
  useEffect(() => { editor?.setEditable(!disabled, false); }, [editor, disabled]);
  return <div className="rounded-xl border border-border bg-surface focus-within:ring-2 focus-within:ring-primary">
    {!disabled && <div className="flex flex-wrap gap-1 border-b border-border p-2" aria-label="Formatting">
      <button type="button" className="rounded px-2 py-1 text-sm font-bold hover:bg-surface-muted" onClick={() => editor?.chain().focus().toggleBold().run()}>Bold</button>
      <button type="button" className="rounded px-2 py-1 text-sm italic hover:bg-surface-muted" onClick={() => editor?.chain().focus().toggleItalic().run()}>Italic</button>
      <button type="button" className="rounded px-2 py-1 text-sm hover:bg-surface-muted" onClick={() => editor?.chain().focus().toggleBulletList().run()}>Bullets</button>
      <button type="button" className="rounded px-2 py-1 text-sm hover:bg-surface-muted" onClick={() => editor?.chain().focus().toggleOrderedList().run()}>Numbering</button>
    </div>}
    <EditorContent editor={editor} />
  </div>;
}
