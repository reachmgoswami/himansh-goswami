/* Small QR code generator (byte mode, error correction level M, versions 1–10).
   Works in the browser (window.QR) and in Node (require("./js/qr.js")).
   QR.matrix(text) -> 2D array of booleans (true = dark)
   QR.svg(text)    -> SVG string */
(function (root) {
  // [error-correction codewords per block, [[number of blocks, data codewords per block], ...]]
  const EC_M = {
    1: [10, [[1, 16]]], 2: [16, [[1, 28]]], 3: [26, [[1, 44]]], 4: [18, [[2, 32]]], 5: [24, [[2, 43]]],
    6: [16, [[4, 27]]], 7: [18, [[4, 31]]], 8: [22, [[2, 38], [2, 39]]], 9: [22, [[3, 36], [2, 37]]], 10: [26, [[4, 43], [1, 44]]],
  };
  const ALIGN = { 1: [], 2: [6, 18], 3: [6, 22], 4: [6, 26], 5: [6, 30], 6: [6, 34], 7: [6, 22, 38], 8: [6, 24, 42], 9: [6, 26, 46], 10: [6, 28, 50] };

  // Galois field GF(256) arithmetic
  const EXP = new Array(512), LOG = new Array(256);
  for (let i = 0, x = 1; i < 255; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x & 0x100) x ^= 0x11d; }
  for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];
  const mul = (a, b) => (a && b ? EXP[LOG[a] + LOG[b]] : 0);

  function rsEncode(data, n) {
    let g = [1];
    for (let i = 0; i < n; i++) {
      const ng = new Array(g.length + 1).fill(0);
      for (let j = 0; j < g.length; j++) { ng[j] ^= g[j]; ng[j + 1] ^= mul(g[j], EXP[i]); }
      g = ng;
    }
    const res = data.concat(new Array(n).fill(0));
    for (let i = 0; i < data.length; i++) {
      const c = res[i];
      if (c) for (let j = 0; j < g.length; j++) res[i + j] ^= mul(g[j], c);
    }
    return res.slice(data.length);
  }

  const dataCap = (v) => EC_M[v][1].reduce((a, [n, len]) => a + n * len, 0);

  function codewords(text) {
    const bytes = Array.from(typeof TextEncoder !== "undefined" ? new TextEncoder().encode(text) : Buffer.from(text, "utf8"));
    let ver = 1;
    while (ver <= 10 && 4 + (ver < 10 ? 8 : 16) + 8 * bytes.length > dataCap(ver) * 8) ver++;
    if (ver > 10) throw new Error("Text too long for this QR generator");
    const cap = dataCap(ver);
    const bits = [];
    const put = (v, n) => { for (let i = n - 1; i >= 0; i--) bits.push((v >>> i) & 1); };
    put(4, 4); // byte mode
    put(bytes.length, ver < 10 ? 8 : 16);
    bytes.forEach((b) => put(b, 8));
    put(0, Math.min(4, cap * 8 - bits.length));
    while (bits.length % 8) bits.push(0);
    const data = [];
    for (let i = 0; i < bits.length; i += 8) { let b = 0; for (let j = 0; j < 8; j++) b = (b << 1) | bits[i + j]; data.push(b); }
    for (let p = 0; data.length < cap; p++) data.push(p % 2 ? 0x11 : 0xec);

    const [ecLen, groups] = EC_M[ver];
    const blocks = [];
    let off = 0;
    for (const [n, len] of groups) for (let i = 0; i < n; i++) { const d = data.slice(off, off + len); off += len; blocks.push({ d, e: rsEncode(d, ecLen) }); }
    const out = [];
    const maxD = Math.max(...blocks.map((b) => b.d.length));
    for (let i = 0; i < maxD; i++) for (const b of blocks) if (i < b.d.length) out.push(b.d[i]);
    for (let i = 0; i < ecLen; i++) for (const b of blocks) out.push(b.e[i]);
    return { ver, out };
  }

  const MASKS = [
    (r, c) => (r + c) % 2 === 0, (r) => r % 2 === 0, (r, c) => c % 3 === 0, (r, c) => (r + c) % 3 === 0,
    (r, c) => (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0, (r, c) => ((r * c) % 2) + ((r * c) % 3) === 0,
    (r, c) => (((r * c) % 2) + ((r * c) % 3)) % 2 === 0, (r, c) => (((r + c) % 2) + ((r * c) % 3)) % 2 === 0,
  ];

  function matrix(text) {
    const { ver, out } = codewords(text);
    const size = 17 + 4 * ver;
    const m = Array.from({ length: size }, () => new Array(size).fill(false));
    const fn = Array.from({ length: size }, () => new Array(size).fill(false));
    const set = (r, c, v) => { m[r][c] = v; fn[r][c] = true; };

    // finder patterns + separators
    const finder = (r0, c0) => {
      for (let dr = -1; dr <= 7; dr++) for (let dc = -1; dc <= 7; dc++) {
        const r = r0 + dr, c = c0 + dc;
        if (r < 0 || c < 0 || r >= size || c >= size) continue;
        const inside = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
        const dark = inside && (dr === 0 || dr === 6 || dc === 0 || dc === 6 || (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4));
        set(r, c, dark);
      }
    };
    finder(0, 0); finder(0, size - 7); finder(size - 7, 0);

    // alignment patterns (not on top of finders)
    const al = ALIGN[ver];
    for (const r of al) for (const c of al) {
      if ((r < 9 && c < 9) || (r < 9 && c > size - 10) || (r > size - 10 && c < 9)) continue;
      for (let dr = -2; dr <= 2; dr++) for (let dc = -2; dc <= 2; dc++) set(r + dr, c + dc, Math.max(Math.abs(dr), Math.abs(dc)) !== 1);
    }
    // timing patterns
    for (let i = 0; i < size; i++) {
      if (!fn[6][i]) set(6, i, i % 2 === 0);
      if (!fn[i][6]) set(i, 6, i % 2 === 0);
    }

    // format & version information (x = column, y = row)
    const F = (mm, x, y, v) => { mm[y][x] = v; fn[y][x] = true; };
    const drawFormat = (mm, mask) => {
      const data = (0 << 3) | mask; // level M = 0
      let rem = data;
      for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
      const bits = ((data << 10) | rem) ^ 0x5412;
      const bit = (i) => ((bits >>> i) & 1) !== 0;
      for (let i = 0; i <= 5; i++) F(mm, 8, i, bit(i));
      F(mm, 8, 7, bit(6)); F(mm, 8, 8, bit(7)); F(mm, 7, 8, bit(8));
      for (let i = 9; i < 15; i++) F(mm, 14 - i, 8, bit(i));
      for (let i = 0; i < 8; i++) F(mm, size - 1 - i, 8, bit(i));
      for (let i = 8; i < 15; i++) F(mm, 8, size - 15 + i, bit(i));
      F(mm, 8, size - 8, true); // dark module
    };
    const drawVersion = (mm) => {
      if (ver < 7) return;
      let rem = ver;
      for (let i = 0; i < 12; i++) rem = (rem << 1) ^ ((rem >>> 11) * 0x1f25);
      const bits = (ver << 12) | rem;
      for (let i = 0; i < 18; i++) {
        const v = ((bits >>> i) & 1) !== 0, a = size - 11 + (i % 3), b = Math.floor(i / 3);
        F(mm, a, b, v); F(mm, b, a, v);
      }
    };
    drawFormat(m, 0); // reserve the areas
    drawVersion(m);

    // place data bits in the zig-zag order
    const bits = [];
    out.forEach((b) => { for (let i = 7; i >= 0; i--) bits.push((b >>> i) & 1); });
    let k = 0, up = true;
    for (let c = size - 1; c >= 1; c -= 2) {
      if (c === 6) c = 5;
      for (let i = 0; i < size; i++) {
        const r = up ? size - 1 - i : i;
        for (let j = 0; j < 2; j++) {
          const cc = c - j;
          if (fn[r][cc]) continue;
          m[r][cc] = k < bits.length ? bits[k] === 1 : false;
          k++;
        }
      }
      up = !up;
    }

    // try all 8 masks, keep the one with the lowest penalty
    let best = null, bestScore = Infinity;
    for (let mask = 0; mask < 8; mask++) {
      const mm = m.map((row) => row.slice());
      for (let r = 0; r < size; r++) for (let c = 0; c < size; c++) if (!fn[r][c] && MASKS[mask](r, c)) mm[r][c] = !mm[r][c];
      drawFormat(mm, mask);
      drawVersion(mm);
      const s = penalty(mm);
      if (s < bestScore) { bestScore = s; best = mm; }
    }
    return best;
  }

  function penalty(m) {
    const n = m.length;
    let score = 0, dark = 0;
    const lines = [];
    for (let i = 0; i < n; i++) { lines.push(m[i]); lines.push(m.map((row) => row[i])); }
    const pat = [true, false, true, true, true, false, true];
    for (const line of lines) {
      let run = 1;
      for (let i = 1; i <= n; i++) {
        if (i < n && line[i] === line[i - 1]) run++;
        else { if (run >= 5) score += 3 + (run - 5); run = 1; }
      }
      for (let i = 0; i + 7 <= n; i++) {
        if (!pat.every((p, j) => line[i + j] === p)) continue;
        const before = i >= 4 && [1, 2, 3, 4].every((j) => !line[i - j]);
        const after = i + 11 <= n && [7, 8, 9, 10].every((j) => !line[i + j]);
        if (before || after) score += 40;
      }
    }
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
      if (m[r][c]) dark++;
      if (r < n - 1 && c < n - 1 && m[r][c] === m[r][c + 1] && m[r][c] === m[r + 1][c] && m[r][c] === m[r + 1][c + 1]) score += 3;
    }
    score += Math.max(0, Math.ceil(Math.abs(dark * 20 - n * n * 10) / (n * n)) - 1) * 10;
    return score;
  }

  function svg(text, { quiet = 4, dark = "#22303c", light = "#ffffff" } = {}) {
    const m = matrix(text);
    const size = m.length + quiet * 2;
    let d = "";
    m.forEach((row, r) => row.forEach((v, c) => { if (v) d += `M${c + quiet},${r + quiet}h1v1h-1z`; }));
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" shape-rendering="crispEdges" role="img" aria-label="QR code"><rect width="${size}" height="${size}" fill="${light}"/><path d="${d}" fill="${dark}"/></svg>`;
  }

  // QR code drawn with text characters, for the Terminal
  function terminal(text) {
    const m = matrix(text);
    const q = 2, n = m.length + q * 2;
    const at = (r, c) => r >= q && c >= q && r < n - q && c < n - q && m[r - q][c - q];
    let s = "";
    for (let r = 0; r < n; r += 2) {
      let line = "";
      for (let c = 0; c < n; c++) {
        const top = at(r, c), bottom = at(r + 1, c);
        line += top && bottom ? "█" : top ? "▀" : bottom ? "▄" : " ";
      }
      // black on white, whatever the Terminal's own colours are
      s += "\x1b[30;47m" + line + "\x1b[0m\n";
    }
    return s;
  }

  const QR = { matrix, svg, terminal };
  if (typeof module !== "undefined" && module.exports) module.exports = QR;
  else root.QR = QR;
})(typeof window !== "undefined" ? window : globalThis);
