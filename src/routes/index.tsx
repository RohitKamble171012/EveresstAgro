import { createFileRoute } from "@tanstack/react-router";
import {
  motion,
  AnimatePresence,
  useInView,
  useMotionValue,
  useTransform,
  useScroll,
  useSpring,
  animate,
} from "framer-motion";
import { useEffect, useRef, useState, useCallback } from "react";
import bottlesLineup from "@/assets/bottles-lineup.png";
import colorfulDrinks from "@/assets/colorful-drinks.png";
import foodSpread from "@/assets/food-spread.png";
import logo from "@/assets/evaresst-logo.png";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Evaresst Agro — The ART of Delicious Innovations" },
      {
        name: "description",
        content:
          "Food & beverage consulting — recipe formulation, compliance, supply chain and commercialization. Crafted for makers building the next great product.",
      },
      {
        property: "og:title",
        content: "Evaresst Agro — The ART of Delicious Innovations",
      },
      {
        property: "og:description",
        content:
          "Food & beverage consulting — recipe formulation, compliance, supply chain and commercialization.",
      },
    ],
  }),
  component: Landing,
});

const roles = [
  "Brew Master",
  "Food Technologist",
  "Recipe & Formulation Advisor",
  "Compliance Expert",
  "Flavouring Your Future",
];

// ─── Load frames_data.js from /public ───────────────────────────────────────
function useFrameSequence() {
  const [ready, setReady] = useState(false);
  const [loadProgress, setLoadProgress] = useState(0);
  const imagesRef = useRef<HTMLImageElement[]>([]);
  const totalRef = useRef(0);

  useEffect(() => {
    let cancelled = false;

    function loadFrames() {
      const framesB64: string[] = (window as any).FRAMES_B64 ?? [];
      const count: number = (window as any).FRAME_COUNT ?? framesB64.length;

      if (!framesB64.length || !count) {
        console.error("frames_data.js loaded but FRAMES_B64 is empty");
        return;
      }

      totalRef.current = count;
      imagesRef.current = new Array(count).fill(null);
      let loaded = 0;

      framesB64.forEach((b64, i) => {
        const img = new Image();
        img.onload = () => {
          if (cancelled) return;
          imagesRef.current[i] = img;
          loaded++;
          setLoadProgress(Math.round((loaded / count) * 100));
          if (loaded === count) setReady(true);
        };
        img.onerror = () => {
          loaded++;
          if (loaded === count) setReady(true);
        };
        img.src = "data:image/jpeg;base64," + b64;
      });
    }

    if ((window as any).FRAMES_B64) {
      loadFrames();
    } else {
      const existing = document.getElementById("frames-data-script");
      if (existing) {
        existing.addEventListener("load", loadFrames);
      } else {
        const script = document.createElement("script");
        script.id = "frames-data-script";
        script.src = "/frames_data.js";
        script.onload = loadFrames;
        script.onerror = () =>
          console.error(
            "Failed to load /frames_data.js — check it exists in /public"
          );
        document.head.appendChild(script);
      }
    }

    return () => {
      cancelled = true;
    };
  }, []);

  return { ready, loadProgress, imagesRef, totalRef };
}

// ─── Canvas Frame Renderer ───────────────────────────────────────────────────
function FrameCanvas({
  progress,
  imagesRef,
  totalRef,
  style,
  className,
  isReady,
}: {
  progress: import("framer-motion").MotionValue<number>;
  imagesRef: React.MutableRefObject<HTMLImageElement[]>;
  totalRef: React.MutableRefObject<number>;
  style?: React.CSSProperties;
  className?: string;
  isReady: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const drawFrame = useCallback(
    (p: number) => {
      const canvas = canvasRef.current;
      const images = imagesRef.current;
      const total = totalRef.current;
      if (!canvas || !images.length || !total) return;

      const idx = Math.min(total - 1, Math.max(0, Math.round(p * (total - 1))));
      const img = images[idx];
      if (!img?.complete) return;

      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const cw = canvas.width;
      const ch = canvas.height;
      const iw = img.naturalWidth || img.width;
      const ih = img.naturalHeight || img.height;
      if (!iw || !ih) return;

      const scale = Math.min(cw / iw, ch / ih);
      const dw = iw * scale;
      const dh = ih * scale;
      const dx = (cw - dw) / 2;
      const dy = (ch - dh) / 2;

      ctx.clearRect(0, 0, cw, ch);
      ctx.drawImage(img, dx, dy, dw, dh);
    },
    [imagesRef, totalRef]
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ro = new ResizeObserver(() => {
      canvas.width = canvas.offsetWidth * window.devicePixelRatio;
      canvas.height = canvas.offsetHeight * window.devicePixelRatio;
      drawFrame(progress.get());
    });
    ro.observe(canvas);
    return () => ro.disconnect();
  }, [drawFrame, progress]);

  useEffect(() => {
    const unsub = progress.on("change", drawFrame);
    return () => unsub();
  }, [progress, drawFrame]);

  // Force draw first frame immediately upon load completion
  useEffect(() => {
    if (isReady) {
      drawFrame(progress.get());
    }
  }, [isReady, drawFrame, progress]);

  return (
    <canvas
      ref={canvasRef}
      className={className}
      style={{
        display: "block",
        width: "100%",
        height: "100%",
        ...style,
      }}
    />
  );
}

// ─── Navbar ──────────────────────────────────────────────────────────────────
function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${scrolled
          ? "bg-[#FAF7F2]/85 backdrop-blur-md border-b border-earth/10 shadow-sm"
          : "bg-transparent"
        }`}
    >
      <nav className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
        <a href="#top" className="flex items-center gap-2">
          <img src={logo} alt="Evaresst Agro" className="h-10 md:h-12 w-auto" />
        </a>
        <ul className="hidden md:flex items-center gap-8 text-sm font-medium text-earth/80">
          {["Services", "Expertise", "Workflow", "Results", "Contact"].map(
            (l) => (
              <li key={l}>
                <a
                  href={`#${l.toLowerCase()}`}
                  className="hover:text-amber-brand transition-colors"
                >
                  {l}
                </a>
              </li>
            )
          )}
        </ul>
        <a
          href="#contact"
          className="inline-flex items-center justify-center rounded-full bg-amber-brand px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-amber-brand/30 hover:bg-amber-brand/90 transition-all hover:scale-105"
        >
          Speak With Expert
        </a>
      </nav>
    </header>
  );
}

// ─── HeroStage (Masterfully Choreographed) ──────────────────────────────────
function HeroStage() {
  const [roleIdx, setRoleIdx] = useState(0);
  const stageRef = useRef<HTMLDivElement>(null);
  const { ready, loadProgress, imagesRef, totalRef } = useFrameSequence();
  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ["start start", "end end"],
  });

  // High stiffness spring for immediate responsive feel, balanced damping
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 70,
    damping: 20,
    mass: 0.2,
  });

  // --- Animation Timetable (Mapped against 0 to 1 scroll progress) ---
  const PHASE_1_EXPAND_END = 0.18; // Expanding card to fullscreen
  const PHASE_2_ROTATE_START = 0.18; // Start 3D spin after centered
  const PHASE_2_ROTATE_END = 0.65; // End 3D spin
  const PHASE_3_OUTRO_START = 0.65; // Fade in closing statement
  const PHASE_3_OUTRO_END = 0.78;
  const PHASE_4_EXIT_START = 0.88; // Shrink and fade to reveal next section

  // 1. Initial State -> Expand to Fullscreen
  // Desktop specific bounds to perfectly match your screenshot.
  // The card starts at Right (55%), Width (40%), Top (12%), Height (76%)
  const canvasLeft = useTransform(smoothProgress, [0, PHASE_1_EXPAND_END], ["55%", "0%"]);
  const canvasTop = useTransform(smoothProgress, [0, PHASE_1_EXPAND_END], ["12%", "0%"]);
  const canvasWidth = useTransform(smoothProgress, [0, PHASE_1_EXPAND_END], ["40%", "100%"]);
  const canvasHeight = useTransform(smoothProgress, [0, PHASE_1_EXPAND_END], ["76%", "100%"]);
  const canvasRadius = useTransform(smoothProgress, [0, PHASE_1_EXPAND_END], ["24px", "0px"]);

  // Card Background gracefully fades out to let the bottle float in the cream void
  const canvasBg = useTransform(
    smoothProgress,
    [0, PHASE_1_EXPAND_END],
    ["rgba(163, 107, 79, 1)", "rgba(250, 247, 242, 0)"]
  );

  // 2. The 3D Rotation
  const frameProgress = useTransform(
    smoothProgress,
    [PHASE_2_ROTATE_START, PHASE_2_ROTATE_END],
    [0, 1],
    { clamp: true }
  );

  // 3. Typography Parallax Exits
  const introOpacity = useTransform(smoothProgress, [0, PHASE_1_EXPAND_END * 0.8], [1, 0]);
  const introY = useTransform(smoothProgress, [0, PHASE_1_EXPAND_END], [0, -60]);

  // 4. Outro Typography Enters
  const outroOpacity = useTransform(
    smoothProgress,
    [PHASE_3_OUTRO_START, PHASE_3_OUTRO_END, PHASE_4_EXIT_START, 1],
    [0, 1, 1, 0]
  );
  const outroY = useTransform(
    smoothProgress,
    [PHASE_3_OUTRO_START, PHASE_3_OUTRO_END],
    [40, 0]
  );

  // 5. Hero Stage Exit (Scaling out to reveal Services)
  const canvasOpacity = useTransform(smoothProgress, [PHASE_4_EXIT_START, 1], [1, 0]);
  const canvasScale = useTransform(smoothProgress, [PHASE_4_EXIT_START, 1], [1, 0.85]);
  const hudOpacity = useTransform(smoothProgress, [0, 0.05, PHASE_4_EXIT_START, 1], [1, 0, 0, 0]);

  useEffect(() => {
    const id = setInterval(
      () => setRoleIdx((i) => (i + 1) % roles.length),
      2500
    );
    return () => clearInterval(id);
  }, []);

  return (
    <section id="top" ref={stageRef} className="relative bg-[#FAF7F2]">
      {/* Sticky container that anchors layout during the 400vh scroll */}
      <div className="sticky top-0 h-screen w-full overflow-hidden z-0 flex items-center justify-center">

        {/* Subtle Background Grid (Matches exact aesthetic) */}
        <div
          className="pointer-events-none absolute inset-0 opacity-10"
          style={{
            backgroundImage: "radial-gradient(#3D2B1F 1px, transparent 1px)",
            backgroundSize: "32px 32px",
          }}
        />

        {/* Ambient Glows */}
        <motion.div
          style={{ opacity: introOpacity }}
          className="pointer-events-none absolute top-1/2 left-0 -translate-y-1/2 -translate-x-1/4 w-[600px] h-[600px] rounded-full blur-[100px] opacity-40 z-0"
          style={{ background: "radial-gradient(circle, #E8730A 0%, transparent 70%)" }}
        />

        {/* LEFT COLUMN: Intro Typography (Aligned exactly to image) */}
        <motion.div
          style={{ opacity: introOpacity, y: introY }}
          className="absolute left-0 top-1/2 -translate-y-1/2 z-10 w-full md:w-[50%] pointer-events-none pl-6 md:pl-12 lg:pl-[5%]"
        >
          <div className="text-left mt-10">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/70 backdrop-blur-md border border-earth/10 px-5 py-2 text-xs font-semibold text-earth/80 shadow-sm pointer-events-auto">
              Food &amp; Beverage Consulting - Est. Excellence
            </span>
            <h1 className="mt-8 font-display font-black text-[#3D2B1F] text-6xl md:text-7xl lg:text-[6rem] leading-[1.05] tracking-tight">
              The <span className="text-amber-brand italic">ART</span> of
              <br />
              Delicious
              <br />
              <span className="italic text-[#3D2B1F]">Innovations.</span>
            </h1>
            <div className="mt-6 h-10 overflow-hidden relative text-2xl md:text-3xl font-display italic text-[#3D2B1F]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={roleIdx}
                  initial={{ y: 30, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: -30, opacity: 0 }}
                  transition={{ duration: 0.45 }}
                >
                  {roles[roleIdx]}.
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </motion.div>

        {/* RIGHT COLUMN: 3D Canvas Card (Animates to Center) */}
        <motion.div
          style={{
            left: canvasLeft,
            top: canvasTop,
            width: canvasWidth,
            height: canvasHeight,
            borderRadius: canvasRadius,
            backgroundColor: canvasBg,
            opacity: canvasOpacity,
            scale: canvasScale,
          }}
          className="absolute overflow-hidden origin-center z-10"
        >
          {/* Subtle inner shadow for the card when it's small */}
          <motion.div
            className="absolute inset-0 pointer-events-none"
            style={{ opacity: introOpacity, boxShadow: 'inset 0 0 20px rgba(0,0,0,0.05)' }}
          />

          <FrameCanvas
            progress={frameProgress}
            imagesRef={imagesRef}
            totalRef={totalRef}
            isReady={ready}
            className="absolute inset-0"
          />

          {/* Elegant Loading Overlay inside the Card */}
          {!ready && (
            <div className="absolute inset-0 flex items-center justify-center bg-[#A36B4F]/90 backdrop-blur-md z-20">
              <div className="flex flex-col items-center gap-4">
                <img src={logo} alt="" className="h-12 w-auto opacity-90 brightness-200 drop-shadow-md" />
                <div className="w-48 h-[3px] rounded-full overflow-hidden bg-white/20">
                  <div
                    className="h-full rounded-full transition-all duration-150 bg-white"
                    style={{ width: `${loadProgress}%` }}
                  />
                </div>
                <span className="text-xs font-semibold text-white/80 tracking-[0.2em] uppercase mt-1">
                  Loading Frame Sequence ({loadProgress}%)
                </span>
              </div>
            </div>
          )}
        </motion.div>

        {/* Outro Text (Appears post-rotation) */}
        <motion.div
          style={{ opacity: outroOpacity, y: outroY }}
          className="absolute inset-0 z-20 flex items-center justify-center pointer-events-none"
        >
          {/* Positioned beside the centered bottle */}
          <div className="absolute right-[5%] w-[35%] text-left bg-white/40 backdrop-blur-lg border border-white/50 p-10 rounded-[2rem] shadow-2xl">
            <span className="text-sm font-semibold uppercase tracking-[0.2em] text-amber-brand">
              360° Crafted
            </span>
            <h2 className="mt-3 font-display font-black italic text-earth text-4xl md:text-5xl leading-tight">
              Perfection from <span className="text-green-brand">every angle</span>.
            </h2>
            <p className="mt-4 text-lg text-earth/80">
              From recipe to retail — we partner with founders, brands and
              manufacturers to craft food &amp; beverage products that win on
              taste, science and shelf.
            </p>
          </div>
        </motion.div>

        {/* HUD Indicator (Fades out immediately on scroll) */}
        <motion.div
          style={{ opacity: hudOpacity }}
          className="absolute bottom-10 right-10 z-20 flex flex-col items-end gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-earth/50"
        >
          <span>Sea Buckthorn Prototype</span>
          <span className="text-earth/30">Scroll to Explore ↓</span>
        </motion.div>
      </div>

      {/* Driver div sets the length of the scrolling timeline */}
      <div
        aria-hidden
        className="relative -mt-[100vh] pointer-events-none"
        style={{ height: "400vh" }}
      />

      {/* Subsequent Content */}
      <div className="relative z-10 bg-[#FAF7F2]">
        <div className="relative max-w-7xl mx-auto px-6 py-24 md:py-32">
          <Services />
        </div>
      </div>
    </section>
  );
}

// ─── Services ───────────────────────────────────────────────────────────────
const services = [
  {
    title: "Product Development",
    desc: "Recipe formulation, sensory profiling and prototype iteration that nails taste and shelf-life.",
    color: "#E8730A",
    icon: "🧪",
  },
  {
    title: "Quality Assurance",
    desc: "Lab testing, batch consistency and HACCP-aligned QA protocols you can scale.",
    color: "#4A7C3F",
    icon: "🧫",
  },
  {
    title: "Market Strategy",
    desc: "Positioning, pricing and category fit research grounded in real consumer behavior.",
    color: "#D4AC0D",
    icon: "📈",
  },
  {
    title: "Supply Chain",
    desc: "Ingredient sourcing, vendor audits and cost-engineered procurement workflows.",
    color: "#1A8FA0",
    icon: "🚚",
  },
  {
    title: "Regulatory Compliances",
    desc: "FSSAI, FSSC, label law and export documentation handled end-to-end.",
    color: "#C0392B",
    icon: "📋",
  },
  {
    title: "Innovation & R&D",
    desc: "Functional ingredients, clean-label reformulation and category-creating concepts.",
    color: "#7C3AED",
    icon: "✨",
  },
];

function Services() {
  return (
    <section id="services" className="py-24 md:py-32">
      <div className="max-w-7xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center max-w-3xl mx-auto"
        >
          <span className="inline-block rounded-full bg-white/80 backdrop-blur px-4 py-1.5 text-sm font-semibold uppercase tracking-[0.2em] text-amber-brand shadow-sm">
            Our Services
          </span>
          <h2 className="mt-6 text-4xl md:text-6xl font-bold text-earth tracking-tight">
            Crafted for Every Stage<br />of Your Journey
          </h2>
          <p className="mt-6 text-lg text-earth/70 max-w-2xl mx-auto">
            From the first sip of an idea to nationwide shelves — we steward
            your product through every milestone.
          </p>
        </motion.div>
        <div className="mt-20 grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {services.map((s, i) => (
            <motion.div
              key={s.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              whileHover={{ y: -8 }}
              className="group bg-white rounded-3xl p-8 border-t-4 transition-all"
              style={{
                borderTopColor: s.color,
                boxShadow: "0 20px 40px -20px rgba(61,43,31,0.08)",
              }}
            >
              <div
                className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl mb-6 shadow-inner"
                style={{ backgroundColor: `${s.color}15`, color: s.color }}
              >
                {s.icon}
              </div>
              <h3 className="text-xl font-bold text-earth">{s.title}</h3>
              <p className="mt-3 text-earth/70 leading-relaxed">{s.desc}</p>
              <div
                className="mt-6 inline-flex items-center gap-2 text-sm font-bold transition-transform group-hover:translate-x-1"
                style={{ color: s.color }}
              >
                Learn more <span>→</span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Expertise ─────────────────────────────────────────────────────────────
const expertise = [
  { label: "Beverages", icon: "🥤", color: "#E8730A" },
  { label: "Packaging", icon: "📦", color: "#4A7C3F" },
  { label: "Dairy", icon: "🥛", color: "#1A8FA0" },
  { label: "Bakery & Confectionery", icon: "🥐", color: "#D4AC0D" },
];

function Expertise() {
  return (
    <section id="expertise" className="py-24 md:py-32 bg-white overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 grid lg:grid-cols-2 gap-20 items-center">
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          className="relative"
        >
          <div className="absolute -inset-6 bg-amber-brand/10 rounded-3xl blur-3xl" />
          <img
            src={bottlesLineup}
            alt="Premium beverage lineup"
            className="relative rounded-[2rem] shadow-2xl w-full object-cover"
          />
        </motion.div>
        <motion.div
          initial={{ opacity: 0, x: 50 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, ease: "easeOut" }}
        >
          <span className="text-sm font-semibold uppercase tracking-[0.2em] text-green-brand">
            Our Expertise
          </span>
          <h2 className="mt-4 text-4xl md:text-6xl font-bold text-earth tracking-tight">
            Our Domain of Expertise
          </h2>
          <p className="mt-6 text-lg text-earth/70 leading-relaxed">
            Four core categories where our hands‑on craft meets food science.
            From shelf‑stable beverages to artisan bakery, we bring
            formulation, compliance and commercialization under one roof.
          </p>
          <div className="mt-10 flex flex-wrap gap-4">
            {expertise.map((e) => (
              <span
                key={e.label}
                className="inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-bold border-2 transition-transform hover:scale-105"
                style={{
                  borderColor: `${e.color}30`,
                  backgroundColor: `${e.color}08`,
                  color: e.color,
                }}
              >
                <span className="text-xl">{e.icon}</span>
                {e.label}
              </span>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}

// ─── Showcase ──────────────────────────────────────────────────────────────
const flavors = [
  { name: "Orange", color: "#E8730A" },
  { name: "Melon", color: "#7CB342" },
  { name: "Green Apple", color: "#C5E1A5" },
  { name: "Mango", color: "#F9A825" },
  { name: "Rasberry", color: "#D85A7C" },
  { name: "Blueberry", color: "#1A8FA0" },
  { name: "Cranberry", color: "#C0392B" },
];

function Showcase() {
  return (
    <section className="py-24 md:py-32 bg-[#FAF7F2]">
      <div className="max-w-6xl mx-auto px-6 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <span className="text-sm font-semibold uppercase tracking-[0.2em] text-[#D85A7C]">
            Real Products
          </span>
          <h2 className="mt-4 text-4xl md:text-6xl font-bold text-earth tracking-tight">
            From Our Lab to Your Shelf
          </h2>
          <p className="mt-6 text-lg text-earth/70 max-w-2xl mx-auto">
            Real beverages crafted using Evaresst formulation expertise —
            colour‑true, taste‑tested, shelf‑ready.
          </p>
        </motion.div>
        <motion.div
          initial={{ scale: 0.95, opacity: 0, y: 40 }}
          whileInView={{ scale: 1, opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="mt-16 relative rounded-[2.5rem] overflow-hidden shadow-2xl"
        >
          <img
            src={colorfulDrinks}
            alt="Colorful Evaresst beverage range"
            className="w-full h-auto object-cover"
          />
        </motion.div>
        <div className="mt-12 flex flex-wrap justify-center gap-6">
          {flavors.map((f, i) => (
            <motion.div
              key={f.name}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
              className="flex items-center gap-3 text-sm font-bold text-earth bg-white px-4 py-2 rounded-full shadow-sm"
            >
              <span
                className="w-4 h-4 rounded-full shadow-inner"
                style={{ backgroundColor: f.color }}
              />
              {f.name}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Workflow ──────────────────────────────────────────────────────────────
const steps = [
  {
    n: "01",
    title: "Process Innovation",
    desc: "Re-engineering production for cost & quality.",
    color: "#E8730A",
  },
  {
    n: "02",
    title: "Demand Analysis",
    desc: "Category, audience and price-point research.",
    color: "#4A7C3F",
  },
  {
    n: "03",
    title: "Supply Chain Optimization",
    desc: "Right vendors, right cost, right timing.",
    color: "#1A8FA0",
  },
  {
    n: "04",
    title: "Regulatory Affairs",
    desc: "Approvals, labelling and export-ready docs.",
    color: "#C0392B",
  },
  {
    n: "05",
    title: "Quality Verification",
    desc: "Lab, sensory and batch consistency checks.",
    color: "#D4AC0D",
  },
  {
    n: "06",
    title: "Product Commercialization",
    desc: "Launch playbook and channel activation.",
    color: "#7C3AED",
  },
];

function Workflow() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.3 });
  return (
    <section
      id="workflow"
      ref={ref}
      className="py-24 md:py-32"
      style={{ background: "linear-gradient(180deg, #FAF7F2 0%, #FFFFFF 100%)" }}
    >
      <div className="max-w-7xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center max-w-3xl mx-auto"
        >
          <span className="text-sm font-semibold uppercase tracking-[0.2em] text-green-brand">
            Workflow
          </span>
          <h2 className="mt-4 text-4xl md:text-6xl font-bold text-earth tracking-tight">
            Our Innovation Workflow
          </h2>
          <p className="mt-6 text-lg text-earth/70">
            Six interconnected stages — each one a checkpoint on the road from
            idea to shelf.
          </p>
        </motion.div>
        <div className="relative mt-20">
          <svg
            className="hidden lg:block absolute top-12 left-0 w-full h-6 opacity-30"
            preserveAspectRatio="none"
            viewBox="0 0 1200 24"
          >
            <motion.path
              d="M 20 12 L 1180 12"
              stroke="#4A7C3F"
              strokeWidth="3"
              strokeDasharray="8 8"
              fill="none"
              initial={{ pathLength: 0 }}
              animate={inView ? { pathLength: 1 } : {}}
              transition={{ duration: 2.5, ease: "easeInOut" }}
            />
          </svg>
          <div className="grid md:grid-cols-2 lg:grid-cols-6 gap-6">
            {steps.map((s, i) => (
              <motion.div
                key={s.n}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15 }}
                className={`bg-white rounded-3xl p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-earth/5 relative ${i % 2 === 1 ? "lg:mt-16" : ""
                  }`}
              >
                <div
                  className="font-display text-6xl font-black leading-none opacity-20 absolute top-6 right-6"
                  style={{ color: s.color }}
                >
                  {s.n}
                </div>
                <div
                  className="w-3 h-3 rounded-full mb-6"
                  style={{ backgroundColor: s.color }}
                />
                <h3 className="text-lg font-bold text-earth relative z-10 pr-4">
                  {s.title}
                </h3>
                <p className="mt-3 text-sm text-earth/70 leading-relaxed relative z-10">
                  {s.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── Counter ───────────────────────────────────────────────────────────────
function Counter({ to, suffix = "" }: { to: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const mv = useMotionValue(0);
  const rounded = useTransform(mv, (v) => Math.round(v));
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    if (!inView) return;
    const c = animate(mv, to, { duration: 2, ease: "easeOut" });
    const unsub = rounded.on("change", (v) => setDisplay(v));
    return () => {
      c.stop();
      unsub();
    };
  }, [inView, mv, rounded, to]);
  return (
    <span ref={ref}>
      {display}
      {suffix}
    </span>
  );
}

// ─── Stats ─────────────────────────────────────────────────────────────────
function Stats() {
  const items = [
    { n: 60, suffix: "%", label: "Revenue Growth", desc: "Beverage Manufacturing" },
    { n: 40, suffix: "%", label: "Cost Reduction", desc: "Food Processing" },
    { n: 100, suffix: "+", label: "Products Launched", desc: "Food Startups" },
  ];
  return (
    <section
      id="results"
      className="relative py-28 md:py-36 overflow-hidden text-white"
      style={{
        background: "linear-gradient(135deg, #E8730A 0%, #4A7C3F 100%)",
      }}
    >
      <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(#ffffff 1px, transparent 1px)', backgroundSize: '24px 24px' }}></div>
      <div className="relative max-w-7xl mx-auto px-6 text-center">
        <h2 className="font-display text-4xl md:text-6xl font-bold tracking-tight">
          Numbers, Not Promises
        </h2>
        <p className="mt-6 text-white/85 max-w-2xl mx-auto text-xl">
          Outcomes we have delivered for our partners across categories.
        </p>
        <div className="mt-20 grid md:grid-cols-3 gap-12">
          {items.map((it) => (
            <div key={it.label} className="flex flex-col items-center">
              <div className="font-display font-bold text-7xl md:text-[6rem] leading-none text-white drop-shadow-lg">
                <Counter to={it.n} suffix={it.suffix} />
              </div>
              <div className="mt-6 text-2xl font-bold">{it.label}</div>
              <div className="mt-2 text-white/80 font-medium">{it.desc}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Process ───────────────────────────────────────────────────────────────
const processSteps = [
  { n: "01", title: "Discovery", desc: "Audit your brand, product and market reality." },
  { n: "02", title: "Strategy", desc: "Roadmap the formulation, compliance and launch path." },
  { n: "03", title: "Execution", desc: "Recipe, packaging, vendors — built and tested." },
  { n: "04", title: "Scale", desc: "Production handoff, QA cadence and growth playbook." },
];

function Process() {
  return (
    <section className="py-24 md:py-32" style={{ backgroundColor: "#F9FCFC" }}>
      <div className="max-w-7xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center max-w-3xl mx-auto"
        >
          <span className="text-sm font-semibold uppercase tracking-[0.2em] text-[#1A8FA0]">
            Engagement
          </span>
          <h2 className="mt-4 text-4xl md:text-6xl font-bold text-earth tracking-tight">
            How We Work With You
          </h2>
        </motion.div>
        <div className="mt-20 grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {processSteps.map((s, i) => (
            <motion.div
              key={s.n}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="bg-white rounded-[2rem] p-10 shadow-[0_8px_30px_rgb(0,0,0,0.06)] hover:shadow-2xl transition-all hover:-translate-y-2"
            >
              <div
                className="font-display text-7xl font-black bg-clip-text text-transparent"
                style={{
                  backgroundImage: "linear-gradient(135deg, #E8730A, #4A7C3F)",
                }}
              >
                {s.n}
              </div>
              <h3 className="mt-6 text-2xl font-bold text-earth">{s.title}</h3>
              <p className="mt-3 text-earth/70 leading-relaxed text-lg">{s.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── CTA Banner ────────────────────────────────────────────────────────────
function CTABanner() {
  return (
    <section id="contact" className="relative py-32 md:py-48 overflow-hidden">
      <img
        src={foodSpread}
        alt=""
        className="absolute inset-0 w-full h-full object-cover"
      />
      <div
        className="absolute inset-0"
        style={{
          background: "linear-gradient(135deg, rgba(232,115,10,0.92), rgba(192,57,43,0.88))",
          backdropFilter: "blur(4px)"
        }}
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        whileInView={{ opacity: 1, scale: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="relative max-w-4xl mx-auto px-6 text-center text-white"
      >
        <h2 className="font-display font-bold text-5xl md:text-[5.5rem] leading-[1.1] tracking-tight">
          Let's Build Your<br />Product Right.
        </h2>
        <p className="mt-8 text-xl md:text-2xl text-white/90 max-w-2xl mx-auto font-medium">
          Navigate formulation, compliance &amp; scale — with confidence.
        </p>
        <a
          href="mailto:hello@evaresstagro.com"
          className="mt-12 inline-flex items-center gap-3 rounded-full bg-white px-10 py-5 text-lg font-bold text-[#C0392B] shadow-2xl hover:scale-105 transition-transform"
        >
          Start a Conversation <span>→</span>
        </a>
      </motion.div>
    </section>
  );
}

// ─── Footer ────────────────────────────────────────────────────────────────
function Footer() {
  return (
    <footer className="text-[#FAF7F2]" style={{ backgroundColor: "#3D2B1F" }}>
      <div className="max-w-7xl mx-auto px-6 py-20 grid md:grid-cols-4 gap-12">
        <div className="md:col-span-2">
          <div className="bg-white inline-block rounded-2xl p-4 shadow-lg">
            <img src={logo} alt="Evaresst Agro" className="h-12 w-auto" />
          </div>
          <p className="mt-8 font-display font-bold text-3xl text-white max-w-md leading-tight">
            The <span className="text-amber-brand italic">ART</span> of Delicious Innovations.
          </p>
          <p className="mt-4 text-white/60 max-w-md leading-relaxed text-lg">
            Food &amp; beverage consulting partner for brands that take craft,
            science and shelf‑life seriously.
          </p>
        </div>
        <div>
          <h4 className="text-white font-bold text-sm uppercase tracking-widest">
            Quick Links
          </h4>
          <ul className="mt-6 space-y-4 text-white/70 font-medium">
            {["Services", "Expertise", "Workflow", "Results", "Contact"].map((l) => (
              <li key={l}>
                <a className="hover:text-amber-brand transition-colors" href={`#${l.toLowerCase()}`}>
                  {l}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="text-white font-bold text-sm uppercase tracking-widest">
            Contact
          </h4>
          <ul className="mt-6 space-y-4 text-white/70 font-medium">
            <li>hello@evaresstagro.com</li>
            <li>+91 — Speak with our expert</li>
            <li>India</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-6 py-8 text-sm text-white/40 flex flex-wrap justify-between gap-4 font-medium">
          <span>© 2026 EvaresstAgro. All Rights Reserved.</span>
          <span>Crafted with care for makers of delicious things.</span>
        </div>
      </div>
    </footer>
  );
}

// ─── Main Landing Page ─────────────────────────────────────────────────────
export default function Landing() {
  return (
    <div className="min-h-screen bg-[#FAF7F2] text-earth font-sans selection:bg-amber-brand selection:text-white">
      <Navbar />
      <main>
        <HeroStage />
        <Expertise />
        <Showcase />
        <Workflow />
        <Stats />
        <Process />
        <CTABanner />
      </main>
      <Footer />
    </div>
  );
}