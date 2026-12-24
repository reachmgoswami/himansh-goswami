/* The animated child in the Wiggle Break. It is drawn here (no video or GIF files), so it always shows exactly the
   move he has to do, and it works without internet.
   A move is a loop of poses: [when (0 to 1), pose]. Angles are in degrees: 0 = pointing down, 90 = out to the side
   (forward, when seen from the side), 180 = up. Each arm and leg is [upper part, lower part]. */
const MOVE_ART = (() => {
  const STAND = { x: 0, up: 0, lean: 0, turn: 0, clap: 0, al: [18, 12], ar: [18, 12], ll: [4, 2], lr: [4, 2] };
  const both = (a, l) => ({ ...(a ? { al: a, ar: a } : {}), ...(l ? { ll: l, lr: l } : {}) });
  const MOVES = {
    frog: { frames: [[0, both([12, 0], [78, -52])], [0.18, both([12, 0], [82, -58])], [0.42, { ...both([150, 160], [22, 6]), up: 50 }], [0.68, both([20, 5], [70, -46])], [1, both([12, 0], [78, -52])]] },
    flamingo: { frames: [[0, { ...both([92, 96]), lean: -3, ll: [3, 0], lr: [66, -72] }], [0.5, { ...both([84, 78]), lean: 3, ll: [0, 3], lr: [66, -72] }], [1, { ...both([92, 96]), lean: -3, ll: [3, 0], lr: [66, -72] }]] },
    trunk: { side: true, frames: [[0, { lean: 48, al: [-32, -40], ar: [-26, -34], ll: [-10, -14], lr: [16, 6] }], [0.5, { lean: 48, al: [44, 62], ar: [50, 68], ll: [-10, -14], lr: [16, 6] }], [1, { lean: 48, al: [-32, -40], ar: [-26, -34], ll: [-10, -14], lr: [16, 6] }]] },
    kangaroo: { side: true, frames: [[0, { ...both([28, 112], [38, -34]), lean: 14 }], [0.45, { ...both([36, 124], [6, -8]), lean: 6, up: 44 }], [0.8, { ...both([26, 108], [44, -40]), lean: 16 }], [1, { ...both([28, 112], [38, -34]), lean: 14 }]] },
    bear: { frames: [[0, { ...both([62, 132]), lean: -9, ll: [6, 2], lr: [72, -28] }], [0.3, { ...both([56, 120]), lean: 0, ll: [10, 4], lr: [10, 4] }], [0.5, { ...both([62, 132]), lean: 9, ll: [72, -28], lr: [6, 2] }], [0.8, { ...both([56, 120]), lean: 0, ll: [10, 4], lr: [10, 4] }], [1, { ...both([62, 132]), lean: -9, ll: [6, 2], lr: [72, -28] }]] },
    butterfly: { frames: [[0, both([38, 48], [8, 4])], [0.5, { ...both([128, 138], [8, 4]), up: 5 }], [1, both([38, 48], [8, 4])]] },
    snake: { frames: [[0, { ...both([166, 214]), x: 16, lean: -20 }], [0.5, { ...both([166, 214]), x: -16, lean: 20 }], [1, { ...both([166, 214]), x: 16, lean: -20 }]] },
    star: { frames: [[0, both([14, 8], [2, 2])], [0.25, { ...both([85, 90], [18, 16]), up: 26 }], [0.45, both([142, 146], [32, 30])], [0.55, both([142, 146], [32, 30])], [0.78, { ...both([85, 90], [18, 16]), up: 26 }], [1, both([14, 8], [2, 2])]] },
    turtle: { side: true, frames: [[0, { x: -8, lean: 20, al: [30, 60], ar: [-12, 14], ll: [-20, -34], lr: [26, 8] }], [0.25, { x: 0, lean: 16, al: [10, 40], ar: [10, 40], ll: [22, -34], lr: [2, 0] }], [0.5, { x: 8, lean: 20, al: [-12, 14], ar: [30, 60], ll: [26, 8], lr: [-20, -34] }], [0.75, { x: 0, lean: 16, al: [10, 40], ar: [10, 40], ll: [2, 0], lr: [22, -34] }], [1, { x: -8, lean: 20, al: [30, 60], ar: [-12, 14], ll: [-20, -34], lr: [26, 8] }]] },
    reach: { side: true, frames: [[0, both([152, 164], [2, 0])], [0.25, both([152, 164], [2, 0])], [0.55, { ...both([-28, -34], [-6, 0]), lean: 92 }], [0.75, { ...both([-28, -34], [-6, 0]), lean: 92 }], [1, both([152, 164], [2, 0])]] },
    clap: { frames: [[0, both([62, 176])], [0.42, { ...both([22, -116]), clap: 1 }], [0.56, { ...both([22, -116]), clap: 1 }], [1, both([62, 176])]] },
    circle: { frames: [[0, { ...both([70, 78], [8, 2]), turn: 0 }], [1, { ...both([70, 78], [8, 2]), turn: 360 }]], steady: true },
  };

  const rad = (d) => (d * Math.PI) / 180;
  const mix = (a, b, k) => (Array.isArray(a) ? a.map((v, i) => v + (b[i] - v) * k) : a + (b - a) * k);
  function poseAt(m, t) {
    let i = 0;
    while (i < m.frames.length - 2 && t >= m.frames[i + 1][0]) i++;
    const [t0, p0] = m.frames[i], [t1, p1] = m.frames[i + 1];
    let k = Math.min(1, Math.max(0, (t - t0) / (t1 - t0)));
    if (!m.steady) k = (1 - Math.cos(k * Math.PI)) / 2; // start and stop gently
    return Object.fromEntries(Object.keys(STAND).map((key) => [key, mix(p0[key] ?? STAND[key], p1[key] ?? STAND[key], k)]));
  }

  const GROUND = 270, LEG = 37, ARM = 38, TORSO = 58;
  function draw(p, side) {
    const c = side ? 1 : Math.cos(rad(p.turn)), s = Math.sin(rad(p.turn));
    // Bend of one limb: from a point, two parts, pointing out to its own side (or forward, seen from the side).
    const limb = (x, y, [a, b], len, dir) => {
      const x1 = x + dir * len * Math.sin(rad(a)), y1 = y + len * Math.cos(rad(a));
      return [[x, y], [x1, y1], [x1 + dir * len * Math.sin(rad(b)), y1 + len * Math.cos(rad(b))]];
    };
    const drop = ([a, b]) => LEG * (Math.cos(rad(a)) + Math.cos(rad(b)));
    const L = side ? 1 : -c, R = side ? 1 : c;
    const hx = 150 + p.x, hy = GROUND - 7 - Math.max(drop(p.ll), drop(p.lr)) - p.up; // the lower foot stands on the ground
    const sx = hx + TORSO * Math.sin(rad(p.lean)), sy = hy - TORSO * Math.cos(rad(p.lean));
    const wide = side ? 0 : 20, hip = side ? 0 : 11;
    const legL = limb(hx + L * hip, hy, p.ll, LEG, L), legR = limb(hx + R * hip, hy, p.lr, LEG, R);
    const armL = limb(sx + L * wide, sy + 6, p.al, ARM, L), armR = limb(sx + R * wide, sy + 6, p.ar, ARM, R);
    const line = (pts, col, w) => `<polyline points="${pts.map((q) => q.map((v) => v.toFixed(1)).join(",")).join(" ")}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
    const leg = (q, col) => line(q, col, 17) + `<ellipse cx="${q[2][0] + (side ? 5 : 0)}" cy="${q[2][1] + 1}" rx="${side ? 13 : 11}" ry="7" fill="#e53935"/>`;
    const arm = (q, col) => line(q, col, 12) + line([q[0], [(q[0][0] + q[1][0]) / 2, (q[0][1] + q[1][1]) / 2]], "#ffb300", 16) + `<circle cx="${q[2][0]}" cy="${q[2][1]}" r="8" fill="${col}"/>`;
    const nx = sx + 31 * Math.sin(rad(p.lean * 0.8)), ny = sy - 31 * Math.cos(rad(p.lean * 0.8));
    const facing = side ? 1 : c, look = side ? 11 : s * 16;
    const face = facing > -0.15 ? `<g transform="rotate(${p.lean * 0.8} ${nx} ${ny})">
        <circle cx="${nx - 9 + look}" cy="${ny - 1}" r="3.4" fill="#2b2d42"/><circle cx="${nx + 9 + look * (side ? 0.8 : 1)}" cy="${ny - 1}" r="3.4" fill="#2b2d42"/>
        <path d="M${nx - 8 + look} ${ny + 9} q8 9 16 0" fill="none" stroke="#b23b3b" stroke-width="3" stroke-linecap="round"/>
        <path d="M${nx - 27} ${ny - 4} a27 27 0 0 1 54 0 q-12 -14 -27 -13 q-15 -1 -27 13z" fill="#4e342e"/></g>`
      : `<circle cx="${nx}" cy="${ny - 1}" r="27" fill="#4e342e"/>`;
    const sparks = p.clap > 0.8 ? [-50, -90, -130].map((a) => { const x = sx, y = sy + 22; return `<line x1="${x + 20 * Math.cos(rad(a))}" y1="${y + 20 * Math.sin(rad(a))}" x2="${x + 34 * Math.cos(rad(a))}" y2="${y + 34 * Math.sin(rad(a))}" stroke="#ff7043" stroke-width="5" stroke-linecap="round"/>`; }).join("") : "";
    const torso = line([[hx, hy - 6], [sx, sy + 12]], "#ffb300", side ? 32 : 30 + 14 * Math.abs(c));
    return `<ellipse cx="${hx}" cy="${GROUND + 2}" rx="${46 - p.up * 0.35}" ry="8" fill="rgba(43,45,66,.16)"/>`
      + (side ? arm(armL, "#d99a6c") + leg(legL, "#2f6fb5") + leg(legR, "#3f8ae0") : leg(legL, "#3f8ae0") + leg(legR, "#3f8ae0"))
      + torso + `<circle cx="${nx}" cy="${ny}" r="27" fill="#e8ae80"/>` + face
      + (side ? arm(armR, "#e8ae80") : arm(armL, "#e8ae80") + arm(armR, "#e8ae80")) + sparks;
  }

  /* The moving picture: figure(name, how long one loop takes in ms). It stops by itself when it leaves the screen.
     (It also moves when the device asks for less motion, because the movement is the instruction.) */
  function figure(name, loop) {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "20 -12 260 297");
    svg.setAttribute("class", "move-figure");
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", "A child showing the move");
    const m = MOVES[name], t0 = performance.now();
    const step = (t, first) => {
      if (!first && !svg.isConnected) return;
      svg.innerHTML = draw(poseAt(m, ((Math.max(0, t - t0)) % loop) / loop), m.side);
      requestAnimationFrame(step);
    };
    step(t0, true);
    return svg;
  }
  return { figure, still: (name, t) => draw(poseAt(MOVES[name], t), MOVES[name].side), names: Object.keys(MOVES) };
})();
