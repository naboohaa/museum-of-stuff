import React from "react";
import "./museum.css";

// Isometric museum room (one room per player). Pure SVG, no libraries.
// Floor coords: x runs down-right, y runs down-left, z is up. The back corner is (0,0).
const S = 30,
  OX = 440,
  OY = 225,
  W = 10,
  H = 6,
  C = 0.8660254;
const P = (x, y, z = 0) => [
  OX + (x - y) * C * S,
  OY + (x + y) * 0.5 * S - z * S,
];
const pts = (...ps) =>
  ps.map(([a, b]) => `${a.toFixed(1)},${b.toFixed(1)}`).join(" ");
const mat = (...n) => `matrix(${n.map((v) => +v.toFixed(3)).join(",")})`;
// Wall planes use local units with v pointing UP, so anything that must stay upright is flipped back.
const RIGHT = mat(C * S, 0.5 * S, 0, -S, OX, OY); // wall along x (right back wall)
const LEFT = mat(C * S, -0.5 * S, 0, -S, OX - W * C * S, OY + W * 0.5 * S); // wall along y (left back wall), u grows toward the back corner
const FLOOR = mat(C * S, 0.5 * S, -C * S, 0.5 * S, OX, OY);
const plane = (x, y, z) => {
  const [ex, ey] = P(x, y, z);
  return mat(C * S, 0.5 * S, 0, -S, ex, ey);
}; // upright plane facing the viewer
const GOLD = "#caa044",
  INK = "#1b1420";

function Box({ x, y, dx, dy, z = 0, h, top, left, right }) {
  const x1 = x + dx,
    y1 = y + dy,
    z1 = z + h;
  return (
    <g>
      <polygon
        points={pts(P(x, y1, z), P(x1, y1, z), P(x1, y1, z1), P(x, y1, z1))}
        fill={left}
      />
      <polygon
        points={pts(P(x1, y, z), P(x1, y1, z), P(x1, y1, z1), P(x1, y, z1))}
        fill={right}
      />
      <polygon
        points={pts(P(x, y, z1), P(x1, y, z1), P(x1, y1, z1), P(x, y1, z1))}
        fill={top}
      />
    </g>
  );
}

// A photo inside a gold frame, in wall-plane units (v up). `id` keeps clipPaths unique.
function FramedPhoto({ id, u, v, w, h, photo }) {
  const iw = w - 0.3,
    ih = h - 0.3;
  return (
    <g>
      <rect x={u} y={v} width={w} height={h} fill={GOLD} />
      <rect
        x={u + 0.08}
        y={v + 0.08}
        width={w - 0.16}
        height={h - 0.16}
        fill={INK}
      />
      {photo ? (
        <g transform={`translate(${u + 0.15} ${v + 0.15 + ih}) scale(1 -1)`}>
          <clipPath id={`clip-${id}`}>
            <rect width={iw} height={ih} />
          </clipPath>
          <image
            href={photo.imageDataUrl}
            width={iw}
            height={ih}
            preserveAspectRatio="xMidYMid slice"
            clipPath={`url(#clip-${id})`}
          />
        </g>
      ) : (
        <g transform={`translate(${u + w / 2} ${v + h / 2 - 0.2}) scale(1 -1)`}>
          <text
            textAnchor="middle"
            fontSize="0.9"
            fill="#5a4a63"
            fontFamily="Georgia,serif"
          >
            ?
          </text>
        </g>
      )}
      <rect
        x={u + 0.15}
        y={v + 0.15}
        width={iw}
        height={ih}
        fill="none"
        stroke="#000"
        strokeOpacity=".35"
        strokeWidth=".05"
      />
    </g>
  );
}
// Gold number plate under an exhibit.
function Plate({ u, v, n }) {
  return (
    <g>
      <rect
        x={u - 0.36}
        y={v - 0.62}
        width="0.72"
        height="0.42"
        rx=".06"
        fill={GOLD}
      />
      <g transform={`translate(${u} ${v - 0.62 + 0.12}) scale(1 -1)`}>
        <text
          textAnchor="middle"
          fontSize="0.3"
          fontWeight="700"
          fill="#2a1d33"
          fontFamily="Georgia,serif"
        >
          {n}
        </text>
      </g>
    </g>
  );
}

// Decorative (non-exhibit) paintings
const land = (w, h) => (
  <g>
    <rect width={w} height={h} fill="#f2b880" />
    <circle cx={w * 0.7} cy={h * 0.62} r={h * 0.2} fill="#fff1c9" />
    <path
      d={`M0 0V${h * 0.4}Q${w * 0.3} ${h * 0.7} ${w * 0.55} ${h * 0.35}T${w} ${
        h * 0.45
      }V0Z`}
      fill="#4c7a5a"
    />
    <path
      d={`M0 0V${h * 0.2}Q${w * 0.5} ${h * 0.45} ${w} ${h * 0.15}V0Z`}
      fill="#2f5d4a"
    />
  </g>
);
const duckArt = (w, h) => (
  <g>
    <rect width={w} height={h} fill="#6f5a8c" />
    <circle cx={w * 0.45} cy={h * 0.32} r={w * 0.3} fill="#ffd23f" />
    <circle cx={w * 0.6} cy={h * 0.62} r={w * 0.18} fill="#ffd23f" />
    <path
      d={`M${w * 0.74} ${h * 0.62}l${w * 0.2} ${h * 0.04}l${-w * 0.2} ${
        h * 0.04
      }z`}
      fill="#ff8a3d"
    />
    <ellipse
      cx={w * 0.6}
      cy={h * 0.85}
      rx={w * 0.17}
      ry={h * 0.03}
      fill="none"
      stroke="#ffe27a"
      strokeWidth=".06"
    />
  </g>
);
const abst = (w, h) => (
  <g>
    <rect width={w} height={h} fill="#e9dcc0" />
    <rect
      x={w * 0.1}
      y={h * 0.15}
      width={w * 0.4}
      height={h * 0.55}
      fill="#d9534f"
    />
    <circle cx={w * 0.65} cy={h * 0.6} r={h * 0.25} fill="#2f6f9a" />
    <rect
      x={w * 0.5}
      y={h * 0.1}
      width={w * 0.4}
      height={h * 0.18}
      fill="#222"
    />
  </g>
);
const canArt = (w, h) => (
  <g>
    <rect width={w} height={h} fill="#d9c8a0" />
    <rect
      x={w * 0.27}
      y={h * 0.12}
      width={w * 0.46}
      height={h * 0.62}
      fill="#c9ced6"
    />
    <rect
      x={w * 0.27}
      y={h * 0.3}
      width={w * 0.46}
      height={h * 0.2}
      fill="#d9534f"
    />
    <ellipse
      cx={w * 0.5}
      cy={h * 0.74}
      rx={w * 0.23}
      ry={h * 0.04}
      fill="#eef1f5"
    />
  </g>
);
const Deco = ({ u, v, w, h, art }) => (
  <g>
    <rect x={u} y={v} width={w} height={h} fill={GOLD} />
    <rect x={u + 0.1} y={v + 0.1} width={w - 0.2} height={h - 0.2} fill={INK} />
    <g transform={`translate(${u + 0.16} ${v + 0.16})`}>
      {art(w - 0.32, h - 0.32)}
    </g>
  </g>
);
const Banner = ({ u, w, l, col }) => (
  <g>
    <rect x={u - 0.08} y={H - 0.12} width={w + 0.16} height=".12" fill={GOLD} />
    <path
      d={`M${u} ${H - 0.12}h${w}V${H - l}L${u + w / 2} ${H - l - 0.5}L${u} ${
        H - l
      }Z`}
      fill={col}
    />
    <circle
      cx={u + w / 2}
      cy={H - l * 0.55}
      r={w * 0.22}
      fill="none"
      stroke="#e8c867"
      strokeWidth=".07"
    />
  </g>
);
const Cone = ({ u, w, v, on }) => (
  <polygon
    points={`${u + w / 2 - 0.1},${H} ${u + w / 2 + 0.1},${H} ${
      u + w + 0.25
    },${v} ${u - 0.25},${v}`}
    fill="#fff4c8"
    fillOpacity={on ? 0.3 : 0.1}
  />
);
const BUNTING = [
  "#d9534f",
  "#f2c14e",
  "#4c9a8a",
  "#f4efe4",
  "#d9534f",
  "#f2c14e",
  "#4c9a8a",
  "#f4efe4",
  "#d9534f",
];
const Bunting = () => (
  <g>
    <path
      d="M.4 5.7Q5 4.7 9.6 5.7"
      fill="none"
      stroke="#e9d9a8"
      strokeWidth=".05"
    />
    {BUNTING.map((col, i) => {
      const t = (i + 0.5) / 9,
        X = (1 - t) ** 2 * 0.4 + 2 * t * (1 - t) * 5 + t * t * 9.6,
        Y = (1 - t) ** 2 * 5.7 + 2 * t * (1 - t) * 4.7 + t * t * 5.7;
      return (
        <polygon
          key={i}
          points={`${X - 0.28},${Y} ${X + 0.28},${Y} ${X},${Y - 0.55}`}
          fill={col}
        />
      );
    })}
  </g>
);

// Clickable wrapper: keyboard + tap + hover/selected highlight (.hl is drawn by museum.css)
function Exhibit({ index, selected, label, onSelect, children, hit }) {
  const go = () => onSelect(index);
  return (
    <g
      className={`exh${selected ? " sel" : ""}`}
      role="button"
      tabIndex={0}
      aria-label={label}
      aria-pressed={selected}
      onClick={go}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          go();
        }
      }}
    >
      {children}
      {hit}
    </g>
  );
}

// exhibits: [{photo, label}] (max 3). slot 0 = right wall, slot 1 = left wall, slot 2 = glass case.
export default function IsoRoom({ exhibits, selected, onSelect }) {
  const [e0, e1, e2] = exhibits;
  const hexa = pts(
    P(0, 0, H),
    P(W, 0, H),
    P(W, 0, -0.6),
    P(W, W, -0.6),
    P(0, W, -0.6),
    P(0, W, H)
  );
  const wallExhibit = (e, i, u, v, w, h) => (
    <Exhibit
      index={i}
      selected={selected === i}
      label={e ? e.label : `Empty slot ${i + 1}`}
      onSelect={e ? onSelect : () => {}}
      hit={
        <rect
          className="hl"
          x={u - 0.12}
          y={v - 0.72}
          width={w + 0.24}
          height={h + 0.84}
          rx=".1"
          fill="none"
        />
      }
    >
      <FramedPhoto id={i} u={u} v={v} w={w} h={h} photo={e?.photo} />
      <Plate u={u + w / 2} v={v} n={i + 1} />
    </Exhibit>
  );
  // glass case geometry
  const cx = 3.3,
    cy = 4.2,
    cd = 2.5,
    pz = 0.9,
    gh = 2.4,
    gz1 = pz + gh,
    x1 = cx + cd,
    y1 = cy + cd;
  const glass = (p, fill) => (
    <polygon
      points={pts(...p)}
      fill={fill}
      stroke="#fff"
      strokeOpacity=".7"
      strokeWidth="1"
    />
  );
  return (
    <svg
      className="mz-svg"
      viewBox="164 28 552 532"
      role="group"
      aria-label="Isometric museum room. Tap an exhibit to read its placard."
    >
      <defs>
        <pattern id="mz-ck" width="2" height="2" patternUnits="userSpaceOnUse">
          <rect width="2" height="2" fill="#efe6d2" />
          <rect width="1" height="1" fill="#d3c6aa" />
          <rect x="1" y="1" width="1" height="1" fill="#d3c6aa" />
        </pattern>
        <radialGradient id="mz-pool">
          <stop offset="0" stopColor="#fff3c4" stopOpacity=".55" />
          <stop offset="1" stopColor="#fff3c4" stopOpacity="0" />
        </radialGradient>
      </defs>
      <polygon
        points={hexa}
        fill="#2a1d33"
        stroke="#2a1d33"
        strokeWidth="16"
        strokeLinejoin="round"
      />
      {/* left wall (u grows toward the back corner) */}
      <g transform={LEFT}>
        <rect width={W} height={H} fill="#2f6f6a" />
        <rect width={W} height="1.5" fill="#245552" />
        <rect y="1.5" width={W} height=".08" fill={GOLD} />
        <rect y={H - 0.5} width={W} height=".06" fill={GOLD} />
        <Deco u={1} v={2.5} w={2} h={1.8} art={abst} />
        <Deco u={3.3} v={2.2} w={1.5} h={2.2} art={canArt} />
        <Cone u={1} w={2} v={4.3} />
        <Cone u={3.3} w={1.5} v={4.4} />
        <Cone u={5.2} w={3.6} v={4.7} on={selected === 1} />
        <Bunting />
        {wallExhibit(e1, 1, 5.2, 2.0, 3.6, 2.7)}
      </g>
      {/* right wall */}
      <g transform={RIGHT}>
        <rect width={W} height={H} fill="#3a8680" />
        <rect width={W} height="1.5" fill="#2c6a66" />
        <rect y="1.5" width={W} height=".08" fill={GOLD} />
        <rect y={H - 0.5} width={W} height=".06" fill={GOLD} />
        <Deco u={5.5} v={2.2} w={1.4} h={2.2} art={duckArt} />
        <Cone u={1.2} w={3.6} v={4.7} on={selected === 0} />
        <Cone u={5.5} w={1.4} v={4.4} />
        <Banner u={7.5} w={1.2} l={2.8} col="#7a2e3a" />
        <Banner u={9.0} w={0.8} l={2.1} col="#2f4f7a" />
        {wallExhibit(e0, 0, 1.2, 2.0, 3.6, 2.7)}
      </g>
      {/* floor, rug, light pools */}
      <g transform={FLOOR}>
        <rect width={W} height={W} fill="url(#mz-ck)" />
        <rect x="2" y="2.6" width="6.2" height="5.4" fill="#7a2e3a" />
        <rect
          x="2.15"
          y="2.75"
          width="5.9"
          height="5.1"
          fill="none"
          stroke={GOLD}
          strokeWidth=".08"
          strokeDasharray=".3 .15"
        />
        <ellipse
          cx={cx + cd / 2}
          cy={cy + cd / 2}
          rx="2"
          ry="2"
          fill="url(#mz-pool)"
        />
      </g>
      <polygon
        points={pts(P(0, W, 0), P(W, W, 0), P(W, W, -0.6), P(0, W, -0.6))}
        fill="#5b4466"
      />
      <polygon
        points={pts(P(W, 0, 0), P(W, W, 0), P(W, W, -0.6), P(W, 0, -0.6))}
        fill="#47334f"
      />
      <Box
        x={0.5}
        y={2.4}
        dx={1}
        dy={2.6}
        h={0.55}
        top="#7a2e3a"
        left="#5d2230"
        right="#4c1b27"
      />
      {/* glass case = exhibit 3 */}
      <Exhibit
        index={2}
        selected={selected === 2}
        label={e2 ? e2.label : "Empty slot 3"}
        onSelect={e2 ? onSelect : () => {}}
        hit={
          <polygon
            className="hl"
            points={pts(
              P(cx, y1, pz),
              P(x1, y1, pz),
              P(x1, cy, pz),
              P(x1, cy, gz1),
              P(cx, cy, gz1),
              P(cx, y1, gz1)
            )}
            fill="none"
          />
        }
      >
        <Box
          x={cx}
          y={cy}
          dx={cd}
          dy={cd}
          h={pz}
          top="#e9e0cf"
          left="#cfc4ad"
          right="#b9ad95"
        />
        <g transform={plane(cx + 0.3, cy + cd / 2, pz + 0.12)}>
          <FramedPhoto id={2} u={0} v={0} w={1.9} h={1.5} photo={e2?.photo} />
        </g>
        {glass(
          [P(cx, y1, pz), P(x1, y1, pz), P(x1, y1, gz1), P(cx, y1, gz1)],
          "rgba(191,233,255,.30)"
        )}
        {glass(
          [P(x1, cy, pz), P(x1, y1, pz), P(x1, y1, gz1), P(x1, cy, gz1)],
          "rgba(159,216,245,.38)"
        )}
        {glass(
          [P(cx, cy, gz1), P(x1, cy, gz1), P(x1, y1, gz1), P(cx, y1, gz1)],
          "rgba(232,248,255,.42)"
        )}
        <polygon
          points={pts(
            P(cx + 0.15, y1, pz + 0.2),
            P(cx + 0.5, y1, pz + 0.2),
            P(cx + 0.5, y1, gz1 - 0.2),
            P(cx + 0.15, y1, gz1 - 0.2)
          )}
          fill="#fff"
          fillOpacity=".3"
        />
        <g transform={plane(cx + cd / 2, y1, 0.2)}>
          <rect x="-.36" y="0" width=".72" height=".42" rx=".06" fill={GOLD} />
          <g transform="translate(0 .12) scale(1 -1)">
            <text
              textAnchor="middle"
              fontSize=".3"
              fontWeight="700"
              fill="#2a1d33"
              fontFamily="Georgia,serif"
            >
              3
            </text>
          </g>
        </g>
      </Exhibit>
    </svg>
  );
}
