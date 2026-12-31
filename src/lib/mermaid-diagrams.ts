import { detectType, render, type DiagramType, type RenderOptions } from "pele";

// Sarasa Mono TC is strictly two-column: Latin is half an em, CJK and
// full-width punctuation a full em. Measuring by that rule sizes boxes
// correctly at build time, with no browser.
const WIDE =
  /[\u1100-\u115f\u2e80-\ua4cf\uac00-\ud7a3\uf900-\ufaff\ufe30-\ufe4f\uff00-\uff60\uffe0-\uffe6]|[\u{20000}-\u{3fffd}]/u;

const measurer: NonNullable<RenderOptions["measurer"]> = {
  width: (text, size) =>
    [...text].reduce((sum, ch) => sum + (WIDE.test(ch) ? size : size / 2), 0),
};

const DIAGRAM_LABELS: Partial<Record<DiagramType, string>> = {
  sequence: "時序圖",
  flowchart: "流程圖",
  gantt: "甘特圖",
};

/** Renders ```mermaid fences to inline SVG with pele. A syntax error fails the build. */
export const mermaidDiagrams = {
  name: "mermaid-diagrams",
  code(
    node: { lang?: string | null; value: string },
    ctx: { replaceNode: (node: never, content: never) => void }
  ) {
    if (node.lang !== "mermaid") return;

    const detected = detectType(node.value);
    const isFlowchart = detected === "flowchart";

    const { svg, type } = render(node.value, {
      measurer,
      // Keep the natural size; narrow screens scroll the wrapper instead of
      // shrinking the text until it is unreadable.
      responsive: false,
      fontSize: isFlowchart ? 12.5 : 14,
      padding: isFlowchart ? 6 : 8,
      config: isFlowchart
        ? { flowchart: { rankSpacing: 15, nodeSpacing: 14 } }
        : undefined,
      // pele prefixes element ids with this, so it must differ per diagram.
      idPrefix: `d${hash(node.value)}`,
    });

    // When a diagram provides `accTitle`, pele emits `<title>` + `aria-labelledby`
    // on the inner `<svg>`, so keep the outer group label to the diagram type to
    // avoid announcing the exact same title twice.
    const label = DIAGRAM_LABELS[type] ?? "圖表";

    ctx.replaceNode(
      node as never,
      {
        raw: `<div class="nb-diagram" role="group" aria-label="${label}" tabindex="0">${svg}</div>`,
        mdxExpressions: false,
      } as never
    );
  },
};

function hash(text: string): string {
  let h = 5381;
  for (const ch of text) h = (h * 33 + ch.codePointAt(0)!) >>> 0;
  return h.toString(36);
}
