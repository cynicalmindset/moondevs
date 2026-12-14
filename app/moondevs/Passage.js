"use client";
import { useEffect, useRef } from "react";
export default function Passage({ inline, children }) {
  const track = useRef();
  useEffect(() => {
    if (!inline) return;
    const node = track.current,
      stage = node.firstElementChild,
      hero = stage.lastElementChild;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const clamp = (t) => Math.max(0, Math.min(1, t));
    const ease = (t) => clamp(t) ** 2 * (3 - 2 * clamp(t));
    let raf;
    function draw() {
      raf = 0;
      const box = node.getBoundingClientRect();
      const t = clamp(
        -box.top / Math.max(1, box.height - stage.offsetHeight * 2.15),
      );
      const reveal = ease((t - 0.63) / 0.33);
      const first = ease((t - 0.18) / 0.17);
      const second = ease((t - 0.26) / 0.16);
      const exit = ease((t - 0.56) / 0.16);
      stage.style.setProperty("--first", first);
      stage.style.setProperty("--second", second);
      stage.style.setProperty("--exit", exit);
      stage.style.setProperty("--open", reveal);
      hero.inert = !reduce.matches && t < 0.83;
    }
    function schedule() {
      if (!raf) raf = requestAnimationFrame(draw);
    }
    const observer = new ResizeObserver(schedule);
    observer.observe(document.body);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    reduce.addEventListener("change", schedule);
    draw();
    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      reduce.removeEventListener("change", schedule);
    };
  }, [inline]);
  if (!inline) return children;
  return (
    <div className="passage" ref={track}>
      <div className="stage">
        <div className="intertitle first">
          This is <em>not</em>
          <br />
          the end.
        </div>
        <div className="intertitle second">
          <span>Behind every release, a team</span>I redesigned
          <br />
          <em>The Moon Devs.</em>
        </div>
        {children}
      </div>
    </div>
  );
}
