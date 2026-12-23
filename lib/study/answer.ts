type AnswerNode = { type: string; text?: string; marks?: { type: string }[]; content?: AnswerNode[] };

const block = new Set(["doc", "paragraph", "bulletList", "orderedList", "listItem", "blockquote"]);
const marks = new Set(["bold", "italic", "underline", "strike"]);

export function readAnswer(value: string): AnswerNode | null {
  try {
    const data: unknown = JSON.parse(value);
    let count = 0;
    function read(value: unknown, depth: number): AnswerNode {
      if (!value || typeof value !== "object" || depth > 16 || ++count > 2000) throw Error("Invalid answer");
      const node = value as Record<string, unknown>;
      if (node.type === "text" && typeof node.text === "string") {
        const allowed = Array.isArray(node.marks) ? node.marks.filter(mark => marks.has(mark?.type)).map(mark => ({ type: mark.type })) : [];
        return { type: "text", text: node.text, ...(allowed.length ? { marks: allowed } : {}) };
      }
      if (node.type === "hardBreak") return { type: node.type };
      if (typeof node.type !== "string" || !block.has(node.type)) throw Error("Invalid answer");
      const content = Array.isArray(node.content) ? node.content.map(child => read(child, depth + 1)) : [];
      return { type: node.type, content };
    }
    const node = read(data, 0);
    return node.type === "doc" ? node : null;
  } catch { return null; }
}

export function answerText(value: string) {
  function flatten(node: AnswerNode): string {
    if (node.type === "text") return node.text ?? "";
    if (node.type === "hardBreak") return "\n";
    return (node.content ?? []).map(flatten).join(node.type === "paragraph" ? "" : "\n");
  }
  const node = readAnswer(value);
  return node ? flatten(node).trim() : "";
}
