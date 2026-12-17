import { geoDistance, geoGraticule10, geoOrthographic, geoPath } from "d3-geo";
import type { Feature, FeatureCollection, Geometry } from "geojson";
import { feature } from "topojson-client";
import type { Topology, GeometryCollection } from "topojson-specification";
import worldAtlas from "world-atlas/countries-110m.json" with { type: "json" };

export interface GlobeCountryInfo {
  id: string;
  slug: string;
  name: string;
  chineseName: string;
  capital: string;
  region: string;
  description: string;
  coordinates: [number, number]; // [lon, lat]
  encyclopediaPath: string;
  quizPath: string;
  quizLabel: string;
  extraPath?: string;
  extraLabel?: string;
}

interface CountryProps {
  name?: string;
}

const SVG_NS = "http://www.w3.org/2000/svg";
const GLOBE_CENTER = 300;
const GLOBE_RADIUS = 236;
const DEFAULT_ROTATION: [number, number, number] = [-126, -14, 0];
const MIN_ZOOM = 0.75;
const MAX_ZOOM = 3.5;
const DEFAULT_ZOOM = 1;
const ZOOM_STEP = 1.28;

function clampPitch(phi: number): number {
  return Math.max(-72, Math.min(72, phi));
}

function clampZoom(z: number): number {
  return Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, z));
}

function shortestDeltaAngle(from: number, to: number): number {
  return ((to - from + 540) % 360) - 180;
}

function easeOutCubic(t: number): number {
  return 1 - (1 - t) ** 3;
}

export function initWorldGlobe(root: HTMLElement): void {
  if (root.dataset.globeBound === "true") return;

  const dataScript = root.querySelector<HTMLScriptElement>("script[data-globe-countries]");
  const svg = root.querySelector<SVGSVGElement>("[data-globe-svg]");
  const stage = root.querySelector<HTMLElement>("[data-globe-stage]");
  const graticulePath = root.querySelector<SVGPathElement>("[data-globe-graticule]");
  const referencePath = root.querySelector<SVGPathElement>("[data-globe-reference]");
  const countriesGroup = root.querySelector<SVGGElement>("[data-globe-countries-layer]");
  const markersGroup = root.querySelector<SVGGElement>("[data-globe-markers-layer]");
  const compassGroup = root.querySelector<SVGGElement>("[data-globe-compass]");
  const clipCircle = root.querySelector<SVGCircleElement>("[data-globe-clip-circle]");
  const oceanCircle = root.querySelector<SVGCircleElement>("[data-globe-ocean]");
  const vignetteCircle = root.querySelector<SVGCircleElement>("[data-globe-vignette]");
  const outlineCircle = root.querySelector<SVGCircleElement>("[data-globe-outline]");
  const tooltip = root.querySelector<HTMLElement>("[data-globe-tooltip]");
  const tooltipTitle = root.querySelector<HTMLElement>("[data-globe-tooltip-title]");
  const tooltipSub = root.querySelector<HTMLElement>("[data-globe-tooltip-sub]");
  const statusEl = root.querySelector<HTMLElement>("[data-globe-status]");
  const nameEl = root.querySelector<HTMLElement>("[data-globe-name]");
  const metaEl = root.querySelector<HTMLElement>("[data-globe-meta]");
  const descEl = root.querySelector<HTMLElement>("[data-globe-desc]");
  const linksEl = root.querySelector<HTMLElement>("[data-globe-links]");
  const encycLink = root.querySelector<HTMLAnchorElement>("[data-globe-encyc-link]");
  const quizLink = root.querySelector<HTMLAnchorElement>("[data-globe-quiz-link]");
  const extraLink = root.querySelector<HTMLAnchorElement>("[data-globe-extra-link]");
  const resetBtn = root.querySelector<HTMLButtonElement>("[data-globe-reset]");
  const spinBtn = root.querySelector<HTMLButtonElement>("[data-globe-spin-toggle]");
  const zoomInBtn = root.querySelector<HTMLButtonElement>("[data-globe-zoom-in]");
  const zoomOutBtn = root.querySelector<HTMLButtonElement>("[data-globe-zoom-out]");
  const zoomLevelEl = root.querySelector<HTMLElement>("[data-globe-zoom-level]");
  const quickButtons = root.querySelectorAll<HTMLButtonElement>("[data-globe-country-btn]");

  if (
    !dataScript?.textContent ||
    !svg ||
    !stage ||
    !graticulePath ||
    !referencePath ||
    !countriesGroup ||
    !markersGroup ||
    !tooltip ||
    !tooltipTitle ||
    !tooltipSub ||
    !statusEl ||
    !nameEl ||
    !metaEl ||
    !descEl ||
    !linksEl ||
    !encycLink ||
    !quizLink ||
    !resetBtn ||
    !spinBtn
  ) {
    return;
  }

  let countriesData: GlobeCountryInfo[] = [];
  try {
    countriesData = JSON.parse(dataScript.textContent) as GlobeCountryInfo[];
  } catch {
    return;
  }

  root.dataset.globeBound = "true";

  const byId = new Map(countriesData.map((c) => [c.id, c]));
  const topology = worldAtlas as unknown as Topology<{
    countries: GeometryCollection<CountryProps>;
  }>;
  const geo = feature(topology, topology.objects.countries) as FeatureCollection<
    Geometry,
    CountryProps
  >;

  const projection = geoOrthographic()
    .scale(GLOBE_RADIUS)
    .translate([GLOBE_CENTER, GLOBE_CENTER])
    .clipAngle(90)
    .precision(0.5);

  const pathGenerator = geoPath(projection);
  const graticule = geoGraticule10();
  const referenceLines: GeoJSON.MultiLineString = {
    type: "MultiLineString",
    coordinates: [
      Array.from({ length: 73 }, (_, i) => [-180 + i * 5, 0]),
      Array.from({ length: 37 }, (_, i) => [0, -90 + i * 5]),
    ],
  };

  let rotation: [number, number, number] = [...DEFAULT_ROTATION];
  let zoom = DEFAULT_ZOOM;
  let selectedId: string | null = null;
  let hoveredId: string | null = null;
  let isDragging = false;
  let isPointerInside = false;
  let isFocusedInside = false;
  let autoSpin = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let flyRaf = 0;
  let zoomRaf = 0;
  let spinRaf = 0;
  let lastFrameTime = performance.now();

  interface RenderedFeature {
    feature: Feature<Geometry, CountryProps>;
    pathEl: SVGPathElement;
    id: string;
    dataCountry?: GlobeCountryInfo;
  }

  const renderedFeatures: RenderedFeature[] = [];

  // Sort so featured countries render after background landmasses for crisp borders.
  const sortedFeatures = [...geo.features].sort((a, b) => {
    const aHas = byId.has(String(a.id ?? "")) ? 1 : 0;
    const bHas = byId.has(String(b.id ?? "")) ? 1 : 0;
    return aHas - bHas;
  });

  for (const feat of sortedFeatures) {
    const id = String(feat.id ?? "");
    const dataCountry = byId.get(id);
    const pathEl = document.createElementNS(SVG_NS, "path");
    pathEl.classList.add("globe-country");
    pathEl.dataset.countryId = id;

    if (dataCountry) {
      pathEl.classList.add("has-data");
      pathEl.setAttribute("role", "button");
      pathEl.setAttribute("tabindex", "0");
      pathEl.setAttribute("aria-label", `${dataCountry.chineseName}（${dataCountry.name}）— 點擊查看地理資料`);
      pathEl.setAttribute("aria-pressed", "false");
    } else if (feat.properties?.name) {
      pathEl.dataset.countryName = feat.properties.name;
    }

    countriesGroup.appendChild(pathEl);
    renderedFeatures.push({ feature: feat, pathEl, id, dataCountry });
  }

  interface RenderedMarker {
    info: GlobeCountryInfo;
    groupEl: SVGGElement;
    labelEl: SVGTextElement;
  }

  const renderedMarkers: RenderedMarker[] = [];

  for (const info of countriesData) {
    const groupEl = document.createElementNS(SVG_NS, "g");
    groupEl.classList.add("globe-marker");
    groupEl.dataset.countryId = info.id;
    groupEl.setAttribute("role", "button");
    groupEl.setAttribute("tabindex", "0");
    groupEl.setAttribute("aria-label", `聚焦到${info.chineseName}（${info.name}）`);

    const hitCircle = document.createElementNS(SVG_NS, "circle");
    hitCircle.classList.add("globe-marker-hit");
    hitCircle.setAttribute("r", "15");

    const haloCircle = document.createElementNS(SVG_NS, "circle");
    haloCircle.classList.add("globe-marker-halo");
    haloCircle.setAttribute("r", "7.5");

    const dotCircle = document.createElementNS(SVG_NS, "circle");
    dotCircle.classList.add("globe-marker-dot");
    dotCircle.setAttribute("r", "4");

    const labelEl = document.createElementNS(SVG_NS, "text");
    labelEl.classList.add("globe-marker-label");
    labelEl.setAttribute("x", "9");
    labelEl.setAttribute("y", "4");
    labelEl.textContent = info.chineseName;

    groupEl.append(hitCircle, haloCircle, dotCircle, labelEl);
    markersGroup.appendChild(groupEl);
    renderedMarkers.push({ info, groupEl, labelEl });
  }

  const renderProjection = () => {
    const visibleSphereRadius = GLOBE_RADIUS * zoom;
    const radiusStr = visibleSphereRadius.toFixed(2);
    clipCircle?.setAttribute("r", radiusStr);
    oceanCircle?.setAttribute("r", radiusStr);
    vignetteCircle?.setAttribute("r", radiusStr);
    outlineCircle?.setAttribute("r", radiusStr);
    compassGroup?.setAttribute(
      "transform",
      `translate(${GLOBE_CENTER} ${GLOBE_CENTER}) scale(${zoom.toFixed(4)}) translate(${-GLOBE_CENTER} ${-GLOBE_CENTER})`,
    );

    projection.scale(GLOBE_RADIUS * zoom).rotate(rotation);
    graticulePath.setAttribute("d", pathGenerator(graticule) ?? "");
    referencePath.setAttribute("d", pathGenerator(referenceLines) ?? "");

    for (const item of renderedFeatures) {
      const d = pathGenerator(item.feature);
      if (d) {
        item.pathEl.setAttribute("d", d);
        item.pathEl.style.display = "";
      } else {
        item.pathEl.removeAttribute("d");
        item.pathEl.style.display = "none";
      }
    }

    const centerLonLat: [number, number] = [-rotation[0], -rotation[1]];
    const labelFlipX = Math.min(545, GLOBE_CENTER + visibleSphereRadius * 0.62);
    for (const marker of renderedMarkers) {
      const dist = geoDistance(centerLonLat, marker.info.coordinates);
      if (dist >= Math.PI / 2 - 0.06) {
        marker.groupEl.style.display = "none";
        continue;
      }
      const projected = projection(marker.info.coordinates);
      if (!projected) {
        marker.groupEl.style.display = "none";
        continue;
      }
      const distFromCenter = Math.hypot(
        projected[0] - GLOBE_CENTER,
        projected[1] - GLOBE_CENTER,
      );
      if (distFromCenter >= visibleSphereRadius - 4) {
        marker.groupEl.style.display = "none";
        continue;
      }
      marker.groupEl.style.display = "";
      marker.groupEl.setAttribute(
        "transform",
        `translate(${projected[0].toFixed(1)}, ${projected[1].toFixed(1)})`,
      );
      if (projected[0] > labelFlipX) {
        marker.labelEl.setAttribute("x", "-9");
        marker.labelEl.setAttribute("text-anchor", "end");
      } else {
        marker.labelEl.setAttribute("x", "9");
        marker.labelEl.setAttribute("text-anchor", "start");
      }
    }
  };

  const renderStates = () => {
    const activeId = hoveredId ?? selectedId;

    for (const item of renderedFeatures) {
      if (!item.dataCountry) continue;
      const isSelected = selectedId === item.id;
      const isActive = activeId === item.id;
      item.pathEl.classList.toggle("is-selected", isSelected);
      item.pathEl.classList.toggle("is-active", isActive);
      item.pathEl.setAttribute("aria-pressed", isSelected ? "true" : "false");
    }

    for (const marker of renderedMarkers) {
      const isSelected = selectedId === marker.info.id;
      const isActive = activeId === marker.info.id;
      marker.groupEl.classList.toggle("is-selected", isSelected);
      marker.groupEl.classList.toggle("is-active", isActive);
    }

    for (const btn of quickButtons) {
      const btnId = btn.dataset.globeCountryBtn ?? "";
      const isSelected = selectedId === btnId;
      btn.classList.toggle("is-active", isSelected);
      btn.setAttribute("aria-pressed", isSelected ? "true" : "false");
    }

    spinBtn.textContent = autoSpin ? "暫停自轉" : "自動旋轉";
    spinBtn.setAttribute("aria-pressed", autoSpin ? "true" : "false");

    if (zoomLevelEl) {
      zoomLevelEl.textContent = `${Math.round(zoom * 100)}%`;
    }
    if (zoomInBtn) {
      zoomInBtn.disabled = zoom >= MAX_ZOOM - 0.001;
    }
    if (zoomOutBtn) {
      zoomOutBtn.disabled = zoom <= MIN_ZOOM + 0.001;
    }

    const activeInfo = activeId ? byId.get(activeId) : undefined;
    if (!activeInfo) {
      statusEl.textContent = `全球互動檢視 · 已收錄 ${countriesData.length} 國`;
      nameEl.textContent = "點選深藍色國家探索地理";
      metaEl.textContent = "支援拖曳 360° 旋轉、滾輪／按鈕縮放與一鍵聚焦國家";
      descEl.textContent =
        "深藍色標示目前已有完整百科與互動測驗的國家（臺灣、日本、韓國、英國、美國、加拿大、巴西、南非、澳大利亞）；淡藍色為其他國家與地區。";
      linksEl.hidden = true;
      return;
    }

    const isPinned = selectedId === activeInfo.id && hoveredId === null;
    statusEl.textContent = isPinned ? "已選取國家" : "目前檢視國家";
    nameEl.textContent = `${activeInfo.chineseName}（${activeInfo.name}）`;
    metaEl.textContent = `行政中心：${activeInfo.capital} · 地理區域：${activeInfo.region}`;
    descEl.textContent = activeInfo.description;
    encycLink.href = activeInfo.encyclopediaPath;
    quizLink.href = activeInfo.quizPath;
    quizLink.textContent = `${activeInfo.quizLabel} →`;

    if (extraLink) {
      if (activeInfo.extraPath && activeInfo.extraLabel) {
        extraLink.href = activeInfo.extraPath;
        extraLink.textContent = activeInfo.extraLabel;
        extraLink.hidden = false;
      } else {
        extraLink.hidden = true;
      }
    }
    linksEl.hidden = false;
  };

  const showTooltip = (
    title: string,
    subtitle: string,
    clientX: number,
    clientY: number,
  ) => {
    const rect = stage.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    tooltipTitle.textContent = title;
    tooltipSub.textContent = subtitle;
    tooltip.hidden = false;

    const tipW = tooltip.offsetWidth || 150;
    const tipH = tooltip.offsetHeight || 48;
    const pad = 10;

    let x = clientX - rect.left + 14;
    let y = clientY - rect.top - tipH - 10;

    if (x + tipW > rect.width - pad) {
      x = clientX - rect.left - tipW - 14;
    }
    if (y < pad) {
      y = clientY - rect.top + 18;
    }

    const clampedX = Math.max(pad, Math.min(x, rect.width - tipW - pad));
    const clampedY = Math.max(pad, Math.min(y, rect.height - tipH - pad));
    tooltip.style.transform = `translate3d(${Math.round(clampedX)}px, ${Math.round(clampedY)}px, 0)`;
  };

  const hideTooltip = () => {
    tooltip.hidden = true;
  };

  const stopFlyTo = () => {
    if (flyRaf) {
      window.cancelAnimationFrame(flyRaf);
      flyRaf = 0;
    }
  };

  const stopZoomAnim = () => {
    if (zoomRaf) {
      window.cancelAnimationFrame(zoomRaf);
      zoomRaf = 0;
    }
  };

  const setZoom = (nextZoom: number) => {
    zoom = clampZoom(nextZoom);
    renderProjection();
    renderStates();
  };

  const animateZoom = (targetZoom: number) => {
    stopZoomAnim();
    const clampedTarget = clampZoom(targetZoom);
    if (Math.abs(clampedTarget - zoom) < 0.002) {
      setZoom(clampedTarget);
      return;
    }

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setZoom(clampedTarget);
      return;
    }

    const startZoom = zoom;
    const deltaZoom = clampedTarget - startZoom;
    const duration = 220;
    const startTime = performance.now();

    const step = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      const eased = easeOutCubic(progress);
      setZoom(startZoom + deltaZoom * eased);
      if (progress < 1) {
        zoomRaf = window.requestAnimationFrame(step);
      } else {
        zoomRaf = 0;
      }
    };

    zoomRaf = window.requestAnimationFrame(step);
  };

  const flyToCoordinates = (lon: number, lat: number) => {
    stopFlyTo();
    const targetLon = -lon;
    const targetLat = clampPitch(-lat);

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      rotation = [targetLon, targetLat, 0];
      renderProjection();
      return;
    }

    const startLon = rotation[0];
    const startLat = rotation[1];
    const deltaLon = shortestDeltaAngle(startLon, targetLon);
    const deltaLat = targetLat - startLat;
    const duration = 560;
    const startTime = performance.now();

    const step = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      const eased = easeOutCubic(progress);
      rotation = [startLon + deltaLon * eased, startLat + deltaLat * eased, 0];
      renderProjection();
      if (progress < 1) {
        flyRaf = window.requestAnimationFrame(step);
      } else {
        flyRaf = 0;
      }
    };

    flyRaf = window.requestAnimationFrame(step);
  };

  const selectCountry = (info: GlobeCountryInfo, shouldFly = true) => {
    selectedId = info.id;
    autoSpin = false;
    if (shouldFly) {
      flyToCoordinates(info.coordinates[0], info.coordinates[1]);
    }
    renderStates();
  };

  // Drag rotation & multi-touch pinch zoom
  const activePointers = new Map<number, { x: number; y: number }>();
  let pointerId: number | null = null;
  let dragStartX = 0;
  let dragStartY = 0;
  let dragLastX = 0;
  let dragLastY = 0;
  let dragMoved = false;
  let suppressNextClick = false;
  let lastPinchDistance: number | null = null;

  const getPinchDistance = (): number | null => {
    if (activePointers.size < 2) return null;
    const pts = Array.from(activePointers.values());
    return Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
  };

  svg.addEventListener("pointerdown", (event) => {
    if (event.button !== 0 && event.pointerType === "mouse") return;
    stopFlyTo();
    activePointers.set(event.pointerId, { x: event.clientX, y: event.clientY });

    if (activePointers.size === 2) {
      stopZoomAnim();
      lastPinchDistance = getPinchDistance();
      pointerId = null;
      isDragging = false;
      dragMoved = true;
      suppressNextClick = true;
      svg.classList.remove("is-dragging");
      hideTooltip();
      return;
    }

    if (activePointers.size > 2) return;

    pointerId = event.pointerId;
    dragStartX = event.clientX;
    dragStartY = event.clientY;
    dragLastX = event.clientX;
    dragLastY = event.clientY;
    dragMoved = false;
    isDragging = true;
    svg.classList.add("is-dragging");
  });

  svg.addEventListener("pointermove", (event) => {
    if (activePointers.has(event.pointerId)) {
      activePointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    }

    if (activePointers.size === 2) {
      const dist = getPinchDistance();
      if (dist !== null && lastPinchDistance !== null && lastPinchDistance > 0) {
        const factor = dist / lastPinchDistance;
        if (Math.abs(factor - 1) > 0.002) {
          setZoom(zoom * factor);
          lastPinchDistance = dist;
        }
      } else {
        lastPinchDistance = dist;
      }
      return;
    }

    if (isDragging && pointerId === event.pointerId) {
      const totalDist = Math.hypot(event.clientX - dragStartX, event.clientY - dragStartY);
      if (!dragMoved && totalDist > 4) {
        dragMoved = true;
        suppressNextClick = true;
        try {
          svg.setPointerCapture(event.pointerId);
        } catch {
          // Ignore capture errors on synthetic events.
        }
        hideTooltip();
      }

      if (dragMoved) {
        const dx = event.clientX - dragLastX;
        const dy = event.clientY - dragLastY;
        const sensitivity = 78 / projection.scale();
        rotation = [
          rotation[0] + dx * sensitivity,
          clampPitch(rotation[1] - dy * sensitivity),
          0,
        ];
        dragLastX = event.clientX;
        dragLastY = event.clientY;
        renderProjection();
        return;
      }
    }

    if (event.pointerType === "touch") return;
    const target = event.target as Element | null;
    const markerEl = target?.closest<SVGGElement>(".globe-marker");
    const countryEl = target?.closest<SVGPathElement>(".globe-country");

    const hitId = markerEl?.dataset.countryId || countryEl?.dataset.countryId || null;
    const info = hitId ? byId.get(hitId) : undefined;

    if (info) {
      if (hoveredId !== info.id) {
        hoveredId = info.id;
        renderStates();
      }
      showTooltip(
        `${info.chineseName}（${info.name}）`,
        "點擊查看資料與地圖測驗",
        event.clientX,
        event.clientY,
      );
      return;
    }

    if (hoveredId !== null) {
      hoveredId = null;
      renderStates();
    }

    const fallbackName = countryEl?.dataset.countryName;
    if (fallbackName) {
      showTooltip(fallbackName, "尚未收錄專題資料", event.clientX, event.clientY);
    } else {
      hideTooltip();
    }
  });

  const endDrag = (event: PointerEvent) => {
    activePointers.delete(event.pointerId);
    if (activePointers.size < 2) {
      lastPinchDistance = null;
    }

    if (pointerId !== event.pointerId) {
      if (activePointers.size === 0) {
        isDragging = false;
        svg.classList.remove("is-dragging");
        window.setTimeout(() => {
          suppressNextClick = false;
        }, 60);
      }
      return;
    }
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
    isDragging = false;
    pointerId = null;
    svg.classList.remove("is-dragging");
  };

  svg.addEventListener("pointerup", endDrag);
  svg.addEventListener("pointercancel", endDrag);

  svg.addEventListener(
    "wheel",
    (event) => {
      event.preventDefault();
      stopZoomAnim();
      const factor = Math.exp(-event.deltaY * 0.0015);
      setZoom(zoom * factor);
      hideTooltip();
    },
    { passive: false },
  );

  svg.addEventListener("pointerenter", (event) => {
    if (event.pointerType !== "touch") {
      isPointerInside = true;
    }
  });

  svg.addEventListener("pointerleave", (event) => {
    if (event.pointerType === "touch") return;
    isPointerInside = false;
    if (hoveredId !== null) {
      hoveredId = null;
      renderStates();
    }
    hideTooltip();
  });

  svg.addEventListener("click", (event) => {
    if (suppressNextClick) return;
    const target = event.target as Element | null;
    const markerEl = target?.closest<SVGGElement>(".globe-marker");
    const countryEl = target?.closest<SVGPathElement>(".globe-country.has-data");
    const hitId = markerEl?.dataset.countryId || countryEl?.dataset.countryId || null;
    if (!hitId) return;

    if (event.detail > 0) {
      (markerEl || countryEl)?.blur();
    }

    const info = byId.get(hitId);
    if (!info) return;

    if (selectedId === info.id) {
      selectedId = null;
      renderStates();
    } else {
      selectCountry(info, true);
    }
  });

  svg.addEventListener("focusin", (event) => {
    isFocusedInside = true;
    const target = event.target as Element | null;
    const hitEl = target?.closest<SVGElement>(".globe-marker, .globe-country.has-data");
    const hitId = hitEl?.dataset.countryId || null;
    if (hitId && byId.has(hitId)) {
      hoveredId = hitId;
      renderStates();
    }
  });

  svg.addEventListener("focusout", (event) => {
    const next = event.relatedTarget as Element | null;
    if (next && svg.contains(next)) return;
    isFocusedInside = false;
    hoveredId = null;
    renderStates();
  });

  svg.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    const target = event.target as Element | null;
    const hitEl = target?.closest<SVGElement>(".globe-marker, .globe-country.has-data");
    const hitId = hitEl?.dataset.countryId || null;
    if (!hitId) return;
    const info = byId.get(hitId);
    if (!info) return;
    event.preventDefault();
    selectCountry(info, true);
  });

  for (const btn of quickButtons) {
    btn.addEventListener("click", () => {
      const id = btn.dataset.globeCountryBtn ?? "";
      const info = byId.get(id);
      if (!info) return;
      selectCountry(info, true);
    });
  }

  zoomInBtn?.addEventListener("click", () => {
    animateZoom(zoom * ZOOM_STEP);
  });

  zoomOutBtn?.addEventListener("click", () => {
    animateZoom(zoom / ZOOM_STEP);
  });

  resetBtn.addEventListener("click", () => {
    selectedId = null;
    hoveredId = null;
    hideTooltip();
    flyToCoordinates(-DEFAULT_ROTATION[0], -DEFAULT_ROTATION[1]);
    animateZoom(DEFAULT_ZOOM);
    renderStates();
  });

  spinBtn.addEventListener("click", () => {
    autoSpin = !autoSpin;
    if (autoSpin) {
      stopFlyTo();
    }
    renderStates();
  });

  const tick = (now: number) => {
    const dt = Math.min(0.05, (now - lastFrameTime) / 1000);
    lastFrameTime = now;

    if (
      autoSpin &&
      !isDragging &&
      !isPointerInside &&
      !isFocusedInside &&
      !flyRaf &&
      selectedId === null
    ) {
      rotation = [rotation[0] + dt * 6, rotation[1], 0];
      renderProjection();
    }

    spinRaf = window.requestAnimationFrame(tick);
  };

  renderProjection();
  renderStates();
  spinRaf = window.requestAnimationFrame(tick);

  window.addEventListener("pagehide", () => {
    stopFlyTo();
    stopZoomAnim();
    if (spinRaf) window.cancelAnimationFrame(spinRaf);
  });
}

export function initAllWorldGlobes(): void {
  const roots = document.querySelectorAll<HTMLElement>("[data-world-globe]");
  for (const root of roots) {
    initWorldGlobe(root);
  }
}
