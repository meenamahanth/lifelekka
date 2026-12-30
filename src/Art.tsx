import { useLanguage } from "./language";
import { useEffect, useRef } from "react";
import type { Point } from "./model";
export function Hills() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!.getContext("2d")!;
    let seed = 271;
    const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const sky = c.createLinearGradient(700, 0, 1270, 490);
    ["#12574e", "#428679", "#bcd58d"].forEach((s, i) =>
      sky.addColorStop(i / 2, s),
    );
    c.fillStyle = sky;
    c.fillRect(0, 0, 1300, 510);
    c.fillStyle = "#ffe7a4";
    c.beginPath();
    c.arc(1055, 157, 70, 0, 7);
    c.fill();
    const fill = (d: string, color: string) => {
      c.fillStyle = color;
      c.fill(new Path2D(d));
    };
    fill(
      "M300 320 Q520 180 620 213T810 196L926 251L1030 209Q1180 258 1300 163V510H300Z",
      "#7fab82",
    );
    fill("M330 310L680 246Q770 184 944 273T1300 220V510H330Z", "#4a9077");
    fill("M400 368Q585 194 798 302T1300 274V510H400Z", "#277765");
    fill("M400 400Q680 394 990 326Q1170 280 1300 337V510H400Z", "#82af6b");
    fill("M590 510Q835 383 988 376T1300 323V510Z", "#4e966d");
    fill(
      "M1010 327Q900 353 1045 361T1020 410Q921 425 900 510H791Q818 428 993 399T1024 367Q886 354 1010 327Z",
      "#efd18a",
    );
    fill("M100 252Q550 258 920 510H0Z", "#095146");
    fill("M999 510Q1105 391 1300 364V510Z", "#135b50");
    function trees(
      x: number,
      y: number,
      n: number,
      scale: number,
      col: string,
    ) {
      c.fillStyle = col;
      for (let j = 0; j < n; j++) {
        let a = x + rand() * n * 3,
          b = y + rand() * 23,
          h = (18 + rand() ** 3 * 85) * scale;
        c.fillRect(a - 1, b - h / 2, 3, h / 2);
        for (let i = 0; i < 3; i++) {
          let w = h * (0.09 + i * 0.024),
            p = b - h + i * 0.23 * h;
          c.beginPath();
          c.moveTo(a, p);
          c.lineTo(a + w, p + h * 0.44);
          c.lineTo(a - w, p + h * 0.44);
          c.fill();
        }
      }
    }
    trees(1105, 305, 60, 0.7, "#23634e");
    trees(726, 359, 52, 0.52, "#216449");
    trees(1160, 454, 65, 1.95, "#09493d");
    trees(521, 413, 70, 1.34, "#0a5045");
    c.strokeStyle = "#114c45";
    c.lineWidth = 3.2;
    for (const [x, y] of [
      [863, 140],
      [895, 120],
      [846, 108],
    ])
      c.stroke(new Path2D("M" + x + " " + y + "q10 0 15 9q3 -9 15 -12"));
    let fog = c.createLinearGradient(260, 0, 935, 0);
    fog.addColorStop(0, "#0d5148");
    fog.addColorStop(1, "#0d514800");
    c.fillStyle = fog;
    c.fillRect(0, 0, 1300, 510);
    let shade = c.createLinearGradient(0, 300, 0, 510);
    shade.addColorStop(0, "#09393200");
    shade.addColorStop(1, "#093932c4");
    c.fillStyle = shade;
    c.fillRect(0, 0, 1300, 510);
  }, []);
  return <canvas aria-hidden ref={ref} width="1300" height="510" />;
}
export function Sketch({ points }: { points: Point[] }) {
  const { te, tr } = useLanguage();
  const coords = [[0, 0]];
  let dir = 0;
  points.slice(0, -1).forEach((p, i) => {
    dir = (dir + (p.turn === "Left" ? 3 : p.turn === "Right" ? 1 : 0)) % 4;
    coords.push([
      coords[i][0] + [0, 1, 0, -1][dir],
      coords[i][1] + [-1, 0, 1, 0][dir],
    ]);
  });
  function pos(j: number, v: number) {
    let a = coords.map((p) => p[j]),
      m = Math.min(...a),
      k = Math.max(...a);
    return k === m
      ? j
        ? 72
        : 170
      : j
        ? 20 + (104 * (v - m)) / (k - m)
        : 65 + (210 * (v - m)) / (k - m);
  }
  const ps = coords.map(([x, y]) => [pos(0, x), pos(1, y)]);
  return (
    <svg
      className="sketch"
      viewBox="0 0 340 144"
      aria-label={tr("Landmark diagram, not to scale")}
    >
      {["white", "#187761"].map((color, i) => (
        <polyline
          key={i}
          points={ps.map((p) => p.join(",")).join(" ")}
          fill="none"
          stroke={color}
          strokeWidth={i ? 4 : 9}
          strokeLinejoin="round"
        />
      ))}
      {ps.map(([x, y], i) => (
        <g key={i}>
          <circle
            cx={x}
            cy={y}
            r={i === 0 || i === ps.length - 1 ? 12 : 6}
            fill={i === ps.length - 1 ? "#ef8151" : "#106351"}
            stroke="white"
            strokeWidth="3"
          />
          <text
            x={x}
            y={y + 4}
            textAnchor="middle"
            fill="white"
            fontWeight="bold"
            fontSize="11"
          >
            {!i
              ? te
                ? "అ"
                : "A"
              : i === ps.length - 1
                ? te
                  ? "ఆ"
                  : "B"
                : ""}
          </text>
        </g>
      ))}
    </svg>
  );
}
