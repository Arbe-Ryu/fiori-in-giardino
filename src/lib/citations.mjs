/** Turn [12] markers into links to the numbered source list. */
export function remarkCitations() {
  return (tree) => {
    walk(tree);
  };
}

function walk(node) {
  if (!node || typeof node !== "object" || !Array.isArray(node.children)) return;
  for (let index = 0; index < node.children.length; index += 1) {
    const child = node.children[index];
    if (child?.type === "text" && node.type !== "link" && /\[\d+\]/.test(child.value)) {
      const next = child.value.split(/(\[\d+\])/).flatMap((part) => {
        if (!part) return [];
        const match = part.match(/^\[(\d+)\]$/);
        if (!match) return [{ type: "text", value: part }];
        const number = match[1];
        return [
          {
            type: "link",
            url: `#source-${number}`,
            title: null,
            data: {
              hProperties: {
                class: "cite",
                "aria-label": `출처 ${number}`,
              },
            },
            children: [{ type: "text", value: number }],
          },
        ];
      });
      node.children.splice(index, 1, ...next);
      index += next.length - 1;
      continue;
    }
    walk(child);
  }
}
