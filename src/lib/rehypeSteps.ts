/**
 * Groups each "## Step N: Title" heading with the content under it into a
 * <div class="guide-step">, so guides written as steps render as a
 * numbered list joined by a line. Pages without step headings are untouched.
 */
type HastNode = {
  type: string;
  tagName?: string;
  value?: string;
  properties?: Record<string, unknown>;
  children?: HastNode[];
};

const STEP = /^Step\s+(\d+)\s*[:.]\s*/i;

function text(node: HastNode): string {
  if (node.type === 'text') return node.value ?? '';
  return (node.children ?? []).map(text).join('');
}

export default function rehypeSteps() {
  return (tree: HastNode) => {
    const out: HastNode[] = [];
    let current: HastNode | null = null;
    let steps: HastNode | null = null;

    for (const node of tree.children ?? []) {
      const isH2 = node.type === 'element' && node.tagName === 'h2';
      const step = isH2 ? text(node).match(STEP) : null;

      if (step) {
        if (!steps) {
          steps = {
            type: 'element',
            tagName: 'ol',
            properties: { className: ['guide-steps'] },
            children: [],
          };
          out.push(steps);
        }
        current = {
          type: 'element',
          tagName: 'li',
          properties: { className: ['guide-step'], dataStep: step[1] },
          children: [node],
        };
        steps.children!.push(current);
        continue;
      }
      if (isH2) {
        current = null;
        steps = null;
      }
      if (current) current.children!.push(node);
      else out.push(node);
    }
    tree.children = out;
  };
}
