// Deterministic terrain so the prerendered artwork and hydrated page match.
function ridge(heights: number[], seed: number) {
  const y = (i: number) =>
    heights[Math.floor(i / 100)] * (1 - (i % 100) / 100) +
    (heights[Math.floor(i / 100) + 1] ?? 0) * ((i % 100) / 100);
  return (
    "M0 800 " +
    Array.from({ length: 801 }, (_, i) => {
      const x = i * 2;
      const rough =
        Math.sin(i * 0.087 + seed) * 9 +
        Math.sin(i * 0.28 + seed) * 4 +
        Math.sin(i * 1.67) * 2;
      return "L" + x + " " + Math.round(y(x) + rough);
    }).join("") +
    "V800Z"
  );
}
export function Dawn() {
  return (
    <svg
      className="dawn"
      viewBox="0 0 1600 800"
      preserveAspectRatio="none"
      aria-hidden
    >
      <defs>
        <linearGradient id="sky" x2="0" y2="1">
          <stop stopColor="#111831" />
          <stop offset=".4" stopColor="#49426c" />
          <stop offset=".69" stopColor="#f58d7c" />
          <stop offset="1" stopColor="#ffcc8b" />
        </linearGradient>
        <radialGradient id="haze">
          <stop stopColor="#ffdf8d" />
          <stop offset=".48" stopColor="#ff9364" stopOpacity=".62" />
          <stop offset="1" stopColor="#ef718a" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="shade">
          <stop stopColor="#10162e" />
          <stop offset=".32" stopColor="#11172f" stopOpacity=".94" />
          <stop offset=".62" stopColor="#161734" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path fill="url(#sky)" d="M0 0h1600v800H0z" />
      <ellipse cx="1010" cy="534" rx="740" ry="455" fill="url(#haze)" />
      <g fill="#fff">
        {Array.from({ length: 100 }, (_, i) => (
          <circle
            key={i}
            cx={(i * 173.8) % 1600}
            cy={(i * i * 33) % 356}
            r={i % 5 === 0 ? 1.5 : 0.8}
            opacity={0.18 + (i % 6) * 0.1}
          />
        ))}
      </g>
      <g className="sunrise">
        <circle cx="924" cy="500" r="89" fill="#ffebaf" />
        {[135, 182, 244, 322].map((r) => (
          <circle
            key={r}
            cx="924"
            cy="500"
            r={r}
            fill="none"
            stroke="#fff2c0"
            strokeOpacity=".32"
          />
        ))}
      </g>
      <path
        fill="#ab6272"
        d={ridge(
          [
            500, 530, 520, 495, 530, 500, 460, 420, 487, 530, 552, 509, 486,
            430, 460, 416, 399,
          ],
          5,
        )}
      />
      <path
        fill="#714566"
        d={ridge(
          [
            590, 542, 500, 530, 560, 530, 498, 534, 515, 560, 602, 577, 565,
            520, 490, 517, 452,
          ],
          3,
        )}
      />
      <path
        fill="#41345a"
        d={ridge(
          [
            564, 610, 560, 620, 600, 580, 570, 610, 626, 646, 669, 602, 644,
            580, 527, 550, 508,
          ],
          2,
        )}
      />
      <path
        fill="#21233f"
        d={ridge(
          [
            630, 635, 629, 666, 618, 613, 650, 660, 688, 710, 696, 662, 677,
            636, 602, 580, 570,
          ],
          1,
        )}
      />
      <path
        fill="#10162e"
        d={ridge(
          [
            720, 690, 668, 673, 693, 683, 730, 723, 743, 754, 733, 761, 738,
            704, 680, 624, 608,
          ],
          7,
        )}
      />
      <path className="shade" fill="url(#shade)" d="M0 0h1600v800H0z" />
    </svg>
  );
}
