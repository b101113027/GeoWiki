export interface CountryAtlasItem {
  code: string;
  name: string;
  chineseName: string;
  capital: string;
  region: string;
  href?: string;
}

export interface CountryAtlasConfig {
  mapSelector: string;
  shapeSelector: string;
  capitalLabel: string;
  codeLabel: string;
  emptyTitle: string;
  emptyHint: string;
}

export function initCountryAtlas(root: HTMLElement): void {
  if (root.dataset.atlasBound === "true") return;

  const dataScript = root.querySelector<HTMLScriptElement>("script[data-atlas-items]");
  const configRaw = root.dataset.atlasConfig;
  if (!dataScript?.textContent || !configRaw) return;

  let items: CountryAtlasItem[] = [];
  let config: CountryAtlasConfig;
  try {
    items = JSON.parse(dataScript.textContent) as CountryAtlasItem[];
    config = JSON.parse(configRaw) as CountryAtlasConfig;
  } catch {
    return;
  }

  const mapWrap = root.querySelector<HTMLElement>("[data-atlas-map-wrap]");
  const map = root.querySelector<SVGSVGElement>(config.mapSelector);
  const tooltip = root.querySelector<HTMLElement>("[data-atlas-tooltip]");
  const tooltipZh = root.querySelector<HTMLElement>("[data-atlas-tooltip-zh]");
  const tooltipEn = root.querySelector<HTMLElement>("[data-atlas-tooltip-en]");
  const statusEl = root.querySelector<HTMLElement>("[data-atlas-status]");
  const nameZhEl = root.querySelector<HTMLElement>("[data-atlas-name-zh]");
  const nameEnEl = root.querySelector<HTMLElement>("[data-atlas-name-en]");
  const codeEl = root.querySelector<HTMLElement>("[data-atlas-code]");
  const capitalEl = root.querySelector<HTMLElement>("[data-atlas-capital]");
  const regionEl = root.querySelector<HTMLElement>("[data-atlas-region]");
  const factsEl = root.querySelector<HTMLElement>("[data-atlas-facts]");
  const hintEl = root.querySelector<HTMLElement>("[data-atlas-hint]");
  const articleLinkEl = root.querySelector<HTMLAnchorElement>("[data-atlas-article-link]");
  const clearBtn = root.querySelector<HTMLButtonElement>("[data-atlas-clear]");

  if (
    !mapWrap ||
    !map ||
    !tooltip ||
    !tooltipZh ||
    !tooltipEn ||
    !statusEl ||
    !nameZhEl ||
    !nameEnEl ||
    !codeEl ||
    !capitalEl ||
    !regionEl ||
    !factsEl ||
    !hintEl ||
    !clearBtn
  ) {
    return;
  }

  root.dataset.atlasBound = "true";

  const byCode = new Map(items.map((item) => [item.code, item]));
  const shapes = map.querySelectorAll<SVGElement>(config.shapeSelector);
  let selectedCode: string | null = null;
  let hoveredCode: string | null = null;

  for (const shape of shapes) {
    const code = shape.dataset.code;
    const item = code ? byCode.get(code) : undefined;
    if (item) {
      shape.setAttribute("aria-label", `${item.chineseName}（${item.name}）`);
      shape.setAttribute("aria-pressed", "false");
    }
  }

  const shapeFromEvent = (event: Event): SVGElement | null => {
    const shape = (event.target as Element | null)?.closest(config.shapeSelector);
    return shape instanceof SVGElement ? shape : null;
  };

  const itemForShape = (shape: SVGElement | null): CountryAtlasItem | undefined => {
    const code = shape?.dataset.code;
    return code ? byCode.get(code) : undefined;
  };

  const renderSelection = () => {
    for (const shape of shapes) {
      const code = shape.dataset.code ?? "";
      const isSelected = selectedCode === code;
      shape.classList.toggle("is-selected", isSelected);
      shape.setAttribute("aria-pressed", isSelected ? "true" : "false");
    }
    clearBtn.hidden = selectedCode === null;
  };

  const renderInspector = () => {
    const activeCode = hoveredCode ?? selectedCode;
    const item = activeCode ? byCode.get(activeCode) : undefined;

    if (!item) {
      statusEl.textContent = "探索模式";
      nameZhEl.textContent = config.emptyTitle;
      nameEnEl.textContent = "";
      nameEnEl.hidden = true;
      factsEl.hidden = true;
      hintEl.textContent = config.emptyHint;
      hintEl.hidden = false;
      if (articleLinkEl) articleLinkEl.hidden = true;
      return;
    }

    const isPinned = selectedCode === item.code && hoveredCode === null;
    statusEl.textContent = isPinned ? "已選取行政區" : "目前檢視區域";
    nameZhEl.textContent = item.chineseName;
    nameEnEl.textContent = item.name;
    nameEnEl.hidden = false;
    codeEl.textContent = item.code;
    capitalEl.textContent = item.capital;
    regionEl.textContent = item.region;
    factsEl.hidden = false;
    hintEl.hidden = true;

    if (articleLinkEl) {
      if (item.href) {
        articleLinkEl.href = item.href;
        articleLinkEl.textContent = `查看${item.chineseName}詳細介紹`;
        articleLinkEl.hidden = false;
      } else {
        articleLinkEl.hidden = true;
      }
    }
  };

  const positionTooltip = (item: CountryAtlasItem, clientX?: number, clientY?: number, anchorShape?: SVGElement) => {
    const wrapRect = mapWrap.getBoundingClientRect();
    if (wrapRect.width === 0 || wrapRect.height === 0) return;

    tooltipZh.textContent = item.chineseName;
    tooltipEn.textContent = item.name;
    tooltip.hidden = false;

    const tipWidth = tooltip.offsetWidth || 160;
    const tipHeight = tooltip.offsetHeight || 52;
    const pad = 10;

    let x = 0;
    let y = 0;

    if (typeof clientX === "number" && typeof clientY === "number") {
      x = clientX - wrapRect.left + 14;
      y = clientY - wrapRect.top - tipHeight - 10;

      if (x + tipWidth > wrapRect.width - pad) {
        x = clientX - wrapRect.left - tipWidth - 14;
      }
      if (y < pad) {
        y = clientY - wrapRect.top + 18;
      }
    } else if (anchorShape) {
      const shapeRect = anchorShape.getBoundingClientRect();
      x = shapeRect.left - wrapRect.left + shapeRect.width / 2 - tipWidth / 2;
      y = shapeRect.top - wrapRect.top - tipHeight - 8;
      if (y < pad) {
        y = shapeRect.bottom - wrapRect.top + 8;
      }
    }

    const clampedX = Math.max(pad, Math.min(x, wrapRect.width - tipWidth - pad));
    const clampedY = Math.max(pad, Math.min(y, wrapRect.height - tipHeight - pad));

    tooltip.style.transform = `translate3d(${Math.round(clampedX)}px, ${Math.round(clampedY)}px, 0)`;
  };

  const hideTooltip = () => {
    tooltip.hidden = true;
  };

  map.addEventListener("pointermove", (event) => {
    if (event.pointerType === "touch") return;
    const shape = shapeFromEvent(event);
    const item = itemForShape(shape);
    if (!shape || !item) {
      if (hoveredCode !== null) {
        hoveredCode = null;
        renderInspector();
      }
      hideTooltip();
      return;
    }

    if (hoveredCode !== item.code) {
      hoveredCode = item.code;
      renderInspector();
    }
    positionTooltip(item, event.clientX, event.clientY, shape);
  });

  map.addEventListener("pointerleave", (event) => {
    if (event.pointerType === "touch") return;
    hoveredCode = null;
    hideTooltip();
    renderInspector();
  });

  map.addEventListener("click", (event) => {
    const shape = shapeFromEvent(event);
    if (!shape) return;
    if (event.detail > 0) shape.blur();
    const item = itemForShape(shape);
    if (!item) return;

    if (selectedCode === item.code) {
      selectedCode = null;
      if (hoveredCode === null) {
        hideTooltip();
      }
    } else {
      selectedCode = item.code;
      if (event.clientX === 0 && event.clientY === 0) {
        positionTooltip(item, undefined, undefined, shape);
      } else {
        positionTooltip(item, event.clientX, event.clientY, shape);
      }
    }

    renderSelection();
    renderInspector();
  });

  map.addEventListener("focusin", (event) => {
    const shape = shapeFromEvent(event);
    const item = itemForShape(shape);
    if (!shape || !item) return;
    hoveredCode = item.code;
    renderInspector();
    positionTooltip(item, undefined, undefined, shape);
  });

  map.addEventListener("focusout", (event) => {
    const nextTarget = event.relatedTarget as Element | null;
    if (nextTarget && map.contains(nextTarget)) return;
    hoveredCode = null;
    hideTooltip();
    renderInspector();
  });

  map.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    const shape = shapeFromEvent(event);
    const item = itemForShape(shape);
    if (!shape || !item) return;
    event.preventDefault();
    selectedCode = selectedCode === item.code ? null : item.code;
    renderSelection();
    renderInspector();
    positionTooltip(item, undefined, undefined, shape);
  });

  clearBtn.addEventListener("click", () => {
    selectedCode = null;
    hoveredCode = null;
    hideTooltip();
    renderSelection();
    renderInspector();
  });

  renderSelection();
  renderInspector();
}

export function initAllCountryAtlases(): void {
  const roots = document.querySelectorAll<HTMLElement>("[data-country-atlas]");
  for (const root of roots) {
    initCountryAtlas(root);
  }
}
