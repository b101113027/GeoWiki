const MIN_ZOOM = 1;
const MAX_ZOOM = 5;
const ZOOM_STEP = 1.35;

interface ViewBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

function parseViewBox(raw: string | null): ViewBox | null {
  if (!raw) return null;
  const parts = raw
    .trim()
    .split(/[\s,]+/)
    .map(Number);
  if (parts.length !== 4 || parts.some((n) => !Number.isFinite(n))) {
    return null;
  }
  const [x, y, w, h] = parts;
  if (w <= 0 || h <= 0) return null;
  return { x, y, w, h };
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function initZoomableMap(root: HTMLElement): void {
  if (root.dataset.mapZoomBound === "true") return;

  const svg = root.querySelector<SVGSVGElement>("svg");
  const zoomInBtn = root.querySelector<HTMLButtonElement>("[data-map-zoom-in]");
  const zoomOutBtn = root.querySelector<HTMLButtonElement>("[data-map-zoom-out]");
  const resetBtn = root.querySelector<HTMLButtonElement>("[data-map-zoom-reset]");
  const zoomLevelEl = root.querySelector<HTMLElement>("[data-map-zoom-level]");

  if (!svg || !zoomInBtn || !zoomOutBtn || !resetBtn || !zoomLevelEl) return;

  const base = parseViewBox(svg.getAttribute("viewBox"));
  if (!base) return;

  root.dataset.mapZoomBound = "true";

  let zoom = 1;
  let viewX = base.x;
  let viewY = base.y;

  const currentViewSize = (z: number) => ({
    w: base.w / z,
    h: base.h / z,
  });

  const clampOrigin = (x: number, y: number, z: number): { x: number; y: number } => {
    const { w, h } = currentViewSize(z);
    return {
      x: clamp(x, base.x, base.x + base.w - w),
      y: clamp(y, base.y, base.y + base.h - h),
    };
  };

  const render = () => {
    const { w, h } = currentViewSize(zoom);
    const clamped = clampOrigin(viewX, viewY, zoom);
    viewX = clamped.x;
    viewY = clamped.y;

    svg.setAttribute(
      "viewBox",
      `${viewX.toFixed(2)} ${viewY.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)}`,
    );

    const isZoomed = zoom > 1.001;
    svg.classList.toggle("is-zoomed", isZoomed);

    zoomLevelEl.textContent = `${Math.round(zoom * 100)}%`;
    zoomInBtn.disabled = zoom >= MAX_ZOOM - 0.01;
    zoomOutBtn.disabled = zoom <= MIN_ZOOM + 0.01;
    resetBtn.disabled = !isZoomed;
  };

  const zoomAt = (nextZoomRaw: number, normX = 0.5, normY = 0.5) => {
    const nextZoom = clamp(nextZoomRaw, MIN_ZOOM, MAX_ZOOM);
    const { w: oldW, h: oldH } = currentViewSize(zoom);
    const { w: newW, h: newH } = currentViewSize(nextZoom);

    const nx = clamp(normX, 0, 1);
    const ny = clamp(normY, 0, 1);

    const anchorX = viewX + nx * oldW;
    const anchorY = viewY + ny * oldH;

    zoom = nextZoom;
    if (zoom <= 1.001) {
      zoom = 1;
      viewX = base.x;
      viewY = base.y;
    } else {
      viewX = anchorX - nx * newW;
      viewY = anchorY - ny * newH;
    }
    render();
  };

  const reset = () => {
    zoom = 1;
    viewX = base.x;
    viewY = base.y;
    render();
  };

  const normFromClient = (clientX: number, clientY: number): { nx: number; ny: number } => {
    const rect = svg.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return { nx: 0.5, ny: 0.5 };
    return {
      nx: clamp((clientX - rect.left) / rect.width, 0, 1),
      ny: clamp((clientY - rect.top) / rect.height, 0, 1),
    };
  };

  zoomInBtn.addEventListener("click", () => {
    zoomAt(zoom * ZOOM_STEP, 0.5, 0.5);
  });

  zoomOutBtn.addEventListener("click", () => {
    zoomAt(zoom / ZOOM_STEP, 0.5, 0.5);
  });

  resetBtn.addEventListener("click", () => {
    reset();
  });

  svg.addEventListener(
    "wheel",
    (event) => {
      event.preventDefault();
      const factor = Math.exp(-event.deltaY * 0.0016);
      const { nx, ny } = normFromClient(event.clientX, event.clientY);
      zoomAt(zoom * factor, nx, ny);
    },
    { passive: false },
  );

  // Pointer panning (when zoomed) + multi-touch pinch zoom
  const activePointers = new Map<number, { x: number; y: number }>();
  let dragPointerId: number | null = null;
  let dragStartX = 0;
  let dragStartY = 0;
  let dragLastX = 0;
  let dragLastY = 0;
  let dragMoved = false;
  let suppressNextClick = false;
  let lastPinchDist: number | null = null;

  const pinchInfo = (): { dist: number; cx: number; cy: number } | null => {
    if (activePointers.size < 2) return null;
    const pts = Array.from(activePointers.values());
    return {
      dist: Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y),
      cx: (pts[0].x + pts[1].x) / 2,
      cy: (pts[0].y + pts[1].y) / 2,
    };
  };

  // Capture-phase click blocker so dragging/pinching never triggers a map guess or selection.
  svg.addEventListener(
    "click",
    (event) => {
      if (suppressNextClick) {
        event.stopImmediatePropagation();
        event.preventDefault();
        suppressNextClick = false;
      }
    },
    { capture: true },
  );

  svg.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    activePointers.set(event.pointerId, { x: event.clientX, y: event.clientY });

    if (activePointers.size === 2) {
      const info = pinchInfo();
      lastPinchDist = info?.dist ?? null;
      dragPointerId = null;
      dragMoved = true;
      suppressNextClick = true;
      svg.classList.remove("is-panning");
      return;
    }

    if (activePointers.size > 2) return;

    dragPointerId = event.pointerId;
    dragStartX = event.clientX;
    dragStartY = event.clientY;
    dragLastX = event.clientX;
    dragLastY = event.clientY;
    dragMoved = false;
  });

  svg.addEventListener("pointermove", (event) => {
    if (activePointers.has(event.pointerId)) {
      activePointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    }

    if (activePointers.size === 2) {
      const info = pinchInfo();
      if (info && lastPinchDist !== null && lastPinchDist > 0) {
        const factor = info.dist / lastPinchDist;
        if (Math.abs(factor - 1) > 0.002) {
          const { nx, ny } = normFromClient(info.cx, info.cy);
          zoomAt(zoom * factor, nx, ny);
          lastPinchDist = info.dist;
        }
      } else {
        lastPinchDist = info?.dist ?? null;
      }
      return;
    }

    if (dragPointerId !== event.pointerId) return;
    if (zoom <= 1.001) return;

    const totalDist = Math.hypot(event.clientX - dragStartX, event.clientY - dragStartY);
    if (!dragMoved && totalDist > 4) {
      dragMoved = true;
      suppressNextClick = true;
      svg.classList.add("is-panning");
      try {
        svg.setPointerCapture(event.pointerId);
      } catch {
        // Ignore synthetic pointer capture issues.
      }
    }

    if (dragMoved) {
      const rect = svg.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const { w, h } = currentViewSize(zoom);
      const dx = ((event.clientX - dragLastX) * w) / rect.width;
      const dy = ((event.clientY - dragLastY) * h) / rect.height;
      viewX -= dx;
      viewY -= dy;
      dragLastX = event.clientX;
      dragLastY = event.clientY;
      render();
    }
  });

  const endPointer = (event: PointerEvent) => {
    activePointers.delete(event.pointerId);
    if (activePointers.size < 2) {
      lastPinchDist = null;
    }

    if (dragPointerId === event.pointerId) {
      if (dragMoved) {
        window.setTimeout(() => {
          suppressNextClick = false;
        }, 60);
      }
      try {
        if (svg.hasPointerCapture(event.pointerId)) {
          svg.releasePointerCapture(event.pointerId);
        }
      } catch {
        // Ignore release errors.
      }
      dragPointerId = null;
      svg.classList.remove("is-panning");
    } else if (activePointers.size === 0) {
      window.setTimeout(() => {
        suppressNextClick = false;
      }, 60);
    }
  };

  svg.addEventListener("pointerup", endPointer);
  svg.addEventListener("pointercancel", endPointer);

  render();
}

export function initAllZoomableMaps(): void {
  const roots = document.querySelectorAll<HTMLElement>("[data-map-zoom]");
  for (const root of roots) {
    initZoomableMap(root);
  }
}
