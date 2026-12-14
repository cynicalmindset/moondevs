import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, MoveHorizontal } from "lucide-react";
import "@fontsource/instrument-serif/latin-400.css";
import "./theatre.css";

const mod = (n, len) => ((n % len) + len) % len;
export default function Theatre({ rows, open }) {
  const [selected, pick] = useState(0);
  const index = mod(selected, rows.length);
  const choose = (n) => pick(mod(n, rows.length));
  const canvas = useRef(),
    latest = useRef();
  const r = rows[index];

  useEffect(() => {
    latest.current = { index, choose, open };
  }, [index, choose, open]);
  useEffect(() => {
    const el = canvas.current,
      ctx = el.getContext("2d"),
      len = rows.length;
    let raf,
      down,
      hits = [],
      x = index,
      goal = index,
      hover = -1,
      unit,
      tilt = 0,
      target = 0,
      last = performance.now();
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let intro = reduce ? 0 : 1;
    const images = new Map();
    function request() {
      if (!raf) raf = requestAnimationFrame(render);
    }
    for (const item of rows) {
      const src = typeof item.art === "number" ? "/art.png" : item.art;
      if (!images.has(src)) {
        const img = new Image();
        img.onload = request;
        img.src = src;
        images.set(src, img);
      }
    }
    function resize() {
      const d = Math.min(devicePixelRatio, 2);
      el.width = el.clientWidth * d;
      el.height = el.clientHeight * d;
      request();
    }
    function render(now) {
      raf = 0;
      const dt = Math.min(45, now - last);
      last = now;
      if (!down) {
        goal +=
          mod(latest.current.index - goal + Math.floor(len / 2), len) -
          Math.floor(len / 2);
        x += (goal - x) * (reduce ? 1 : 1 - Math.exp(-dt / 125));
      }
      tilt += (target - tilt) * (1 - Math.exp(-dt / 180));
      intro *= Math.exp(-dt / 245);
      const w = el.width,
        h = el.height,
        mobile = w < h;
      const R =
        Math.max(0.59 * w, Math.min(0.8 * w, h * 1.03)) * (1 - 0.12 * intro);
      const angle = Math.min(
        1.09,
        Math.max(0.48, Math.min(0.72, (h * 0.76) / R)) + (mobile ? 0.34 : 0),
      );
      unit = (R * angle * el.clientWidth) / w;
      const H = Math.min(h * 0.43, R * angle * 0.63);
      const mid =
        h * (mobile ? 0.36 : 0.398) + tilt * h * 0.02 + intro * h * 0.14;
      const X = (u) => w / 2 + R * Math.sin(u);
      const Y = (u, v) =>
        mid +
        H *
          (1.32 * Math.sin(v * 0.74) * Math.cos(u * 0.64) +
            0.54 * (1 - Math.cos(u)));
      ctx.clearRect(0, 0, w, h);
      hits = [];
      const phase = x + intro * 0.64;
      // Draw latitude lines and the curved contact sheet in the same projection.
      ctx.strokeStyle = "#ffffff28";
      ctx.lineWidth = w / 1300;
      for (let v = -2; v <= 2; v += 0.25) {
        ctx.beginPath();
        for (let j = -150; j <= 150; j++) ctx.lineTo(X(j / 100), Y(j / 100, v));
        ctx.stroke();
      }
      for (let j = -16; j <= 16; j++) {
        const u = (j / 4 - (phase % 1)) * angle;
        if (Math.abs(u) > 1.5) continue;
        ctx.beginPath();
        ctx.moveTo(X(u), Y(u, -2));
        ctx.lineTo(X(u), Y(u, 2));
        ctx.stroke();
      }
      for (let row = -1; row <= 1; row++) {
        for (
          let col = Math.round(phase) - 3;
          col <= Math.round(phase) + 3;
          col++
        ) {
          const center = (col - phase + row * 0.32) * angle;
          const left = Math.max(-1.49, center - angle * 0.48),
            right = Math.min(1.49, center + angle * 0.48);
          if (right <= left || X(right) < 0 || X(left) > w) continue;
          const i = mod(col + row * 3, len),
            art = rows[i].art,
            sheet = typeof art === "number";
          const img = images.get(sheet ? "/art.png" : art);
          if (!img?.naturalWidth) continue;
          const iw = img.naturalWidth / (sheet ? 3 : 1),
            ih = img.naturalHeight / (sheet ? 3 : 1);
          const ox = sheet ? (art % 3) * iw : 0,
            oy = sheet ? Math.floor(art / 3) * ih : 0;
          const upper = row * 1.06 - 0.485,
            lower = row * 1.06 + 0.485;
          const focus = Math.max(0, 1 - Math.abs(center) / angle);
          ctx.globalAlpha = Math.min(
            1,
            (row ? 0.65 : 0.82 + focus * 0.18) + (hover === i ? 0.18 : 0),
          );
          const count = Math.ceil((X(right) - X(left)) / 2);
          for (let j = 0; j < count; j++) {
            const u = left + ((right - left) * j) / count,
              next = u + (right - left) / count;
            const sx = (u - center) / (0.96 * angle) + 0.5;
            const top = Y(u, upper),
              bottom = Y(u, lower);
            if (Math.round(X(next)) === Math.round(X(u))) continue;
            ctx.drawImage(
              img,
              ox + 2 + sx * (iw - 4),
              oy + 2,
              ((next - u) / (0.96 * angle)) * (iw - 4),
              ih - 4,
              Math.round(X(u)),
              top,
              Math.round(X(next)) - Math.round(X(u)),
              bottom - top,
            );
          }
          hits.push({
            i,
            left: X(left),
            right: X(right),
            upper,
            lower,
            Y,
            R,
            w,
          });
        }
      }
      ctx.globalAlpha = 1;
      if (
        intro > 0.001 ||
        (Math.abs(x - goal) > 0.0002 && !down) ||
        Math.abs(tilt - target) > 0.002
      )
        request();
    }
    function hit(e) {
      const box = el.getBoundingClientRect(),
        px = ((e.clientX - box.left) * el.width) / box.width,
        py = ((e.clientY - box.top) * el.height) / box.height;
      return (
        hits.find((t) => {
          if (px < t.left || px > t.right) return false;
          const u = Math.asin((px - t.w / 2) / t.R);
          return py > t.Y(u, t.upper) && py < t.Y(u, t.lower);
        })?.i ?? -1
      );
    }
    el.onpointerdown = (e) => {
      down = [e.clientX, x, e.clientY];
      el.setPointerCapture(e.pointerId);
    };
    el.onpointermove = (e) => {
      if (down) {
        x = down[1] + (down[0] - e.clientX) / unit;
      } else {
        hover = hit(e);
        target = reduce ? 0 : e.clientY / innerHeight - 0.5;
      }
      request();
    };
    el.onpointerleave = () => {
      hover = -1;
      target = 0;
      request();
    };
    el.onpointerup = (e) => {
      if (!down) return;
      const dx = down[0] - e.clientX,
        dy = down[2] - e.clientY;
      const distance = dx / unit;
      down = null;
      if (Math.abs(dx) > Math.max(8, Math.abs(dy))) {
        const steps = Math.round(distance * 1.45);
        if (steps) latest.current.choose(latest.current.index + steps);
      } else if (Math.hypot(dx, dy) < 6 && hit(e) === latest.current.index) {
        latest.current.open(rows[latest.current.index]);
      }
      request();
    };
    el.onpointercancel = () => {
      down = null;
      request();
    };
    const keyboard = (e) => {
      if (document.querySelector("dialog[open]")) return;
      if (e.key === "ArrowRight" || e.key === "ArrowLeft")
        latest.current.choose(
          latest.current.index + (e.key === "ArrowRight" ? 1 : -1),
        );
    };

    const observer = new ResizeObserver(resize);
    observer.observe(el);
    el.addEventListener("keydown", keyboard);
    el.redraw = request;
    return () => {
      observer.disconnect();
      cancelAnimationFrame(raf);
      el.removeEventListener("keydown", keyboard);
      images.forEach((img) => (img.onload = null));
    };
  }, [rows]);
  useEffect(() => {
    canvas.current.redraw?.();
  }, [index]);
  return (
    <div className="theatre">
      <canvas
        ref={canvas}
        tabIndex={0}
        aria-label="Drag the film wall or use the arrow keys to browse releases"
      />
      <div className="shade" />
      <div className="topline">
        <span>
          <i />
          Release reel
        </span>
        <a href="#releases">Scroll to explore &darr;</a>
      </div>
      <div className="caption feature" key={r.id}>
        <div className="meta">
          {r.city} &nbsp; / &nbsp;{" "}
          {new Date(r.date + "T12:00").toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
          })}{" "}
          &nbsp; / &nbsp; {r.type}
        </div>
        <h2
          style={{ maxWidth: "94%", whiteSpace: "normal", overflow: "visible" }}
        >
          <button
            style={{
              fontSize:
                r.title.length > 13 ? "min(10vw,10vh,100px)" : undefined,
            }}
            onClick={() => open(r)}
          >
            {r.title}
            <ArrowUpRight />
          </button>
        </h2>
        <div className="state">
          <i />
          {r.status}
        </div>
      </div>
      <div className="controls">
        <span>
          <MoveHorizontal /> Drag to explore
        </span>
        <div>
          <code>
            {String(index + 1).padStart(2, "0")}{" "}
            <span>/ {String(rows.length).padStart(2, "0")}</span>
          </code>
        </div>
        <button onClick={() => open(r)}>
          View release <ArrowUpRight />
        </button>
      </div>
    </div>
  );
}
