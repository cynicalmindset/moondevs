"use client";

import Theatre from "./Theatre";
import Moon from "./moondevs/Moon";
import "./sequence.css";

import "./schedule.css";
const cities = Object.fromEntries(
  [
    "Tokyo",
    "Reykjavik",
    "London",
    "Mumbai",
    "Seoul",
    "Los Angeles",
    "Sydney",
    "Cairo",
    "Bangkok",
    "Paris",
    "Berlin",
    "Cannes",
    "Toronto",
    "New York",
    "Mexico City",
    "Venice",
    "Lagos",
    "Nairobi",
    "Cape Town",
    "São Paulo",
    "Dubai",
    "Delhi",
    "Singapore",
    "Beijing",
    "Melbourne",
    "Rome",
    "Austin",
    "Vancouver",
    "Madrid",
    "Kolkata",
    "Busan",
  ].map((c) => [c, true]),
);

import { useEffect, useRef, useState } from "react";
import {
  CalendarDays,
  Layers,
  Plus,
  Search,
  SlidersHorizontal,
  LayoutGrid,
  List,
  Film,
  Music2,
  ArrowUpRight,
  X,
  ChevronLeft,
  ChevronRight,
  Trash2,
} from "lucide-react";
const types = [
  "Short film",
  "Single",
  "Music video",
  "EP",
  "Album",
  "Feature film",
];
const states = ["Scheduled", "In production", "In review", "Released", "Draft"];
const iso = (d) =>
  [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
const date = (s) => new Date(s + "T12:00");
const month = (d) => iso(d).slice(0, 7);
const key = "forma-v1";
function seed() {
  return [
    "Crimson Hour",
    "The Quiet North",
    "Afterglow",
    "Somewhere Else",
    "Blue Static",
    "Last Light",
    "Undertow",
    "Dust & Silk",
    "In Motion",
  ].map((title, i) => {
    const d = new Date();
    d.setDate(d.getDate() + [2, 6, 10, 15, 22, 30, -2, -10, -21][i]);
    return {
      id: i + 1,
      title,
      art: i,
      date: iso(d),
      type: types[[2, 0, 1, 0, 3, 2, 1, 0, 2][i]],
      status: states[[0, 2, 1, 1, 0, 4, 3, 3, 3][i]],
    };
  });
}
function Art({ art }) {
  return (
    <span
      className="art"
      style={
        typeof art === "number"
          ? {
              backgroundPosition:
                (art % 3) * 50 + "% " + Math.floor(art / 3) * 50 + "%",
            }
          : { backgroundImage: "url(" + art + ")", backgroundSize: "cover" }
      }
    />
  );
}
function Status({ value }) {
  return (
    <span className="badge">
      <i
        style={{
          background: ["#bef698", "#ffc26c", "#bea4ff", "#7cd6ff", "#ccc"][
            states.indexOf(value)
          ],
        }}
      />
      {value}
    </span>
  );
}
export default function Home() {
  const [data, set] = useState([]),
    [today, day] = useState(""),
    [chapter, selectChapter] = useState("releases"),
    [mo, M] = useState(""),
    [list, L] = useState(false),
    [tab, T] = useState(0),
    [q, Q] = useState(""),
    [search, S] = useState(false),
    [filter, F] = useState(false),
    [type, Y] = useState(""),
    [status, B] = useState(""),
    [edit, E] = useState(null),
    [error, err] = useState(""),
    [sort, O] = useState("Default");
  const dialog = useRef();
  useEffect(() => {
    function tick() {
      day(iso(new Date()));
    }
    tick();
    M(month(new Date()));
    try {
      const rows = JSON.parse(localStorage.getItem(key)) || seed();
      set(
        rows.map((r, i) => ({
          ...r,
          city: r.city || Object.keys(cities)[(r.id - 1) % 9] || "Tokyo",
        })),
      );
      localStorage.setItem(key, JSON.stringify(rows));
    } catch {
      err("Browser storage unavailable");
    }
    function close(e) {
      if (!e.target.closest("[data-panel]")) F(false);
    }
    document.addEventListener("pointerdown", close);
    const timer = setInterval(tick, 60000);
    return () => {
      clearInterval(timer);
      document.removeEventListener("pointerdown", close);
    };
  }, []);
  function open(row) {
    E(row);
    dialog.current.showModal();
  }
  function save(rows) {
    try {
      localStorage.setItem(key, JSON.stringify(rows));
    } catch {
      err("Storage full or blocked. Try a smaller cover.");
      return;
    }
    set(rows);
    err("");
    dialog.current.close();
  }
  function add(d = today) {
    open({
      title: "",
      date: d,
      type: types[0],
      city: "Tokyo",
      status: "Draft",
      art: data.length % 9,
    });
  }
  const group = (r, t) => !t || (t === 1 ? r.date >= today : r.date < today);
  const rows = data
    .filter(
      (r) =>
        group(r, tab) &&
        (!type || type === r.type) &&
        (!status || status === r.status) &&
        r.title.toLowerCase().includes(q.trim().toLowerCase()),
    )
    .sort((a, b) => {
      let diff = a.date.localeCompare(b.date);
      if (sort !== "Default") return sort === "Newest first" ? -diff : diff;
      return a.date < today !== b.date < today
        ? a.date < today
          ? 1
          : -1
        : a.date < today
          ? -diff
          : diff;
    });
  const monthRows = rows
    .filter((r) => r.date.startsWith(mo))
    .sort((a, b) => a.date.localeCompare(b.date));
  const start = date(mo + "-01");
  function shift(n) {
    start.setMonth(start.getMonth() + n);
    M(month(start));
  }
  function reset() {
    Q("");
    Y("");
    B("");
    O("Default");
    T(0);
    F(false);
  }
  useEffect(() => {
    const list = document.getElementById("releases"),
      schedule = document.getElementById("calendar");
    function update() {
      const edge = innerHeight * 0.32;
      selectChapter(
        schedule.getBoundingClientRect().top < edge
          ? "calendar"
          : list.getBoundingClientRect().top < edge ||
              !document.querySelector(".theatre")
            ? "releases"
            : "explore",
      );
    }
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [data.length]);
  function jump(id) {
    document.getElementById(id).scrollIntoView();
  }
  function upload(file) {
    if (!file) return;
    const img = new Image();
    img.onload = () => {
      const c = document.createElement("canvas");
      c.width = 900;
      c.height = 600;
      const scale = Math.max(900 / img.width, 600 / img.height);
      const w = img.width * scale,
        h = img.height * scale;
      c.getContext("2d").drawImage(img, (900 - w) / 2, (600 - h) / 2, w, h);
      URL.revokeObjectURL(img.src);
      E((v) => v && { ...v, art: c.toDataURL("image/jpeg", 0.8) });
    };
    img.onerror = () => err("Choose a valid image");
    img.src = URL.createObjectURL(file);
  }
  return (
    <>
      <div id="forma">
        <header>
          <strong>
            <b />
            Forma
          </strong>
          <nav>
            {data.length > 0 && (
              <button
                className={chapter === "explore" ? "on" : ""}
                onClick={() => jump("forma")}
              >
                <Film /> Explore
              </button>
            )}
            {["Releases", "Calendar"].map((n, i) => (
              <button
                key={n}
                className={chapter === n.toLowerCase() ? "on" : ""}
                onClick={() => {
                  jump(n.toLowerCase());
                }}
              >
                {i ? <CalendarDays /> : <Layers />}
                {n}
              </button>
            ))}
          </nav>
          <button className="primary" onClick={() => add()}>
            <Plus />
            New release
          </button>
        </header>
        {data.length > 0 && (
          <Theatre key={data[0].id} rows={data} open={open} />
        )}
        <main className="chapters">
          {[false, true].map((cal) => (
            <div
              key={String(cal)}
              id={cal ? "calendar" : "releases"}
              className={cal ? "schedule" : "catalog"}
            >
              {cal && mo ? (
                <>
                  {" "}
                  <div className="marquee" key={mo}>
                    {monthRows.length > 0 && <Art art={monthRows[0].art} />}
                    <div>
                      <span>
                        Release calendar &nbsp; / &nbsp; {monthRows.length}{" "}
                        {monthRows.length === 1 ? "release" : "releases"}
                      </span>
                      <h1>
                        {start.toLocaleDateString("en-US", { month: "long" })}{" "}
                        <em>{start.getFullYear()}</em>
                      </h1>
                    </div>
                    <div className="months">
                      <button
                        aria-label="Previous month"
                        onClick={() => shift(-1)}
                      >
                        <ChevronLeft />
                      </button>
                      <button onClick={() => M(today.slice(0, 7))}>
                        Today
                      </button>
                      <button aria-label="Next month" onClick={() => shift(1)}>
                        <ChevronRight />
                      </button>
                    </div>
                  </div>
                </>
              ) : (
                <section>
                  <h1>
                    Release <em>{cal ? "calendar" : "tracker"}</em>
                  </h1>
                  <div className="stats">
                    {["Upcoming", "Past releases"].map((n, i) => (
                      <button key={n} onClick={() => T(i + 1)}>
                        <i />
                        {data.filter((r) => group(r, i + 1)).length}{" "}
                        {n.toLowerCase()}
                      </button>
                    ))}
                  </div>
                </section>
              )}
              <div className="tools">
                <div className="tabs">
                  {["All releases", "Upcoming", "Past"].map((n, i) => (
                    <button
                      className={tab === i ? "active" : ""}
                      key={n}
                      onClick={() => T(i)}
                    >
                      {n}
                    </button>
                  ))}
                </div>
                <div className="actions">
                  <button
                    aria-label="Search"
                    className={
                      q || search === (cal ? "calendar" : "releases")
                        ? "on"
                        : ""
                    }
                    onClick={() => {
                      S(
                        search === (cal ? "calendar" : "releases")
                          ? false
                          : cal
                            ? "calendar"
                            : "releases",
                      );
                      Q("");
                    }}
                  >
                    <Search />
                  </button>
                  <div data-panel="">
                    <button
                      className={
                        type ||
                        status ||
                        filter === (cal ? "calendar" : "releases") ||
                        sort !== "Default"
                          ? "on"
                          : ""
                      }
                      onClick={() =>
                        F(
                          filter === (cal ? "calendar" : "releases")
                            ? false
                            : cal
                              ? "calendar"
                              : "releases",
                        )
                      }
                      aria-label="Filters"
                    >
                      <SlidersHorizontal />
                      <span>Filters</span>
                    </button>
                    {filter === (cal ? "calendar" : "releases") && (
                      <aside>
                        {[
                          ["Format", types, type, Y],
                          ["Status", states, status, B],
                          ...(cal
                            ? []
                            : [
                                [
                                  "Sort",
                                  ["Default", "Newest first", "Oldest first"],
                                  sort,
                                  O,
                                ],
                              ]),
                        ].map(([name, values, v, change]) => (
                          <label key={name}>
                            {name}
                            <select
                              value={v}
                              onChange={(e) => change(e.target.value)}
                            >
                              {name !== "Sort" && <option value="">All</option>}
                              {values.map((o) => (
                                <option key={o}>{o}</option>
                              ))}
                            </select>
                          </label>
                        ))}
                        <button onClick={reset}>Reset filters</button>
                      </aside>
                    )}
                  </div>
                  {!cal && (
                    <nav>
                      <button
                        aria-label="Grid"
                        className={!list ? "on" : ""}
                        onClick={() => L(false)}
                      >
                        <LayoutGrid />
                      </button>
                      <button
                        aria-label="List"
                        className={list ? "on" : ""}
                        onClick={() => L(true)}
                      >
                        <List />
                      </button>
                    </nav>
                  )}
                </div>
              </div>
              {search === (cal ? "calendar" : "releases") && (
                <input
                  autoFocus
                  placeholder="Search releases"
                  value={q}
                  onChange={(e) => Q(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Escape") {
                      Q("");
                      S(false);
                    }
                  }}
                />
              )}
              {error && !edit && error}
              {cal && mo ? (
                <>
                  <div key={mo} className="dates">
                    {"Sun Mon Tue Wed Thu Fri Sat".split(" ").map((day) => (
                      <span key={day}>{day}</span>
                    ))}
                    {Array.from(
                      {
                        length:
                          start.getDay() +
                          new Date(
                            start.getFullYear(),
                            start.getMonth() + 1,
                            0,
                          ).getDate(),
                      },
                      (_, i) => {
                        const n = i - start.getDay() + 1,
                          d = mo + "-" + String(n).padStart(2, "0"),
                          events = monthRows.filter((r) => r.date === d);
                        return n <= 0 ? (
                          <div key={i} />
                        ) : (
                          <article
                            key={d}
                            className={
                              (today === d ? "now " : "") +
                              (events.length ? "booked" : "")
                            }
                            style={{ animationDelay: i * 9 + "ms" }}
                          >
                            <button
                              aria-label={"Add release on " + d}
                              className="day"
                              onClick={() => add(d)}
                            >
                              {n}
                              <Plus />
                            </button>
                            {events.map((r) => (
                              <button
                                className="show"

                                aria-label={r.title}
                                key={r.id}
                                onClick={() => open(r)}
                              >
                                <Art art={r.art} />
                                <strong>{r.title}</strong>
                              </button>
                            ))}
                          </article>
                        );
                      },
                    )}
                  </div>
                  <div className="agenda">
                    {monthRows.map((r) => (
                      <button key={r.id} onClick={() => open(r)}>
                        <time>{r.date.slice(-2)}</time>
                        <span className="thumb">
                          <Art art={r.art} />
                        </span>
                        <span>
                          {r.title}
                          <small>
                            {r.city} &middot; {r.type}
                          </small>
                        </span>
                        <Status value={r.status} />
                      </button>
                    ))}
                  </div>
                  {!monthRows.length && rows.length > 0 && (
                    <footer>No matching releases this month</footer>
                  )}
                </>
              ) : (
                <div className={list ? "grid list" : "grid"}>
                  {rows.map((r, i) => {
                    const Icon = ["Single", "Album", "EP"].includes(r.type)
                      ? Music2
                      : Film;
                    return (
                      <button
                        className="card"
                        key={r.id}
                        style={{ animationDelay: Math.min(i, 8) * 55 + "ms" }}
                        onClick={() => open(r)}
                      >
                        <div className="image">
                          <Art art={r.art} />
                        </div>
                        <Status value={r.status} />
                        <div className="copy">
                          <strong>{r.title}</strong>
                          <small>
                            <Icon />
                            {r.type}
                            <u />
                            {date(r.date).toLocaleDateString("en-US", {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            })}
                          </small>
                        </div>
                        <span className="arrow">
                          <ArrowUpRight />
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
              {!rows.length && today && (
                <footer>
                  No releases found
                  <button onClick={reset}>Clear filters</button>
                </footer>
              )}
            </div>
          ))}
        </main>
        <div className="keep-going">
          Keep scrolling <span>&darr;</span>
        </div>
      </div>
      <Moon inline />
      <dialog
        ref={dialog}
        onClose={() => {
          E(null);
          err("");
        }}
      >
        {edit && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const r = {
                ...edit,
                title: edit.title.trim(),
                id: edit.id || Date.now(),
              };
              save(
                edit.id
                  ? data.map((x) => (x.id === r.id ? r : x))
                  : [r, ...data],
              );
              if (!edit.id) {
                reset();
                M(r.date.slice(0, 7));
              }
            }}
          >
            <footer>
              {edit.id ? "Edit" : "New"} release
              <button
                type="button"
                aria-label="Close"
                onClick={() => dialog.current.close()}
              >
                <X />
              </button>
            </footer>
            <label className="cover">
              <Art art={edit.art} />
              <span>Change cover</span>
              <input
                hidden
                type="file"
                accept="image/*"
                onChange={(e) => upload(e.target.files[0])}
              />
            </label>
            {["title", "date", "city", "type", "status"].map((k) => {
              const props = {
                value: edit[k],
                onChange: (e) => E({ ...edit, [k]: e.target.value }),
              };
              return (
                <label key={k}>
                  {k}
                  {k === "title" || k === "date" ? (
                    <input
                      {...props}
                      required
                      type={k === "date" ? "date" : "text"}
                      maxLength={80}
                      pattern={k === "title" ? ".*\\S.*" : undefined}
                    />
                  ) : (
                    <select {...props}>
                      {(k === "city"
                        ? Object.keys(cities).sort()
                        : k === "type"
                          ? types
                          : states
                      ).map((o) => (
                        <option key={o}>{o}</option>
                      ))}
                    </select>
                  )}
                </label>
              );
            })}
            {error}
            <footer>
              {edit.id && (
                <button
                  type="button"
                  onClick={() =>
                    confirm("Delete this release?") &&
                    save(data.filter((r) => r.id !== edit.id))
                  }
                >
                  <Trash2 />
                  Delete
                </button>
              )}
              <button className="primary">
                {edit.id ? "Save changes" : "Create release"}
              </button>
            </footer>
          </form>
        )}
      </dialog>
    </>
  );
}
