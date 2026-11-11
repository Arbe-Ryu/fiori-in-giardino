import { defineMdastPlugin } from "satteri";

/** Turn [12] markers into links to the numbered source list. */
export const citationLinks = defineMdastPlugin({
  name: "fiori-citations",
  text(node, context) {
    if (!/\[\d+\]/.test(node.value)) return;
    const parent = context.parent(node);
    if (parent?.type === "link") return;

    const parts = node.value.split(/(\[\d+\])/).flatMap((part) => {
      if (!part) return [];
      const match = part.match(/^\[(\d+)\]$/);
      if (!match) return [{ type: "text", value: part }];
      const number = match[1];
      return [
        {
          type: "link",
          url: `#source-${number}`,
          title: null,
          children: [{ type: "text", value: number }],
          data: {
            hProperties: {
              class: "cite",
              "aria-label": `출처 ${number}`,
            },
          },
        },
      ];
    });

    context.replaceNode(node, parts);
  },
});
