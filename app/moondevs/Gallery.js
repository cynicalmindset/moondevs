import { useRef, useEffect } from "react";
export default function Gallery() {
  const ref = useRef();
  useEffect(() => {
    const el = ref.current,
      reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let current = 0,
      grab = null,
      raf;
    function draw() {
      raf = 0;
      const rect = el.getBoundingClientRect(),
        spin =
          current +
          (reduce ? 0 : ((innerHeight * 0.5 - rect.top) / rect.height) * 1.7);
      const w = rect.width,
        h = rect.height;
      Array.from(el.firstElementChild.children).forEach((card, i) => {
        const a = (i * Math.PI) / 6 + spin,
          z = Math.cos(a),
          x = Math.sin(a);
        const scale = 0.79 + 0.25 * z;
        card.style.transform =
          "translate(-50%,-50%) translate(" +
          x * w * 0.442 +
          "px," +
          (z * h * 0.31 - x * h * 0.14) +
          "px) perspective(750px) rotateY(" +
          -x * 60 +
          "deg) rotateZ(" +
          x * 4 +
          "deg) scale(" +
          scale +
          ")";
        card.style.opacity = 0.7 + z * 0.27;
        card.style.zIndex = Math.round(10 + z * 9);
      });
    }
    function go() {
      if (!raf) raf = requestAnimationFrame(draw);
    }
    el.onpointerdown = (e) => {
      if (e.target.closest("a")) return;
      grab = [e.clientX, current];
      el.setPointerCapture(e.pointerId);
    };
    el.onpointermove = (e) => {
      if (grab) {
        current = grab[1] + ((e.clientX - grab[0]) * 4) / el.clientWidth;
        go();
      }
    };
    el.onlostpointercapture = () => (grab = null);
    el.onkeydown = (e) => {
      if (["ArrowLeft", "ArrowRight"].includes(e.key)) {
        current += e.key === "ArrowLeft" ? -0.25 : 0.25;
        go();
      }
    };
    window.addEventListener("scroll", go, { passive: true });
    window.addEventListener("resize", go);
    go();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", go);
      window.removeEventListener("resize", go);
    };
  }, []);
  return (
    <div
      className="studio-orbit"
      id="studio"
      ref={ref}
      tabIndex={0}
      aria-label="Studio gallery. Drag or use left and right arrows."
    >
      <div aria-hidden="true">
        {[0, 3, 5, 4, 2, 7, 1, 8, 6, 0, 3, 2].map((n, i) => (
          <div key={i}>
            <span
              className="snap"
              style={{
                backgroundPosition:
                  (n % 3) * 50 + "% " + Math.floor(n / 3) * 50 + "%",
              }}
            />
          </div>
        ))}
      </div>
      <h2>
        WE BUILD <em>for</em>
        <br />
        LAUNCH DAY.
      </h2>
      <a href="#work">Drag to rotate · Scroll for work ↓</a>
    </div>
  );
}
