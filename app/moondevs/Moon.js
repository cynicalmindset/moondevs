"use client";
import Finale from "../Finale";
import { useEffect, useRef } from "react";
import { ArrowDown, ArrowUpRight, Menu, X, ArrowUp } from "lucide-react";
import "@fontsource/instrument-serif/latin-400.css";
import "./moon.css";

const call = "https://forms.fillout.com/t/iNbFWaZ8Xzus";
const source = "https://www.themoondevs.com/industries";
const frames = [
  [0, 17, 32, 18],
  [2, 81, 24, 13],
  [6, 8, 65, 11],
  [5, 85, 67, 20],
  [1, 24, 85, 10],
  [8, 67, 84, 8],
  [4, 94, 39, 7],
  [3, 32, 14, 6],
  [7, 26, 58, 14],
  [10, -8, 10, 8],
  [11, 108, 90, 11],
  [12, 8, 88, 5],
];
const cases = [
  [
    "FlowForge",
    "Workflow automation",
    "An order arrives. A team gets notified. A spreadsheet updates. FlowForge connects those steps so nobody has to copy the same details twice.",
    2,
  ],
  [
    "Zypto",
    "Digital wallets",
    "A wallet for Base that puts digital assets within reach on a phone.",
    1,
  ],
  [
    "Drakula",
    "Social apps",
    "A social experience built around verifiable randomness. The software can prove that the outcome of a draw was fair.",
    3,
  ],
];
const outcomes = [
  [
    "StellaryAI",
    "“Reduction in technical debt while accelerating our AI trading algorithm deployment.”",
    "Asad Bangash",
    "Founder",
  ],
  [
    "Minimatch",
    "Minimatch reported sevenfold user growth for its smart wallet.",
    "Neil Skalli",
    "Founder",
  ],
  [
    "CommunityDAO",
    "Participation rose to 5.3 times its previous level after a change to how members vote.",
    "Sophia Chen",
    "Founder",
  ],
];
const clamp = (t) => Math.max(0, Math.min(1, t));
function ease(t) {
  t = clamp(t);
  return t * t * (3 - 2 * t);
}
function blend(a, b, t) {
  return a + (b - a) * t;
}
function Picture({ n, wide = false }) {
  return (
    <span
      className={wide ? "wide-photo" : "square-photo"}
      style={{
        backgroundPosition: wide
          ? (n % 2) * 100 + "% " + Math.floor(n / 2) * 100 + "%"
          : (n % 3) * 50 + "% " + Math.floor(n / 3) * 50 + "%",
      }}
    />
  );
}
function TitleFilm({ inline }) {
  const track = useRef();
  useEffect(() => {
    const root = track.current,
      stage = root.lastElementChild;
    const photos = Array.from(stage.querySelectorAll(".fragment")),
      media = matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0;
    function draw() {
      raf = 0;
      if (media.matches) {
        root.previousElementSibling.inert = false;
        root.previousElementSibling.style.opacity = 1;
        return;
      }
      const box = root.getBoundingClientRect(),
        height = stage.offsetHeight,
        w = stage.clientWidth;
      const lead = inline ? 2.3 : 0,
        range = box.height - height;
      const t = clamp(-box.top / Math.max(range, 1)) * (lead + 4.8) - lead;
      const mobile = w < 700 || height > w;
      const set = (k, v) => stage.style.setProperty("--" + k, v);
      set("close", ease((t + 1.93) / 0.47));
      set("credit", ease((t + 1.55) / 0.48) - ease((t + 0.87) / 0.45));
      set("paper", ease((t + 0.62) / 0.62));
      set("headline", 1 - ease((t - 0.32) / 0.8));
      set("ring", ease((t - 0.98) / 0.62) - ease((t - 2.28) / 0.58));
      set("reveal", ease((t - 3.48) / 0.72));
      set("float", clamp(t / 1.16));
      set("guide", 1 - ease((t - 0.1) / 0.5));
      const bar = root.previousElementSibling;
      bar.style.opacity = inline ? ease((t + 0.32) / 0.3) : 1;
      bar.inert = inline && t < -0.2;
      const converge = ease((t - 0.28) / 1.34),
        zoom = ease((t - 2.68) / 1.19);
      const cx = w / 2,
        cy = height / 2;
      photos.forEach((el, i) => {
        let [, startX, startY, size] = frames[i];
        if (mobile) {
          if (i === 8) {
            startX = 44;
            startY = 21;
            size = 13;
          }
          if (i === 3) {
            startX = 86;
            startY = 76;
            size = 14;
          }
          if (i === 0) {
            startY = 29;
            size = 14;
          }
          if (i === 5) startY = 88;
        }
        const theta = (i * Math.PI) / 6 + t * 0.88;
        const arcX = cx + Math.cos(theta) * w * (mobile ? 0.426 : 0.38);
        const arcY = cy + Math.sin(theta) * height * (mobile ? 0.32 : 0.365);
        const drift = Math.max(-0.5, Math.min(1.25, t)) * (i % 2 ? 1 : -1);
        let x = blend((startX * w) / 100 + drift * w * 0.08, arcX, converge);
        let y = blend(
          (startY * height) / 100 - drift * height * 0.23,
          arcY,
          converge,
        );
        const dim = blend(
          Math.min((w * (mobile ? 1.47 : 1) * size) / 100, height * 0.39),
          Math.min(w * (mobile ? 0.145 : 0.09), height * 0.14) *
            (i % 3 === 0 ? 0.72 : 1),
          converge,
        );
        let width = dim,
          h = dim * (i % 3 === 1 ? 1.18 : 0.8);
        if (i === 8) {
          x = blend(x, cx, ease((t - 2.58) / 0.72));
          y = blend(y, cy, ease((t - 2.58) / 0.72));
          width = blend(width, w + 4, zoom);
          h = blend(h, height + 4, zoom);
        } else {
          x += (x - cx) * zoom * 1.5;
          y += (y - cy) * zoom * 1.5;
          el.style.opacity = 1 - ease((t - 2.75) / 0.7);
        }
        el.style.width = width + "px";
        el.style.height = h + "px";
        el.style.transform =
          "translate3d(" + (x - width / 2) + "px," + (y - h / 2) + "px,0)";
      });
    }
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(draw);
    };
    const observer = new ResizeObserver(schedule);
    observer.observe(document.body);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    media.addEventListener("change", schedule);
    draw();
    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      media.removeEventListener("change", schedule);
    };
  }, [inline]);
  return (
    <div ref={track} className={"md-track " + (inline ? "with-intro" : "")}>
      <div id="moon-start" aria-hidden="true" />
      <div className="md-stage">
        {inline && (
          <>
            <div className="md-first">
              This is <em>not</em>
              <br />
              the end.
            </div>
            <div className="md-second">
              I redesigned
              <br />
              <em>The Moon Devs.</em>
            </div>
          </>
        )}
        <div className="paper">
          <h1>
            THE
            <br />
            <em>MOON</em>
            <br />
            DEVS
          </h1>
          <div className="md-guide">
            Scroll to explore
            <ArrowDown />
          </div>
          <div className="question">
            What should we
            <br />
            build <em>first?</em>
          </div>
          {frames.map(([n], i) => (
            <div
              key={i}
              className={"fragment " + (i === 8 ? "expand" : "")}
              aria-hidden="true"
            >
              <Picture n={n % 10} wide={n >= 10} />
            </div>
          ))}
          <div className="md-statement">
            <code>01 / The studio</code>
            <h2>
              Start with the person
              <br />
              who needs it <em>most.</em>
            </h2>
            <p>
              We work with founders to turn a rough idea into a first release.
              We start by finding one problem worth solving, then build a
              version people can try.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
export default function Moon({ inline = false }) {
  const menu = useRef();
  return (
    <>
      <div className="moon-site" id="moon">
        <div className="md-bar">
          <a href={inline ? "#forma" : "/"}>← Forma</a>
          <a className="md-logo" href="#moon-start" aria-label="The Moon Devs">
            <span />
            MD
          </a>
          <button
            aria-label="Open navigation"
            onClick={() => menu.current.showModal()}
          >
            Menu <Menu />
          </button>
        </div>
        <TitleFilm inline={inline} />
        <div className="md-projects" id="work">
          <div className="md-head">
            <code>02 / Selected projects</code>
            <h2>
              Out in the <em>world.</em>
            </h2>
          </div>
          {cases.map(([title, tag, copy, n], i) => (
            <article key={title}>
              <div className="case-image">
                <Picture n={n} wide />
              </div>
              <div className="case-text">
                <code>
                  0{i + 1} &nbsp; / &nbsp; {tag}
                </code>
                <h3>{title}</h3>
                <p>{copy}</p>
              </div>
            </article>
          ))}
        </div>
        <div id="feedback" className="md-results">
          <div className="md-head">
            <code>03 / Client feedback</code>
            <h2>
              After <em>launch.</em>
            </h2>
          </div>
          {outcomes.map(([name, text, who, role], i) => (
            <article key={name}>
              <strong>
                {name}
                {i > 0 && (
                  <span className="metric">
                    <svg viewBox="0 0 120 120" aria-hidden="true">
                      <circle cx="60" cy="60" r="54" pathLength="1" />
                    </svg>
                    {i === 1 ? "7\u00d7" : "5.3\u00d7"}
                  </span>
                )}
              </strong>
              <div>
                <blockquote>{text}</blockquote>
                <code>
                  {who} · {role}
                </code>
              </div>
            </article>
          ))}
          <a href={source}>
            Studio results <ArrowUpRight />
          </a>
        </div>
        <div className="md-end">
          <code>04 / Contact</code>
          <a href={call}>
            Bring an <em>idea.</em>
            <ArrowUpRight />
          </a>
          <div>
            <a href="https://www.themoondevs.com/pricing">Pricing ↗</a>
            <code>Independent redesign · AI imagery</code>
            <a href="#moon-start">
              Back to top <ArrowUp />
            </a>
          </div>
        </div>
        <dialog ref={menu} className="md-menu">
          <button
            aria-label="Close navigation"
            onClick={() => menu.current.close()}
          >
            <X />
          </button>
          {[
            ["Studio", "#moon-start"],
            ["Projects", "#work"],
            ["Client feedback", "#feedback"],
            ["Book a call", call],
            ["Why hire me?", "#hire"],
            ["Forma", inline ? "#forma" : "/"],
          ].map(([name, url]) => (
            <a href={url} key={name} onClick={() => menu.current.close()}>
              {name}
              <ArrowUpRight />
            </a>
          ))}
        </dialog>
      </div>
      <Finale inline={inline} />
    </>
  );
}
