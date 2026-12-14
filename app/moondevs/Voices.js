import { useState, useRef } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import "./voices.css";
const notes = [
  [
    "StellaryAI",
    "Asad Bangash",
    "Founder",
    "“Reduction in technical debt while accelerating our AI trading algorithm deployment.”",
    "AI engineering",
    "#edff3c",
  ],
  [
    "Minimatch",
    "Neil Skalli",
    "Founder",
    "Minimatch reported sevenfold user growth for its smart wallet.",
    "Smart wallets",
    "#ffac78",
  ],
  [
    "CommunityDAO",
    "Sophia Chen",
    "Founder",
    "Participation rose to 5.3 times its previous level after a change to how members vote.",
    "Governance",
    "#c6b3ff",
  ],
];
export default function Voices() {
  const [active, setActive] = useState(0),
    rail = useRef();
  function move(step) {
    const index = (active + step + notes.length) % notes.length;
    rail.current.children[index].scrollIntoView({
      block: "nearest",
      inline: "center",
    });
    setActive(index);
  }
  return (
    <div className="clients" id="feedback">
      <div>
        <code>02 / Client feedback</code>
        <button aria-label="Previous client" onClick={() => move(-1)}>
          <ArrowLeft />
        </button>
        <button aria-label="Next client" onClick={() => move(1)}>
          <ArrowRight />
        </button>
      </div>
      <h2>
        After <em>launch.</em>
      </h2>
      <div
        className="client-rail"
        ref={rail}
        onScroll={(e) => {
          const el = e.currentTarget;
          if (el.scrollWidth > el.clientWidth + 1)
            setActive(
              Math.round(
                (el.scrollLeft / (el.scrollWidth - el.clientWidth)) * 2,
              ),
            );
        }}
      >
        {notes.map(([company, name, role, text, tag, color], index) => (
          <article
            key={company}
            style={{ "--tone": color }}
            data-active={index === active}
          >
            <code>{tag}</code>
            <strong>{company}</strong>
            <blockquote>{text}</blockquote>
            <div>
              <span>
                {name
                  .split(" ")
                  .map((x) => x[0])
                  .join("")}
              </span>
              {name}
              <small>{role}</small>
            </div>
          </article>
        ))}
      </div>
      <a href="https://www.themoondevs.com/industries">
        Results published by The Moon Devs ?
      </a>
    </div>
  );
}
export function Splash() {
  return (
    <div className="dot-splash" aria-hidden="true">
      <svg viewBox="-100 -100 200 200">
        {Array.from({ length: 625 }, (_, i) => {
          const x = (i % 25) * 8 - 96,
            y = Math.floor(i / 25) * 8 - 96;
          const active =
            Math.hypot(x, y) < 89 && Math.hypot(x - 33, y + 24) > 71;
          return (
            <circle
              key={i}
              cx={x}
              cy={y}
              r={active ? 3.2 : 1.35}
              fill={active ? "#efff39" : "#555"}
              style={{ animationDelay: Math.hypot(x, y) * 0.006 + "s" }}
            />
          );
        })}
      </svg>
      <code>Inside the studio</code>
      <strong>
        moon<span>devs</span>✳
      </strong>
    </div>
  );
}
