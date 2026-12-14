"use client";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, RotateCcw } from "lucide-react";
import "./finale.css";

export default function Finale({ inline }) {
  const root = useRef(),
    cover = useRef();
  const [load, mount] = useState(false);
  useEffect(() => {
    const el = root.current,
      screen = el.firstElementChild;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const clamp = (n) => Math.min(1, Math.max(n, 0));
    function ease(t) {
      const x = clamp(t);
      return x * x * (3 - 2 * x);
    }
    let raf = 0;
    function draw() {
      raf = 0;
      const box = el.getBoundingClientRect(),
        vh = screen.offsetHeight;
      const p = reduced.matches
        ? 1
        : clamp(-box.top / Math.max(1, box.height - vh));
      if (box.top < innerHeight * 1.2) mount(true);
      const a = ease((p - 0.16) / 0.15),
        b = ease((p - 0.23) / 0.14),
        c = ease((p - 0.45) / 0.14),
        d = ease((p - 0.52) / 0.14),
        e = ease((p - 0.73) / 0.12),
        f = ease((p - 0.76) / 0.22);
      for (const [k, v] of Object.entries({ a, b, c, d, e, f }))
        screen.style.setProperty("--" + k, v);
      screen.lastElementChild.inert = p < 0.98;
    }
    const refresh = () => {
      if (!raf) raf = requestAnimationFrame(draw);
    };
    const observer = new ResizeObserver(refresh);
    observer.observe(document.body);
    window.addEventListener("scroll", refresh, { passive: true });
    reduced.addEventListener("change", refresh);
    draw();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", refresh);
      observer.disconnect();
      reduced.removeEventListener("change", refresh);
    };
  }, []);
  async function replay() {
    if (!inline) {
      location.assign("/");
      return;
    }
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const curtain = cover.current;
    if (!reduced)
      await curtain.animate(
        [
          { clipPath: "circle(0% at 10% 95%)" },
          { clipPath: "circle(150% at 10% 95%)" },
        ],
        { duration: 520, easing: "ease-in", fill: "forwards" },
      ).finished;
    mount(false);
    history.replaceState(null, "", location.pathname + location.search);
    window.scrollTo({ top: 0, behavior: "instant" });
    document
      .querySelector("#forma header button")
      ?.focus({ preventScroll: true });
    if (!reduced)
      await curtain.animate(
        [{ clipPath: "inset(0)" }, { clipPath: "inset(0 0 100% 0)" }],
        { duration: 650, easing: "ease-out", fill: "forwards" },
      ).finished;
    curtain.getAnimations().forEach((a) => a.cancel());
  }
  return (
    <div className="finale" id="hire" ref={root}>
      <div className="final-screen">
        <div className="pitch ask">
          Why should you
          <br />
          <em>hire me?</em>
        </div>
        <div className="pitch proof">
          I designed the reel.
          <br />I built the <em>tracker.</em>
          <p>
            From the first drag to the saved release, I can take care of both
            design and code.
          </p>
        </div>
        <div className="pitch name">
          I’m <em>Yash Gupta.</em>
          <p>Here’s what else I’ve built.</p>
        </div>
        <div className="portfolio-window" id="portfolio">
          {load && (
            <iframe
              src="/sunbird.html"
              title="Yash Gupta’s Sunbird portfolio"
              allowFullScreen
            />
          )}
          <div className="loop-tools">
            <button onClick={replay}>
              <RotateCcw />
              Replay Forma
            </button>
            <a href="/sunbird.html" target="_blank" rel="noreferrer">
              Full portfolio <ArrowUpRight />
            </a>
            <a href="mailto:yashguptaadfg@gmail.com">
              Email Yash <ArrowUpRight />
            </a>
          </div>
        </div>
      </div>
      <div ref={cover} className="loop-cover" aria-hidden="true">
        Forma
      </div>
    </div>
  );
}
