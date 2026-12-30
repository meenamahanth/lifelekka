import { Speaker, SoundProvider } from "./Guidance";
import {
  useLanguage,
  LanguageSwitch,
  LanguageProvider,
  DateField,
} from "./language";
import React, { useState, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  LayoutGrid,
  BookOpen,
  Wallet,
  Route,
  ChartNoAxesColumn,
  Plus,
  ArrowRight,
  ArrowRightLeft,
  Landmark,
  Pencil,
  ShoppingBasket,
  Coffee,
  Fuel,
  ShoppingBag,
  Zap,
  House,
  HeartPulse,
  Ellipsis,
  X,
  Mic,
  Trash2,
  Download,
  ChevronLeft,
  ChevronRight,
  ArrowUpRight,
  Settings,
  HardDrive,
  Undo2,
  Check,
  Eye,
  EyeOff,
  CalendarDays,
} from "lucide-react";
import {
  parseLandmark,
  initial,
  dateKey,
  balance,
  spent,
  money,
  parseMoney,
  categories,
  reverseRoute,
  type Entry,
  type State,
  type Trip,
  type Point,
} from "./model";
import { Hills, Sketch } from "./Art";
import "./style.css";
import { Cloud, type AccountStore } from "./Cloud";

const key = "lifelekka-v1";
function load() {
  try {
    return JSON.parse(localStorage.getItem(key) || "null") || initial(true);
  } catch {
    return initial(true);
  }
}
const id = () => crypto.randomUUID();
const tabs = ["Overview", "Diary", "Accounts", "Routes", "Reports"];
const icons = [LayoutGrid, BookOpen, Wallet, Route, ChartNoAxesColumn];
const glyphs = [
  ShoppingBasket,
  Coffee,
  Fuel,
  ShoppingBag,
  Zap,
  House,
  HeartPulse,
  Ellipsis,
];
const field = (form: FormData, k: string) => String(form.get(k) || "").trim();
function blankPoint(): Point {
  return { name: "", turn: "Straight" };
}
function Modal({
  title,
  exit,
  audio,
  children,
}: {
  title: string;
  exit: () => void;
  audio: React.ReactNode;
  children: React.ReactNode;
}) {
  const { tr } = useLanguage();
  const dlg = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = dlg.current!;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog aria-label={title} ref={dlg} onCancel={exit}>
      <header>
        <h2>{title}</h2>
        {audio}
        <button type="button" aria-label={tr("Close")} onClick={exit}>
          <X />
        </button>
      </header>
      {children}
    </dialog>
  );
}
function App({ cloud, leave }: { cloud?: AccountStore; leave?: () => void }) {
  const { tr, te } = useLanguage();
  const home = () => {
    if (leave) leave();
    else navigate(0);
  };
  const accountName = (a?: State["accounts"][number]) =>
    a &&
    ((a.id === "bank" && a.name === "Bank") ||
      (a.id === "cash" && a.name === "Wallet"))
      ? tr(a.name)
      : (a?.name ?? "");
  const titleFor = (e?: Entry) =>
    e && /^demo[0-9]+$/.test(e.id) && s.demo ? tr(e.title) : (e?.title ?? "");
  const pointName = (t: Trip, p?: Point) =>
    t.id === "college" && s.demo ? tr(p?.name ?? "") : (p?.name ?? "");
  const format = (
    s: string,
    options: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" },
  ) =>
    new Date(s + "T12:00:00").toLocaleDateString(
      te ? "te-IN" : "en-IN",
      options,
    );
  const [saving, lock] = useState(false);
  const [s, set] = useState<State>(() => cloud?.start ?? load()),
    [tab, go] = useState(0),
    [modal, show] = useState(""),
    [error, warn] = useState(""),
    [query, search] = useState(""),
    [day, pick] = useState(""),
    [mask, hide] = useState(false);
  const today = dateKey(),
    [month, choose] = useState(today.slice(0, 7));
  const [edit, select] = useState(""),
    [kind, type] = useState<Entry["kind"]>("Expense"),
    [trip, setTrip] = useState<Trip>({ id: "", points: [] }),
    [back, reverse] = useState(false);
  const [listening, listen] = useState(false),
    rec = useRef<any>(null);
  const rows = s.entries
    .filter((e) => e.date.startsWith(month))
    .sort((a, b) => b.date.localeCompare(a.date));
  const filtered = rows.filter(
    (e) =>
      (!day || day === e.date) &&
      [e.title, e.category, e.kind, titleFor(e), tr(e.category), tr(e.kind)]
        .join(" ")
        .toLowerCase()
        .includes(query.toLowerCase()),
  );
  const daily = spent(rows.filter((e) => e.date === today)),
    total = spent(rows),
    limit = s.budgets[month] || 0,
    percent = limit ? Math.max(0, Math.round((100 * total) / limit)) : 0;
  const display = (v: number) => (mask ? "••••" : money(v));
  const account = (k: string) => s.accounts.find((a) => a.id === k);
  const entry = s.entries.find((e) => e.id === edit);
  const points = back ? reverseRoute(trip.points) : trip.points;
  const [storageError, fail] = useState(false);
  async function save(next: State) {
    if (cloud) {
      await cloud.write(next);
      set(next);
      return;
    }
    set(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
      fail(false);
    } catch {
      fail(true);
    }
  }
  function open(m = "", k = "") {
    warn("");
    select(k);
    type(s.entries.find((e) => e.id === k)?.kind || "Expense");
    rec.current?.abort();
    listen(false);
    show(m);
  }
  function monthStep(n: number) {
    let d = new Date(month + "-01T12:00");
    d.setMonth(d.getMonth() + n);
    choose(dateKey(d).slice(0, 7));
    pick("");
  }
  function navigate(i: number) {
    go(i);
    pick("");
    search("");
    window.scrollTo(0, 0);
  }
  function changePoint(i: number, v: Partial<Point>) {
    setTrip((t) => ({
      ...t,
      points: t.points.map((p, j) => (i === j ? { ...p, ...v } : p)),
    }));
  }
  function voice(i: number) {
    window.speechSynthesis?.cancel();
    const R =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition;
    if (!R)
      return warn("Speech is unavailable here. Use the name and turn fields.");
    if (listening) {
      rec.current?.stop();
      return;
    }
    const r = new R();
    rec.current = r;
    r.lang = te ? "te-IN" : "en-IN";
    warn("");
    r.onresult = (ev: any) => {
      const a = String(ev.results[0][0].transcript)
        .replace(/[.?!]$/, "")
        .trim();
      const { name, turn } = parseLandmark(a);
      changePoint(i, {
        ...(name ? { name } : {}),
        ...(turn && i > 0 && i < trip.points.length - 1 ? { turn } : {}),
      });
    };
    r.onerror = () =>
      warn(
        "Could not hear that. Check microphone permissions or type instead.",
      );
    r.onend = () => listen(false);
    try {
      r.start();
      listen(true);
    } catch {
      listen(false);
      warn("Microphone unavailable. Type the landmark instead.");
    }
  }
  async function submit(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    if (saving) return;
    lock(true);
    const f = new FormData(ev.currentTarget);
    let next = { ...s };
    try {
      if (modal === "entry") {
        const e: Entry = {
          id: edit || id(),
          title:
            entry && titleFor(entry) === field(f, "title")
              ? entry.title
              : field(f, "title"),
          date: field(f, "date"),
          kind,
          amount: parseMoney(field(f, "amount")),
          category: field(f, "category") || "Other",
          account: field(f, "account"),
          to: field(f, "to"),
          route: field(f, "route"),
        };
        if (!e.amount || !e.title || !e.date)
          throw Error("Enter a description, date and positive amount.");
        if (kind === "Transfer" && e.account === e.to)
          throw Error("Choose a different destination account.");
        next.entries = [e, ...s.entries.filter((v) => v.id !== edit)];
        choose(e.date.slice(0, 7));
        pick("");
        search("");
      } else if (modal === "budget") {
        next.budgets = {
          ...s.budgets,
          [month]: parseMoney(field(f, "budget")),
        };
      } else if (modal === "account") {
        const a = {
          id: edit || id(),
          name:
            account(edit) && accountName(account(edit)) === field(f, "name")
              ? account(edit)!.name
              : field(f, "name"),
          opening: parseMoney(field(f, "opening")),
        };
        if (
          !a.name ||
          s.accounts.some(
            (b) =>
              a.id !== b.id && a.name.toLowerCase() === b.name.toLowerCase(),
          )
        )
          throw Error("Choose a unique account name.");
        next.accounts = edit
          ? s.accounts.map((b) => (b.id === edit ? a : b))
          : [...s.accounts, a];
      } else if (modal === "record") {
        if (trip.points.some((p) => !p.name.trim()))
          throw Error("Enter all landmark names.");
        next.trips = [trip, ...s.trips.filter((v) => v.id !== trip.id)];
        navigate(3);
      } else if (modal === "start") {
        next = initial(false);
        next.accounts[0].opening = parseMoney(field(f, "bank"));
        next.accounts[1].opening = parseMoney(field(f, "cash"));
        next.budgets[today.slice(0, 7)] = parseMoney(field(f, "budget"));
        choose(today.slice(0, 7));
        navigate(0);
      } else if (modal === "delete")
        next.entries = s.entries.filter((v) => v.id !== edit);
      else if (modal === "remove") {
        next.trips = s.trips.filter((v) => v.id !== trip.id);
        next.entries = s.entries.map((e) =>
          e.route === trip.id ? { ...e, route: "" } : e,
        );
      } else if (modal === "erase") {
        next = initial(false);
        navigate(0);
      }
      await save(next);
      open();
    } catch (e) {
      warn((e as Error).message);
    } finally {
      lock(false);
    }
  }
  const fresh =
    !!cloud &&
    !s.demo &&
    !s.entries.length &&
    !s.trips.length &&
    !Object.keys(s.budgets).length &&
    s.accounts.length === 2 &&
    s.accounts.every((a) => a.opening === 0) &&
    s.accounts[0].name === "Bank" &&
    s.accounts[1].name === "Wallet";
  async function logout(scope: "global" | "local") {
    if (!cloud) return;
    lock(true);
    try {
      await cloud.logout(scope);
    } catch {
      warn("Sign-out failed. Check your connection and try again.");
    } finally {
      lock(false);
    }
  }
  function ledger(es: Entry[]) {
    return es.length ? (
      es.map((e) => {
        const Icon =
          e.kind === "Transfer"
            ? ArrowRightLeft
            : e.kind === "Income"
              ? ArrowUpRight
              : glyphs[categories.indexOf(e.category)] || Ellipsis;
        const credit = e.kind === "Income" || e.kind === "Refund";
        return (
          <button
            className="row"
            key={e.id}
            onClick={() => open("entry", e.id)}
          >
            <i className={"chip c" + categories.indexOf(e.category)}>
              <Icon size={20} />
            </i>
            <span className="label">
              {titleFor(e)}
              <small>
                {tr(e.kind === "Expense" ? e.category : e.kind)} ·{" "}
                {accountName(account(e.account))}
                {e.to ? " → " + accountName(account(e.to)) : ""}
              </small>
            </span>
            <span className={credit ? "credit" : ""}>
              {e.kind === "Transfer" ? "" : credit ? "+" : "−"}
              {display(e.amount)}
              <small>{e.date === today ? tr("Today") : format(e.date)}</small>
            </span>
          </button>
        );
      })
    ) : (
      <p className="empty">{tr("No entries here yet.")}</p>
    );
  }
  const direction = (p: Point, i: number) =>
    tr(
      !i
        ? "Start here"
        : i === points.length - 1
          ? "Destination"
          : p.turn === "Straight"
            ? "Continue straight"
            : "Turn " + p.turn.toLowerCase(),
    );
  const routeSpeech =
    modal === "guide"
      ? [
          tr(back ? "Return journey" : "Route guide"),
          ...points.map((p, i) => pointName(trip, p) + ". " + direction(p, i)),
        ].join(". ")
      : undefined;
  function tripCard(t: Trip) {
    return (
      <button
        key={t.id}
        className="trip"
        onClick={() => {
          setTrip(t);
          reverse(false);
          open("guide");
        }}
      >
        <Sketch points={t.points} />
        <span className="line">
          <span className="label">
            {pointName(t, t.points[0])} → {pointName(t, t.points.at(-1))}
            <small>
              {t.points.length - 2} {tr("checkpoints")} ·{" "}
              {display(spent(s.entries.filter((e) => e.route === t.id)))}{" "}
              {tr("spent")}
            </small>
          </span>
          <ArrowRight size={19} />
        </span>
      </button>
    );
  }
  const budget = (
    <section className="budget">
      <header>
        <h2>{tr("Monthly budget")}</h2>
        <button aria-label={tr("Set budget")} onClick={() => open("budget")}>
          <Pencil size={17} />
        </button>
      </header>
      <div className="line stats">
        <div
          className="ring"
          style={{
            background:
              "conic-gradient(" +
              (total > limit ? "#c85a44" : "#17836a") +
              " " +
              Math.min(100, percent) +
              "%,#e4efeb 0)",
          }}
        >
          <div>
            {percent}%<small>{tr("used")}</small>
          </div>
        </div>
        <div>
          <small>{tr("Spent this month")}</small>
          <strong>{display(total)}</strong>
          <small>
            {tr("of")} {display(limit)}
          </small>
        </div>
      </div>
      {limit ? (
        <div className="remainder">
          {display(Math.abs(limit - total))}{" "}
          {tr(total > limit ? "over budget" : "left to spend")}
        </div>
      ) : (
        <button className="link" onClick={() => open("budget")}>
          {tr("Set your budget")} <ArrowRight size={16} />
        </button>
      )}
    </section>
  );
  const startRoute = () => {
    setTrip({ id: id(), points: [blankPoint(), blankPoint(), blankPoint()] });
    open("record");
  };
  const caption = [
    "Your money and journeys",
    "Daily transactions",
    "Opening and current balances",
    "Your landmark guides",
    "Monthly spending",
  ][tab];
  const titles = [
    "Overview",
    "Expense diary",
    "Accounts",
    "My routes",
    "Reports",
  ];
  return (
    <div className="shell">
      <aside>
        <button
          className="brand"
          onClick={home}
          title={tr(leave ? "Return to sign in" : "Overview")}
        >
          <i>
            <Route strokeWidth={2.4} />
          </i>
          {tr("LifeLekka")}
        </button>
        <nav>
          {tabs.map((t, i) => {
            const Icon = icons[i];
            return (
              <button
                key={t}
                className={tab === i ? "active" : ""}
                onClick={() => navigate(i)}
              >
                <Icon size={20} />
                {tr(t)}
              </button>
            );
          })}
        </nav>
        <div className="bottom">
          <LanguageSwitch />
          <button onClick={() => open("settings")}>
            <Settings size={19} /> {tr("Settings")}
          </button>
          <button onClick={() => open(s.demo ? "start" : "settings")}>
            <i className="avatar">
              {s.demo ? te ? "అ" : "G" : <HardDrive size={19} />}
            </i>
            <span>
              {s.demo ? tr("Guest") : tr("My diary")}
              <small>
                {s.demo
                  ? tr("Sample diary")
                  : cloud
                    ? tr("Cloud diary")
                    : tr("On this device")}
              </small>
            </span>
          </button>
        </div>
      </aside>
      <main>
        <div className="mobile">
          <button
            className="mobileLogo"
            onClick={home}
            title={tr(leave ? "Return to sign in" : "Overview")}
          >
            <Route size={19} />
            {tr("LifeLekka")}
          </button>
          <LanguageSwitch />
          <button onClick={() => open("settings")} aria-label={tr("Settings")}>
            <Settings size={20} />
          </button>
        </div>
        <header className="title">
          <div>
            <h1>{tr(titles[tab])}</h1>
            <small>
              {!tab
                ? format(today, {
                    weekday: "long",
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })
                : tr(caption)}
            </small>
          </div>
          <div className="actions">
            {!modal && <Speaker screen={fresh && !tab ? "start" : tabs[tab]} />}
            <button
              className="primary"
              onClick={() =>
                tab === 3
                  ? startRoute()
                  : tab === 2
                    ? open("account")
                    : open("entry")
              }
            >
              <Plus size={19} />{" "}
              {tab === 3
                ? tr("New route")
                : tab === 2
                  ? tr("Add account")
                  : tr("Add entry")}
            </button>
          </div>
        </header>
        {storageError && (
          <p role="alert">
            {tr("Storage unavailable. Changes will be lost on reload.")}
          </p>
        )}
        {tab !== 3 && tab !== 2 && (
          <header className="tools">
            <div className="line">
              <button
                aria-label={tr("Previous month")}
                onClick={() => monthStep(-1)}
              >
                <ChevronLeft size={18} />
              </button>
              <b>{format(month + "-01", { month: "long", year: "numeric" })}</b>
              <button
                aria-label={tr("Next month")}
                onClick={() => monthStep(1)}
              >
                <ChevronRight size={18} />
              </button>
            </div>
            {s.demo ? (
              <button className="link" onClick={() => open("start")}>
                {tr("Try with my balances")} <ArrowRight size={15} />
              </button>
            ) : (
              <small>{cloud ? tr("Cloud diary") : tr("Local diary")}</small>
            )}
          </header>
        )}
        {!tab && fresh && (
          <div className="first">
            <div>
              <h2>{tr("Start with your balances")}</h2>
              <p>
                {tr(
                  "Enter your bank balance, cash in hand and monthly budget.",
                )}
              </p>
            </div>
            <button className="primary" onClick={() => open("start")}>
              {tr("Set up diary")} <ArrowRight size={17} />
            </button>
          </div>
        )}
        {!tab && (
          <div className="grid">
            <section className="hero">
              <Hills />
              <div className="line">
                {tr("Total balance")}{" "}
                <button
                  aria-label={tr("Toggle amounts")}
                  onClick={() => hide(!mask)}
                >
                  {mask ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              <strong>
                {display(
                  s.accounts.reduce((v, a) => v + balance(a, s.entries), 0),
                )}
              </strong>
              <div className="accounts">
                {s.accounts.slice(0, 2).map((a, i) => (
                  <button key={a.id} onClick={() => navigate(2)}>
                    {i === 0 ? <Landmark size={19} /> : <Wallet size={19} />}
                    <span>
                      <small>{accountName(a)}</small>
                      {display(balance(a, s.entries))}
                    </span>
                  </button>
                ))}
                {s.accounts.length > 2 && (
                  <button onClick={() => navigate(2)}>
                    +{s.accounts.length - 2}
                  </button>
                )}
              </div>
            </section>
            {budget}
            <section className="activity">
              <header>
                <h2>{tr("Daily spending")}</h2>
                <button className="link" onClick={() => navigate(4)}>
                  {tr("Reports")} <ArrowRight size={16} />
                </button>
              </header>
              <div className="days">
                {(() => {
                  const last = new Date(month + "-01T12:00:00");
                  last.setMonth(last.getMonth() + 1, 0);
                  const days = Array.from(
                    { length: last.getDate() },
                    (_, i) => {
                      let date = month + "-" + String(i + 1).padStart(2, "0");
                      return {
                        date,
                        sum: spent(rows.filter((e) => e.date === date)),
                      };
                    },
                  );
                  const max = Math.max(1, ...days.map((d) => Math.abs(d.sum)));
                  return days.map(({ date, sum }, i) => (
                    <button
                      key={date}
                      title={format(date) + " · " + display(sum)}
                      aria-label={format(date) + " · " + display(sum)}
                      onClick={() => {
                        navigate(1);
                        pick(date);
                      }}
                    >
                      <span
                        style={{
                          height:
                            Math.max(5, (Math.abs(sum) * 100) / max) + "%",
                          background:
                            sum < 0 ? "#c66c30" : sum ? "#11735d" : "#e5efe9",
                        }}
                      />
                      <small>{i % 5 === 0 ? i + 1 : ""}</small>
                    </button>
                  ));
                })()}
              </div>
              <small>{tr("Select a day to see its entries.")}</small>
            </section>
            <section>
              <header>
                <h2>{tr("Recent entries")}</h2>
                <button className="link" onClick={() => navigate(1)}>
                  {tr("View all")} <ArrowRight size={16} />
                </button>
              </header>
              {ledger(rows.slice(0, 5))}
            </section>
            <div className="stack">
              <section>
                <header>
                  <h2>{tr("My routes")}</h2>
                  <button className="link" onClick={() => navigate(3)}>
                    {tr("View all")} <ArrowRight size={16} />
                  </button>
                </header>
                {s.trips.length ? (
                  tripCard(s.trips[0])
                ) : (
                  <button onClick={startRoute} className="link">
                    {tr("Record your first route")}
                  </button>
                )}
              </section>
              <section className="daily">
                <CalendarDays size={21} />
                <span>
                  {month === today.slice(0, 7)
                    ? tr("Spent today")
                    : tr("Entries this month")}
                </span>
                <b>
                  {month === today.slice(0, 7) ? display(daily) : rows.length}
                </b>
              </section>
            </div>
          </div>
        )}
        {tab === 1 && (
          <section>
            <div className="tools filters">
              <input
                placeholder={tr("Search purchases or categories")}
                value={query}
                onChange={(e) => search(e.target.value)}
              />
              <DateField
                aria-label={tr("Filter by day")}
                type="date"
                value={day}
                onChange={(e) => {
                  pick(e.target.value);
                  if (e.target.value) choose(e.target.value.slice(0, 7));
                }}
              />
            </div>
            <header>
              <b>
                {day ? format(day) : tr("Month")} · {display(spent(filtered))}{" "}
                {tr("spent")}
              </b>
              <button
                className="link"
                onClick={() => {
                  search("");
                  pick("");
                }}
              >
                {tr("Clear filters")}
              </button>
            </header>
            {ledger(filtered)}
          </section>
        )}
        {tab === 2 && (
          <section>
            {s.accounts.map((a) => (
              <button
                className="row"
                key={a.id}
                onClick={() => open("account", a.id)}
              >
                <Wallet />
                <span className="label">
                  {accountName(a)}
                  <small>
                    {tr("Opening")} {display(a.opening)}
                  </small>
                </span>
                {display(balance(a, s.entries))}
                <Pencil size={17} />
              </button>
            ))}
            <p>
              {tr("Balances follow your diary entries. No bank is connected.")}
            </p>
          </section>
        )}
        {tab === 3 && (
          <div className="triplist">
            {s.trips.map((t) => (
              <section key={t.id}>{tripCard(t)}</section>
            ))}
            {!s.trips.length && (
              <p>
                {tr(
                  "Start with a familiar walk and add a landmark at each turn.",
                )}
              </p>
            )}
          </div>
        )}
        {tab === 4 && (
          <div className="grid">
            <section>
              <header>
                <h2>{tr("Spending by category")}</h2>
                <button className="link" onClick={() => window.print()}>
                  <Download size={16} />
                  {tr("Print / PDF")}
                </button>
              </header>
              {categories.map((c) => {
                const n = spent(rows.filter((e) => e.category === c));
                return n ? (
                  <div className="bar" key={c}>
                    <header>
                      {tr(c)}
                      <b>{display(n)}</b>
                    </header>
                    <progress
                      max={Math.max(total, n, 1)}
                      value={Math.max(n, 0)}
                    />
                  </div>
                ) : null;
              })}
              <header>
                {tr("Net spending")} <b>{display(total)}</b>
              </header>
              <header>
                {tr("Income")}{" "}
                <b>
                  {display(
                    rows.reduce(
                      (a, e) => a + (e.kind === "Income" ? e.amount : 0),
                      0,
                    ),
                  )}
                </b>
              </header>
            </section>
            {budget}
          </div>
        )}
      </main>
      {modal && (
        <Modal
          audio={
            <Speaker screen={modal} route={routeSpeech} paused={listening} />
          }
          title={tr(
            (
              {
                entry: edit ? "Edit entry" : "Add entry",
                budget: "Monthly budget",
                settings: "Settings",
                start: "Start your diary",
                account: edit ? "Edit account" : "New account",
                record: "Record a route",
                guide: back ? "Return journey" : "Route guide",
                delete: "Delete entry?",
                remove: "Delete route?",
                erase: "Clear this diary?",
              } as Record<string, string>
            )[modal],
          )}
          exit={() => {
            if (!saving) open();
          }}
        >
          {modal === "settings" ? (
            <div className="stack">
              {cloud ? (
                <>
                  <p>
                    {tr(
                      "Your diary is stored in your account. Reload to see changes made on another device.",
                    )}
                  </p>
                  <button disabled={saving} onClick={() => logout("local")}>
                    {tr("Sign out")}
                  </button>
                  <button
                    className="red"
                    disabled={saving}
                    onClick={() => logout("global")}
                  >
                    {tr("Sign out on all devices")}
                  </button>
                  <small>
                    {tr(
                      "Ends all refresh sessions. Existing access may last until its token expires.",
                    )}
                  </small>
                  {error && <small role="alert">{tr(error)}</small>}
                </>
              ) : (
                <p>
                  {tr(
                    "This preview stores entries and routes in this browser only. Clearing site data will erase them. Use sample values on shared devices.",
                  )}
                </p>
              )}
              {!cloud && import.meta.env.VITE_SUPABASE_URL && (
                <button onClick={home}>{tr("Return to sign in")}</button>
              )}
              {s.demo && (
                <button className="primary" onClick={() => open("start")}>
                  {tr("Start your diary")}
                </button>
              )}
              <button
                onClick={() => {
                  const a = document.createElement("a");
                  a.href = URL.createObjectURL(
                    new Blob([JSON.stringify(s, null, 2)], {
                      type: "application/json",
                    }),
                  );
                  a.download = "lifelekka.json";
                  a.click();
                  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
                }}
              >
                <Download size={18} />
                {tr("Download diary as JSON")}
              </button>
              <button className="red" onClick={() => open("erase")}>
                {cloud ? tr("Clear cloud diary") : tr("Clear local diary")}
              </button>
            </div>
          ) : modal === "guide" ? (
            <div className="stack">
              <Sketch points={points} />
              <small>
                {tr(
                  "Landmark sketch · Not to scale. Check the route as you go.",
                )}
              </small>
              {points.map((p, i) => (
                <div key={i} className="line">
                  <i className="chip">{i + 1}</i>
                  <span className="label">
                    {pointName(trip, p)}
                    <small>{direction(p, i)}</small>
                  </span>
                </div>
              ))}
              <button className="primary" onClick={() => reverse(!back)}>
                <Undo2 size={18} />
                {back ? tr("Show outward journey") : tr("Take me back")}
              </button>
              <header>
                <button onClick={() => open("record")}>
                  <Pencil size={16} />
                  {tr("Edit route")}
                </button>
                <button className="red" onClick={() => open("remove")}>
                  {tr("Delete route")}
                </button>
              </header>
            </div>
          ) : (
            <form onSubmit={submit}>
              {modal === "entry" && (
                <>
                  <div className="switch">
                    {(["Expense", "Income", "Transfer", "Refund"] as const).map(
                      (k) => (
                        <button
                          type="button"
                          key={k}
                          className={k === kind ? "active" : ""}
                          onClick={() => type(k)}
                        >
                          {tr(k)}
                        </button>
                      ),
                    )}
                  </div>
                  <label>
                    {tr("Amount (₹)")}
                    <input
                      autoFocus
                      required
                      inputMode="decimal"
                      name="amount"
                      placeholder="0.00"
                      defaultValue={entry ? entry.amount / 100 : ""}
                    />
                  </label>
                  <label>
                    {tr("Description")}
                    <input
                      required
                      name="title"
                      maxLength={80}
                      placeholder={
                        kind === "Transfer"
                          ? tr("ATM withdrawal")
                          : tr("e.g. Milk and vegetables")
                      }
                      defaultValue={titleFor(entry)}
                    />
                  </label>
                  <div className="pair">
                    <label>
                      {kind === "Transfer" ? tr("From") : tr("Account")}
                      <select name="account" defaultValue={entry?.account}>
                        {s.accounts.map((a) => (
                          <option key={a.id} value={a.id}>
                            {accountName(a)}
                          </option>
                        ))}
                      </select>
                    </label>
                    {kind === "Transfer" ? (
                      <label key="to">
                        {tr("To")}
                        <select name="to" defaultValue={entry?.to || "cash"}>
                          {s.accounts.map((a) => (
                            <option key={a.id} value={a.id}>
                              {accountName(a)}
                            </option>
                          ))}
                        </select>
                      </label>
                    ) : (
                      kind !== "Income" && (
                        <label key="category">
                          {tr("Category")}
                          <select
                            name="category"
                            defaultValue={entry?.category}
                          >
                            {categories.map((c) => (
                              <option key={c} value={c}>
                                {tr(c)}
                              </option>
                            ))}
                          </select>
                        </label>
                      )
                    )}
                  </div>
                  <label>
                    {tr("Date")}
                    <DateField
                      type="date"
                      name="date"
                      required
                      max={today}
                      defaultValue={entry?.date || today}
                    />
                  </label>
                  {s.trips.length > 0 && (
                    <label>
                      {tr("Journey (optional)")}
                      <select name="route" defaultValue={entry?.route}>
                        <option value="">{tr("No journey")}</option>
                        {s.trips.map((t) => (
                          <option value={t.id} key={t.id}>
                            {pointName(t, t.points[0])} →{" "}
                            {pointName(t, t.points.at(-1))}
                          </option>
                        ))}
                      </select>
                    </label>
                  )}
                  {edit && (
                    <button
                      type="button"
                      className="red"
                      onClick={() => open("delete", edit)}
                    >
                      {tr("Delete entry")}
                    </button>
                  )}
                </>
              )}
              {modal === "account" && (
                <>
                  <label>
                    {tr("Account name")}
                    <input
                      name="name"
                      required
                      maxLength={25}
                      defaultValue={accountName(account(edit))}
                    />
                  </label>
                  <label>
                    {tr("Opening balance (₹)")}
                    <input
                      inputMode="decimal"
                      name="opening"
                      defaultValue={(account(edit)?.opening || 0) / 100}
                      required
                    />
                  </label>
                  <small>
                    {tr(
                      "Use the amount before your first diary entry. Editing this changes the calculated balance.",
                    )}
                  </small>
                </>
              )}
              {modal === "budget" && (
                <label>
                  {format(month + "-01", { month: "long", year: "numeric" })}{" "}
                  {tr("spending limit (₹)")}
                  <input
                    name="budget"
                    inputMode="decimal"
                    required
                    defaultValue={limit / 100}
                  />
                </label>
              )}
              {modal === "start" && (
                <>
                  <p>
                    {cloud
                      ? tr(
                          "Use the balances before your first entry. Your diary will be saved to your account.",
                        )
                      : tr(
                          "This replaces the sample diary and all changes to it. Your new entries stay on this device.",
                        )}
                  </p>
                  {["bank", "cash", "budget"].map((k, i) => (
                    <label key={k}>
                      {
                        [
                          tr("Bank opening balance"),
                          tr("Cash in wallet"),
                          tr("Monthly budget"),
                        ][i]
                      }{" "}
                      (₹)
                      <input
                        inputMode="decimal"
                        name={k}
                        required
                        placeholder="0.00"
                      />
                    </label>
                  ))}
                </>
              )}
              {modal === "record" && (
                <>
                  <small>
                    {tr(
                      "Record each turn as you travel. With the mic, try “Turn left at the red banner”. Browser speech services may process audio online. Check the text before saving.",
                    )}
                  </small>
                  {trip.points.map((p, i) => (
                    <div key={i} className="checkpoint">
                      <small>
                        {!i
                          ? tr("Start")
                          : i === trip.points.length - 1
                            ? tr("Destination")
                            : tr("Checkpoint") + " " + i}
                      </small>
                      <div className="line">
                        <input
                          value={pointName(trip, p)}
                          maxLength={60}
                          placeholder={tr("Landmark name")}
                          required
                          onChange={(e) =>
                            changePoint(i, { name: e.target.value })
                          }
                        />
                        <button
                          type="button"
                          aria-label={tr("Dictate landmark")}
                          onClick={() => voice(i)}
                        >
                          <Mic size={19} />
                        </button>
                        {i > 0 && i < trip.points.length - 1 && (
                          <>
                            <select
                              aria-label={tr("Turn")}
                              value={p.turn}
                              onChange={(e) =>
                                changePoint(i, { turn: e.target.value })
                              }
                            >
                              {["Straight", "Left", "Right"].map((x) => (
                                <option key={x} value={x}>
                                  {tr(x)}
                                </option>
                              ))}
                            </select>
                            <button
                              aria-label={tr("Remove checkpoint")}
                              type="button"
                              onClick={() =>
                                setTrip({
                                  ...trip,
                                  points: trip.points.filter((_, j) => i !== j),
                                })
                              }
                            >
                              <Trash2 size={16} />
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  ))}
                  {listening && <small>{tr("Listening…")}</small>}
                  <button
                    type="button"
                    className="link"
                    onClick={() =>
                      setTrip({
                        ...trip,
                        points: [
                          ...trip.points.slice(0, -1),
                          blankPoint(),
                          trip.points.at(-1)!,
                        ],
                      })
                    }
                  >
                    <Plus size={18} />
                    {tr("Add checkpoint")}
                  </button>
                </>
              )}
              {modal === "delete" && (
                <p>
                  {te
                    ? "“" + titleFor(entry) + "” తొలగించి నిల్వలు మళ్లీ లెక్కించాలా?"
                    : "Remove “" +
                      titleFor(entry) +
                      "” and recalculate balances?"}
                </p>
              )}
              {modal === "remove" && (
                <p>
                  {tr(
                    "This removes the route. Its expenses stay in the diary.",
                  )}
                </p>
              )}
              {modal === "erase" && (
                <p>
                  {te
                    ? (cloud ? "మీ ఆన్‌లైన్ డైరీలోని" : "ఈ బ్రౌజర్‌లోని") +
                      " అన్ని ఖాతాలు, లావాదేవీలు, దారులు తొలగిపోతాయి. వాటిని తిరిగి పొందలేరు."
                    : "This removes every account, transaction and route " +
                      (cloud ? "in your cloud diary" : "in this browser") +
                      ". This cannot be undone."}
                </p>
              )}
              {error && (
                <small role="alert" className="red">
                  {tr(error)}
                </small>
              )}
              <button
                className="primary"
                type="submit"
                disabled={listening || saving}
              >
                <Check size={18} />
                {["remove", "delete", "erase"].includes(modal)
                  ? tr("Confirm deletion")
                  : modal === "start"
                    ? cloud
                      ? tr("Save balances")
                      : tr("Replace sample diary")
                    : modal === "record"
                      ? tr("Save route")
                      : modal === "entry"
                        ? tr("Save entry")
                        : tr("Save changes")}
              </button>
            </form>
          )}
        </Modal>
      )}
    </div>
  );
}
createRoot(document.getElementById("root")!).render(
  <LanguageProvider>
    <SoundProvider>
      <Cloud>
        {(cloud, leave) => (
          <App leave={leave} key={cloud ? "cloud" : "local"} cloud={cloud} />
        )}
      </Cloud>
    </SoundProvider>
  </LanguageProvider>,
);
