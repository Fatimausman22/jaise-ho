"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight, ShoppingBag, X } from "lucide-react";
import { formatPKR } from "@/lib/utils";
import "./boutique-rail.css";

export interface RailProductItem {
  id: string;
  slug: string;
  name: string;
  gender: "women" | "men" | "unisex";
  category_slug?: string;
  category_name?: string;
  product_type: string;
  price_paisa: number;
  compare_at_paisa: number | null;
  fabric: string;
  fit_notes: string;
  image_url: string;
  color_name: string;
  variants: { id: string; size_label: string; stock_qty: number }[];
}

const FILTER_TABS = [
  { id: "all", label: "All Pieces" },
  { id: "cardigans-hoodies", label: "Cardigans & Hoodies" },
  { id: "women-festive-wear", label: "Women's Winter Festive" },
  { id: "men-festive-wear", label: "Men's Winter Festive" },
  { id: "western-wear", label: "Western Wear" },
] as const;

const TAG_ANGLES = [-3, 3, -2, 4, -3, 2, -4, 3, -2, 3, -3];

export function BoutiqueRailHero({ products }: { products: RailProductItem[] }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const slotRefs = useRef<(HTMLDivElement | null)[]>([]);
  const swayRefs = useRef<(HTMLDivElement | null)[]>([]);
  const thumbRef = useRef<HTMLDivElement>(null);
  const qvPhotoRef = useRef<HTMLImageElement>(null);

  const [activeTab, setActiveTab] = useState<(typeof FILTER_TABS)[number]["id"]>("all");
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [qvProduct, setQvProduct] = useState<RailProductItem | null>(null);
  const [selectedVariantId, setSelectedVariantId] = useState<string>("");
  const [adding, setAdding] = useState(false);
  const [addedToast, setAddedToast] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [trackW, setTrackW] = useState(1280);

  const visibleProducts = useMemo(() => {
    // Sort order: 1) Cardigans & Hoodies -> 2) Women's pieces -> 3) Men's pieces
    const rank = (p: RailProductItem): number => {
      if (p.product_type === "Cardigan") return 1;
      if (p.product_type === "Hoodie") return 2;
      if (p.gender === "women") return 3;
      if (p.gender === "men") return 4;
      return 5;
    };

    const sorted = [...products].sort((a, b) => rank(a) - rank(b));

    if (activeTab === "all") return sorted;
    if (activeTab === "cardigans-hoodies") {
      return sorted.filter(
        (p) => p.product_type === "Cardigan" || p.product_type === "Hoodie"
      );
    }
    return sorted.filter((p) => p.category_slug === activeTab);
  }, [activeTab, products]);

  const phys = useRef({
    target: 0,
    cur: 0,
    vel: 0,
    maxScroll: 0,
    angles: [] as number[],
    avel: [] as number[],
    offsets: [] as number[],
    hovered: null as number | null,
    dragging: false,
    wasDrag: false,
    dragStartX: 0,
    dragStartTarget: 0,
    lastX: 0,
    lastT: 0,
    releaseVel: 0,
    trackW: 1280,
    count: 0,
    reducedMotion: false,
  });

  useEffect(() => {
    phys.current.hovered = hoveredIdx;
  }, [hoveredIdx]);

  // Reset scroll & springs when category tab changes
  useEffect(() => {
    const count = visibleProducts.length;
    phys.current.count = count;
    phys.current.target = 0;
    phys.current.cur = 0;
    phys.current.angles = Array(count).fill(0);
    phys.current.avel = Array(count).fill(0);
    phys.current.offsets = Array(count).fill(0);
    setHoveredIdx(null);

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    phys.current.reducedMotion = reduced;
    if (!reduced) {
      // Gentle boutique swing on arrival
      for (let i = 0; i < count; i++) {
        window.setTimeout(() => {
          if (phys.current.avel[i] !== undefined) {
            phys.current.avel[i] += i % 2 === 0 ? 1.5 : -1.5;
          }
        }, i * 55);
      }
    }
  }, [visibleProducts]);

  // Measure track width
  useEffect(() => {
    function measure() {
      const el = trackRef.current;
      if (!el) return;
      const w = el.clientWidth;
      if (w <= 0) return;
      const mobile = window.innerWidth <= 640;
      const gap = mobile ? 196 : 232;
      const sidePad = mobile ? 110 : 140;
      const totalSpan = sidePad * 2 + Math.max(0, visibleProducts.length - 1) * gap;
      const maxScroll = Math.max(0, totalSpan - w);

      phys.current.trackW = w;
      phys.current.maxScroll = maxScroll;
      phys.current.target = Math.max(0, Math.min(maxScroll, phys.current.target));
      setTrackW(w);
    }

    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [visibleProducts.length]);

  // Single 60fps rAF physics loop (curved gold rail + inertia + pendulum sway + neighbour parting)
  useEffect(() => {
    let rafId = 0;
    let lastT = performance.now();
    const PART = [0, 26, 12, 4, 0];

    function railY(x: number, w: number, mobile: boolean) {
      const top = mobile ? 26 : 34;
      const sag = mobile ? 22 : 44;
      const half = Math.max(1, w / 2);
      const t = (x - half) / half;
      return top + sag * (1 - t * t);
    }

    function tick(now: number) {
      const dt = Math.min(3, (now - lastT) / 16.667);
      lastT = now;
      const p = phys.current;
      const mobile = p.trackW <= 640;
      const gap = mobile ? 196 : 232;
      const sidePad = mobile ? 110 : 140;

      const prevCur = p.cur;
      p.cur += (p.target - p.cur) * (1 - Math.pow(1 - 0.1, dt));
      p.vel = dt > 0 ? (p.cur - prevCur) / dt : 0;

      // Center items if fewer than viewport width
      const contentW = sidePad * 2 + Math.max(0, p.count - 1) * gap;
      const centerOffset = contentW < p.trackW ? (p.trackW - contentW) / 2 : 0;

      for (let i = 0; i < p.count; i++) {
        let targetOff = 0;
        if (p.hovered !== null && i !== p.hovered) {
          const d = i - p.hovered;
          targetOff = Math.sign(d) * PART[Math.min(Math.abs(d), 4)];
        }
        p.offsets[i] = (p.offsets[i] || 0) + (targetOff - (p.offsets[i] || 0)) * (1 - Math.pow(1 - 0.16, dt));

        const x = centerOffset + sidePad + i * gap - p.cur + p.offsets[i];
        const y = railY(x, p.trackW, mobile);

        const slotEl = slotRefs.current[i];
        if (slotEl) {
          slotEl.style.transform = `translate3d(${x}px, ${y}px, 0)`;
        }

        if (!p.reducedMotion) {
          const targetAngle = Math.max(-5.5, Math.min(5.5, -p.vel * 0.18));
          p.avel[i] = (p.avel[i] || 0) + (targetAngle - (p.angles[i] || 0)) * 0.055 * dt;
          p.avel[i] *= Math.pow(0.87, dt);
          p.angles[i] = (p.angles[i] || 0) + p.avel[i] * dt;
          const swayEl = swayRefs.current[i];
          if (swayEl) {
            swayEl.style.transform = `rotate(${p.angles[i].toFixed(2)}deg)`;
          }
        }
      }

      if (thumbRef.current) {
        const pct = p.maxScroll > 0 ? Math.max(0, Math.min(1, p.cur / p.maxScroll)) : 0;
        thumbRef.current.style.left = `${pct * 52}%`;
      }

      rafId = requestAnimationFrame(tick);
    }

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  function onPointerDown(e: React.PointerEvent) {
    const p = phys.current;
    p.dragging = true;
    p.wasDrag = false;
    p.dragStartX = e.clientX;
    p.dragStartTarget = p.target;
    p.lastX = e.clientX;
    p.lastT = performance.now();
    p.releaseVel = 0;
  }

  function onPointerMove(e: React.PointerEvent) {
    const p = phys.current;
    if (!p.dragging) return;
    const dx = e.clientX - p.dragStartX;
    if (!p.wasDrag && Math.abs(dx) > 6) {
      p.wasDrag = true;
      setDragging(true);
      setHoveredIdx(null);
    }
    if (p.wasDrag) {
      const now = performance.now();
      const dtMs = Math.max(1, now - p.lastT);
      p.releaseVel = (e.clientX - p.lastX) / dtMs;
      p.lastX = e.clientX;
      p.lastT = now;
      p.target = Math.max(0, Math.min(p.maxScroll, p.dragStartTarget - dx * 1.15));
    }
  }

  function onPointerUp() {
    const p = phys.current;
    if (!p.dragging) return;
    p.dragging = false;
    setDragging(false);
    if (p.wasDrag) {
      p.target = Math.max(0, Math.min(p.maxScroll, p.target - p.releaseVel * 220));
    }
  }

  function onWheel(e: React.WheelEvent) {
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
      e.preventDefault();
      phys.current.target = Math.max(
        0,
        Math.min(phys.current.maxScroll, phys.current.target + e.deltaX * 0.9)
      );
    }
  }

  function nudge(dir: -1 | 1) {
    const step = trackW <= 640 ? 220 : 460;
    phys.current.target = Math.max(
      0,
      Math.min(phys.current.maxScroll, phys.current.target + dir * step)
    );
  }

  function openQuickView(item: RailProductItem) {
    if (phys.current.wasDrag) return;
    const firstInStock = item.variants.find((v) => v.stock_qty > 0) || item.variants[0];
    setSelectedVariantId(firstInStock?.id || "");
    setQvProduct(item);
    setAddedToast(null);
  }

  async function handleQuickAdd() {
    if (!qvProduct || !selectedVariantId || adding) return;
    setAdding(true);

    const res = await fetch("/api/cart", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        productId: qvProduct.id,
        variantId: selectedVariantId,
        quantity: 1,
      }),
    }).catch(() => null);

    // Fly-to-bag arc animation from the real product photo
    if (!phys.current.reducedMotion && qvPhotoRef.current && res?.ok) {
      const rect = qvPhotoRef.current.getBoundingClientRect();
      const bagEl = document.querySelector('a[href="/cart"]');
      const bagRect = bagEl?.getBoundingClientRect();
      if (bagRect && rect.height > 0) {
        const clone = qvPhotoRef.current.cloneNode(true) as HTMLImageElement;
        clone.style.position = "fixed";
        clone.style.left = `${rect.left}px`;
        clone.style.top = `${rect.top}px`;
        clone.style.width = `${rect.width}px`;
        clone.style.height = `${rect.height}px`;
        clone.style.borderRadius = "16px";
        clone.style.objectFit = "cover";
        clone.style.zIndex = "9999";
        clone.style.pointerEvents = "none";
        document.body.appendChild(clone);

        const dx = bagRect.left + bagRect.width / 2 - (rect.left + rect.width / 2);
        const dy = bagRect.top + bagRect.height / 2 - (rect.top + rect.height / 2);
        const anim = clone.animate(
          [
            { transform: "translate(0px, 0px) scale(1)", opacity: 1 },
            { transform: `translate(${dx * 0.45}px, ${dy * 0.45 - 70}px) scale(0.45)`, opacity: 0.9, offset: 0.45 },
            { transform: `translate(${dx}px, ${dy}px) scale(0.08)`, opacity: 0.35 },
          ],
          { duration: 680, easing: "cubic-bezier(.55,.05,.35,1)", fill: "forwards" }
        );
        anim.onfinish = () => {
          clone.remove();
          window.dispatchEvent(new Event("jaiseho:cart-updated"));
        };
      } else {
        window.dispatchEvent(new Event("jaiseho:cart-updated"));
      }
    } else if (res?.ok) {
      window.dispatchEvent(new Event("jaiseho:cart-updated"));
    }

    setAdding(false);
    if (res?.ok) {
      setAddedToast(`${qvProduct.name} added to your bag.`);
      window.setTimeout(() => setQvProduct(null), 500);
    }
  }

  // Curved gold rail SVG coordinates
  const mobile = trackW <= 640;
  const y0 = mobile ? 26 : 34;
  const sag = mobile ? 22 : 44;
  const yc = 2 * (y0 + sag) - y0;
  const W = Math.max(320, trackW);

  return (
    <section aria-label="Jaise Ho Boutique Hanging Rail" className="jh-rail-section pt-8 pb-10 sm:pt-10 sm:pb-12">
      {/* Top Headline + Quick Collection Tabs */}
      <div className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--color-terracotta)]">
          Pakistani Winter Festive · Cardigans · Hoodies · Western Wear
        </p>
        <h1 className="mt-2 font-editorial text-4xl font-semibold tracking-tight text-[var(--color-plum)] sm:text-5xl lg:text-6xl">
          Wear what you love,{" "}
          <span className="bg-gradient-to-r from-[#512D45] to-[#C9785D] bg-clip-text text-transparent">
            just as you are.
          </span>
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-sm text-[var(--color-muted)] sm:text-base">
          Browse our hanging winter rail — drag sideways, hover any piece to lift it, or click for quick-view &amp; instant COD checkout.
        </p>

        {/* User-friendly Category Switcher right on the rail */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
          {FILTER_TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                activeTab === t.id
                  ? "bg-[var(--color-plum)] text-white shadow-sm"
                  : "border border-[var(--color-border)] bg-white text-[var(--color-charcoal)] hover:border-[var(--color-plum)]"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Curved Gold Rail with Jaise Ho's OWN Real Products Hanging From It */}
      <div className="relative mt-5">
        <div
          ref={trackRef}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onWheel={onWheel}
          className={`jh-rail-track-wrap ${dragging ? "dragging" : ""}`}
        >
          {/* Curved Gold Rail Tube */}
          <svg className="jh-rail-curve-svg" aria-hidden="true">
            <defs>
              <linearGradient id="jh-rail-gold" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#EFE3C6" />
                <stop offset="45%" stopColor="#C2A877" />
                <stop offset="100%" stopColor="#7F6743" />
              </linearGradient>
            </defs>
            <path
              d={`M0 ${y0 + 4} Q ${W / 2} ${yc + 4} ${W} ${y0 + 4}`}
              fill="none"
              stroke="rgba(80,60,35,.14)"
              strokeWidth="3"
            />
            <path
              d={`M0 ${y0} Q ${W / 2} ${yc} ${W} ${y0}`}
              fill="none"
              stroke="url(#jh-rail-gold)"
              strokeWidth="5.5"
            />
            <path
              d={`M0 ${y0 - 1.5} Q ${W / 2} ${yc - 1.5} ${W} ${y0 - 1.5}`}
              fill="none"
              stroke="rgba(255,248,230,.9)"
              strokeWidth="1.2"
            />
          </svg>

          {/* Hanging Real Jaise Ho Products */}
          {visibleProducts.map((item, idx) => (
            <div
              key={item.id}
              ref={(el) => {
                slotRefs.current[idx] = el;
              }}
              className={`jh-hanger-slot ${hoveredIdx === idx ? "is-hovered" : ""}`}
            >
              <div
                ref={(el) => {
                  swayRefs.current[idx] = el;
                }}
                className="jh-hanger-sway"
              >
                <div
                  className="jh-hanger-card"
                  onMouseEnter={() => {
                    if (!phys.current.dragging) setHoveredIdx(idx);
                  }}
                  onMouseLeave={() => {
                    if (hoveredIdx === idx) setHoveredIdx(null);
                  }}
                >
                  {/* Brass Hook & Wooden Hanger Shoulders */}
                  <svg
                    width="88"
                    height="30"
                    viewBox="0 0 88 30"
                    fill="none"
                    className="jh-hanger-hook"
                    aria-hidden="true"
                  >
                    <path
                      d="M44 2C44 0.5 47 0.5 47 3.5C47 6 44 7.5 44 10.5V14"
                      stroke="#A98C59"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                    />
                    <path
                      d="M14 28L44 14L74 28"
                      stroke="#4A3528"
                      strokeWidth="3.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>

                  {/* Clickable Real Product Card */}
                  <button
                    type="button"
                    onClick={() => openQuickView(item)}
                    className="jh-hanger-frame block w-full text-left focus-visible:outline-2 focus-visible:outline-[var(--color-plum)]"
                  >
                    <div className="relative aspect-[3/4] w-full overflow-hidden bg-[var(--color-ivory)]">
                      <img
                        src={item.image_url}
                        alt={item.name}
                        draggable={false}
                        className="h-full w-full object-cover"
                      />
                      <span
                        className="jh-hanger-tag"
                        style={{ transform: `rotate(${TAG_ANGLES[idx % TAG_ANGLES.length]}deg)` }}
                      >
                        {formatPKR(item.price_paisa)}
                      </span>
                    </div>
                    <div className="p-3">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--color-terracotta)]">
                        {item.category_name}
                      </p>
                      <p className="mt-0.5 truncate font-editorial text-sm font-semibold text-[var(--color-charcoal)]">
                        {item.name}
                      </p>
                      <div className="mt-1 flex items-center justify-between text-[11px] text-[var(--color-muted)]">
                        <span>{item.color_name}</span>
                        <span className="font-semibold text-[var(--color-plum)]">Quick View →</span>
                      </div>
                    </div>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Left / Right Easy Scroll Buttons */}
        <button
          type="button"
          onClick={() => nudge(-1)}
          aria-label="Scroll rail left"
          className="absolute left-3 top-1/2 z-20 -translate-y-1/2 rounded-full border border-[var(--color-border)] bg-white/95 p-2.5 text-[var(--color-plum)] shadow-md transition hover:bg-[var(--color-plum)] hover:text-white"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <button
          type="button"
          onClick={() => nudge(1)}
          aria-label="Scroll rail right"
          className="absolute right-3 top-1/2 z-20 -translate-y-1/2 rounded-full border border-[var(--color-border)] bg-white/95 p-2.5 text-[var(--color-plum)] shadow-md transition hover:bg-[var(--color-plum)] hover:text-white"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>

      {/* Bottom Progress Bar & Clear Storefront CTAs */}
      <div className="mx-auto mt-3 flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <p className="text-xs text-[var(--color-muted)]">
          Showing <strong>{visibleProducts.length}</strong> pieces · Prices start at{" "}
          <strong className="text-[var(--color-plum)]">Rs. 1,599</strong>
        </p>

        <div className="relative h-1 w-32 overflow-hidden rounded-full bg-[#DDD5C9]">
          <div
            ref={thumbRef}
            className="absolute top-0 bottom-0 w-[48%] rounded-full bg-[var(--color-plum)]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/shop/women"
            className="rounded-full bg-[var(--color-plum)] px-5 py-2 text-xs font-semibold text-white hover:bg-[var(--color-plum-dark)]"
          >
            Shop Women
          </Link>
          <Link
            href="/shop/men"
            className="rounded-full bg-[var(--color-terracotta)] px-5 py-2 text-xs font-semibold text-white hover:bg-[var(--color-terracotta-dark)]"
          >
            Shop Men
          </Link>
          <Link
            href="/shop"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--color-plum)] underline underline-offset-4"
          >
            View All <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* User-Friendly Quick-View Modal for the Exact Clicked Jaise Ho Product */}
      {qvProduct && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Quick view ${qvProduct.name}`}
          onClick={() => setQvProduct(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative grid max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-[var(--color-border)] bg-[var(--color-ivory)] shadow-2xl md:grid-cols-2"
          >
            <button
              type="button"
              onClick={() => setQvProduct(null)}
              aria-label="Close quick view"
              className="absolute right-4 top-4 z-10 inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-[var(--color-charcoal)] shadow hover:bg-white"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="aspect-[3/4] w-full bg-white md:aspect-auto md:h-full">
              <img
                ref={qvPhotoRef}
                src={qvProduct.image_url}
                alt={qvProduct.name}
                className="h-full w-full object-cover"
              />
            </div>

            <div className="flex flex-col justify-between p-6 sm:p-7">
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-[var(--color-terracotta)]">
                  {qvProduct.category_name} · {qvProduct.product_type}
                </p>
                <h2 className="mt-1 font-editorial text-2xl font-semibold text-[var(--color-plum)]">
                  {qvProduct.name}
                </h2>
                <div className="mt-2 flex items-baseline gap-2.5">
                  <span className="text-xl font-bold text-[var(--color-plum)]">
                    {formatPKR(qvProduct.price_paisa)}
                  </span>
                  {qvProduct.compare_at_paisa && qvProduct.compare_at_paisa > qvProduct.price_paisa && (
                    <span className="text-xs text-[var(--color-muted-light)] line-through">
                      {formatPKR(qvProduct.compare_at_paisa)}
                    </span>
                  )}
                </div>

                <p className="mt-3 text-xs leading-relaxed text-[var(--color-muted)]">
                  <strong>Fabric:</strong> {qvProduct.fabric}
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--color-muted)]">
                  <strong>Fit:</strong> {qvProduct.fit_notes}
                </p>

                <div className="mt-5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[var(--color-charcoal)]">
                      Select Size
                    </span>
                    <Link
                      href="/size-guide"
                      onClick={() => setQvProduct(null)}
                      className="font-semibold text-[var(--color-plum)] underline"
                    >
                      Size Guide
                    </Link>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {qvProduct.variants.map((v) => {
                      const oos = v.stock_qty <= 0;
                      return (
                        <button
                          key={v.id}
                          type="button"
                          disabled={oos}
                          onClick={() => setSelectedVariantId(v.id)}
                          className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                            oos
                              ? "cursor-not-allowed border-[var(--color-border)] bg-black/5 text-[var(--color-muted-light)] line-through"
                              : selectedVariantId === v.id
                              ? "border-[var(--color-plum)] bg-[var(--color-plum)] text-white"
                              : "border-[var(--color-border)] bg-white text-[var(--color-charcoal)] hover:border-[var(--color-plum)]"
                          }`}
                        >
                          {v.size_label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="mt-6 space-y-3">
                <button
                  type="button"
                  disabled={adding || !selectedVariantId}
                  onClick={handleQuickAdd}
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-[var(--color-terracotta)] py-3 text-sm font-semibold text-white transition hover:bg-[var(--color-terracotta-dark)] disabled:opacity-50"
                >
                  <ShoppingBag className="h-4 w-4" />
                  {adding ? "Adding to Bag..." : `Add to Bag · ${formatPKR(qvProduct.price_paisa)}`}
                </button>

                {addedToast && (
                  <p className="text-center text-xs font-semibold text-emerald-800">{addedToast}</p>
                )}

                <Link
                  href={`/product/${qvProduct.slug}`}
                  onClick={() => setQvProduct(null)}
                  className="block text-center text-xs font-semibold text-[var(--color-plum)] underline underline-offset-4"
                >
                  Open Full Product Page →
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
