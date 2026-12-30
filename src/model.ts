export type Account = { id: string; name: string; opening: number };
export type Entry = {
  id: string;
  date: string;
  title: string;
  kind: "Expense" | "Income" | "Transfer" | "Refund";
  amount: number;
  account: string;
  to: string;
  category: string;
  route: string;
};
export type Point = { name: string; turn: string; coords?: [number, number] };
export type Trip = { id: string; points: Point[] };
export type State = {
  accounts: Account[];
  entries: Entry[];
  budgets: Record<string, number>;
  trips: Trip[];
  demo: boolean;
};
export const categories = [
  "Groceries",
  "Food",
  "Travel",
  "Shopping",
  "Bills",
  "Home",
  "Health",
  "Other",
];
export function parseMoney(s: string) {
  s = s.replace(/[౦-౯]/gu, (d) => String(d.charCodeAt(0) - 0x0c66));
  if (!/^\d{1,9}(\.\d{1,2})?$/.test(s))
    throw Error("Enter rupees with up to two decimal places.");
  const [r, p = ""] = s.split(".");
  return 100 * Number(r) + Number(p.padEnd(2, "0"));
}
export function dateKey(d = new Date()) {
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
}
export function money(n: number) {
  return (
    (n < 0 ? "−" : "") +
    "₹" +
    (Math.abs(n) / 100).toLocaleString("en-IN", {
      minimumFractionDigits: n % 100 ? 2 : 0,
    })
  );
}
export function balance(a: Account, rows: Entry[]) {
  return rows.reduce(
    (b, e) =>
      b +
      (e.account === a.id
        ? ["Expense", "Transfer"].includes(e.kind)
          ? -e.amount
          : e.amount
        : 0) +
      (e.kind === "Transfer" && e.to === a.id ? e.amount : 0),
    a.opening,
  );
}
export function spent(rows: Entry[]) {
  return rows.reduce(
    (n, e) =>
      n +
      (e.kind === "Expense" ? e.amount : e.kind === "Refund" ? -e.amount : 0),
    0,
  );
}
export function reverseRoute(ps: Point[]) {
  return ps
    .slice()
    .reverse()
    .map((p) => ({
      ...p,
      turn: p.turn === "Left" ? "Right" : p.turn === "Right" ? "Left" : p.turn,
    }));
}
export function initial(demo: boolean): State {
  const date = dateKey(),
    month = date.slice(0, 7);
  const accounts = [
    { id: "bank", name: "Bank", opening: demo ? 500000 : 0 },
    { id: "cash", name: "Wallet", opening: demo ? 200000 : 0 },
  ];
  const trips: Trip[] = demo
    ? [
        {
          id: "college",
          points: [
            { name: "Hostel", turn: "Straight" },
            { name: "Red banner", turn: "Left" },
            { name: "Medical shop", turn: "Right" },
            { name: "College", turn: "Straight" },
          ],
        },
      ]
    : [];
  const entries: Entry[] = demo
    ? [
        "Market vegetables",
        "Petrol",
        "Electricity bill",
        "New shoes",
        "Breakfast",
      ].map((title, i) => ({
        title,
        id: "demo" + i,
        date:
          month +
          "-" +
          String(
            Math.max(
              1,
              Math.round(
                Number(date.slice(-2)) * [1, 0.81, 0.62, 0.38, 0.15][i],
              ),
            ),
          ).padStart(2, "0"),
        kind: "Expense",
        amount: [25000, 50000, 80000, 60000, 5000][i],
        category: [0, 2, 4, 3, 1].map((j) => categories[j])[i],
        account: [0, 4].includes(i) ? "cash" : "bank",
        to: "",
        route: i === 1 ? "college" : "",
      }))
    : [];
  return {
    accounts,
    trips,
    entries,
    budgets: demo ? { [month]: 400000 } : {},
    demo,
  };
}

// Keep turn codes stable so guides still work after a language change.
export function parseLandmark(phrase: string) {
  const words = phrase
    .trim()
    .replace(/[.?!।,]+$/u, "")
    .split(/[\s,]+/u);
  const turns: Record<string, string> = {
    left: "Left",
    right: "Right",
    straight: "Straight",
    ఎడమ: "Left",
    ఎడమవైపు: "Left",
    ఎడమకు: "Left",
    ఎడమవైపుకు: "Left",
    కుడి: "Right",
    కుడివైపు: "Right",
    కుడికి: "Right",
    కుడివైపుకు: "Right",
    నేరుగా: "Straight",
    సూటిగా: "Straight",
  };
  const code = (w: string) =>
    Object.hasOwn(turns, w.toLowerCase()) ? turns[w.toLowerCase()] : undefined;
  const turn = words.map(code).find(Boolean);
  const ignore = new Set([
    "turn",
    "go",
    "mark",
    "checkpoint",
    "at",
    "the",
    "దగ్గర",
    "వద్ద",
    "మలుపు",
    "వైపు",
    "వైపుకు",
    "తిరగండి",
    "తిరుగు",
    "వెళ్లండి",
    "వెళ్ళండి",
    "వెళ్ళు",
    "గుర్తు",
    "మలుపు",
  ]);
  const name = words
    .filter((w) => !code(w) && !ignore.has(w.toLowerCase()))
    .join(" ");
  return { turn, name };
}
