import { selectLineBreaks, type PhraseModel } from "@semantic-wrap/core";

const SOURCE = "data-semantic-source";

function contentWidth(element: HTMLElement) {
  const computed = getComputedStyle(element);
  const padding = (Number.parseFloat(computed.paddingLeft) || 0) + (Number.parseFloat(computed.paddingRight) || 0);
  return Math.max(0, element.clientWidth - padding);
}

function copyComputedStyle(computed: CSSStyleDeclaration, target: HTMLElement) {
  for (let index = 0; index < computed.length; index += 1) {
    const property = computed.item(index);
    target.style.setProperty(property, computed.getPropertyValue(property), computed.getPropertyPriority(property));
  }
}

function createMeasurer(element: HTMLElement) {
  const computed = getComputedStyle(element);
  const probe = document.createElement("span");
  probe.setAttribute("aria-hidden", "true");
  Object.assign(probe.style, {
    all: "initial",
    contain: "layout style paint",
    fontFamily: computed.fontFamily,
    fontFeatureSettings: computed.fontFeatureSettings,
    fontKerning: computed.fontKerning,
    fontSize: computed.fontSize,
    fontStretch: computed.fontStretch,
    fontStyle: computed.fontStyle,
    fontVariant: computed.fontVariant,
    fontWeight: computed.fontWeight,
    letterSpacing: computed.letterSpacing,
    position: "fixed",
    left: "-100000px",
    top: "0",
    visibility: "hidden",
    whiteSpace: "pre",
    wordSpacing: computed.wordSpacing,
  });
  document.body.append(probe);
  const cache = new Map<string, number>();
  return {
    measureText(text: string) {
      const cached = cache.get(text);
      if (cached !== undefined) return cached;
      probe.textContent = text;
      const width = probe.getBoundingClientRect().width;
      cache.set(text, width);
      return width;
    },
    dispose() {
      probe.remove();
    },
  };
}

function nativeBreaks(element: HTMLElement, text: string, width: number) {
  const probe = document.createElement(element.tagName);
  copyComputedStyle(getComputedStyle(element), probe);
  Object.assign(probe.style, {
    boxSizing: "content-box",
    height: "auto",
    left: "-100000px",
    margin: "0",
    maxHeight: "none",
    maxWidth: "none",
    minHeight: "0",
    minWidth: "0",
    pointerEvents: "none",
    position: "fixed",
    top: "0",
    transform: "none",
    visibility: "hidden",
    width: `${width}px`,
  });
  probe.setAttribute("aria-hidden", "true");
  probe.textContent = text;
  document.body.append(probe);
  const node = probe.firstChild;
  const breaks: number[] = [];
  if (node instanceof Text && text.length > 1) {
    const range = document.createRange();
    let previousTop: number | null = null;
    for (let index = 0; index < text.length; index += 1) {
      range.setStart(node, index);
      range.setEnd(node, index + 1);
      const top = Math.round(range.getBoundingClientRect().top * 100) / 100;
      if (previousTop !== null && top !== previousTop) {
        let start = index;
        while (start > 0 && /\s/u.test(text[start - 1] ?? "")) start -= 1;
        if (start > 0 && start < text.length && !breaks.includes(start)) breaks.push(start);
      }
      previousTop = top;
    }
  }
  probe.remove();
  return breaks;
}

function renderLines(element: HTMLElement, lines: string[]) {
  element.replaceChildren();
  lines.forEach((line, index) => {
    if (index > 0) element.append(document.createElement("br"));
    element.append(line);
    if (index < lines.length - 1) element.append(" ");
  });
}

async function modelFor(lang: string): Promise<PhraseModel> {
  if (lang.startsWith("en")) {
    const { enTitleModel } = await import("@semantic-wrap/en");
    return enTitleModel;
  }
  const { koTitleModel } = await import("@semantic-wrap/ko");
  return koTitleModel;
}

function wrapElement(element: HTMLElement, model: PhraseModel) {
  const text = element.getAttribute(SOURCE) ?? (element.textContent ?? "").replace(/[ \t\r\n\f]+/g, " ").trim();
  element.setAttribute(SOURCE, text);
  const width = contentWidth(element);
  if (width <= 0 || text.length === 0) return;
  const measurer = createMeasurer(element);
  try {
    const result = selectLineBreaks(
      { text, model, maxWidth: width, measureText: measurer.measureText },
      { nativeLayout: { breaks: nativeBreaks(element, text, width) } },
    );
    if (result.applied) renderLines(element, result.lines);
    else element.textContent = text;
    element.dataset.semanticApplied = String(result.applied);
    element.dataset.semanticReason = result.reason;
    element.dataset.semanticLines = result.lines.join("\n");
  } finally {
    measurer.dispose();
  }
}

export async function runSemanticWrap() {
  const elements = [...new Set([
    ...document.querySelectorAll<HTMLElement>("[data-semantic-wrap]"),
    ...document.querySelectorAll<HTMLElement>(".prose h2"),
  ])];
  if (elements.length === 0) return;
  await document.fonts.ready;
  const model = await modelFor(document.documentElement.lang);
  const widths = new Map<HTMLElement, number>();
  const apply = () => {
    for (const element of elements) {
      wrapElement(element, model);
      widths.set(element, contentWidth(element));
    }
  };
  apply();
  let frame = 0;
  const observer = new ResizeObserver(() => {
    const changed = elements.some((element) => Math.abs((widths.get(element) ?? 0) - contentWidth(element)) >= 1);
    if (!changed) return;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(apply);
  });
  for (const element of elements) observer.observe(element);
}
