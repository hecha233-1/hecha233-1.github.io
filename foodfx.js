/* foodfx.js — 首页点阵食物纹理层：不写字，只用 56 张菜品照片的一点像素做点阵背景 */
(() => {
  const cv = document.getElementById('foodfx');
  if (!cv) return;
  const ctx = cv.getContext('2d', { alpha: true });
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const PICK = 10;            // 用 10 张图做纹理
  const TILE = 190;           // 每张图采样后的方块边长（css px）
  const STEP = 6;             // 点阵间距
  const DOT = 1.35;           // 点半径

  let tiles = [];             // {canvas, blob, x, y, a}
  let W = 0, H = 0, DPR = Math.min(devicePixelRatio || 1, 2);
  let ready = false, t0 = performance.now();

  function sample(img) {
    // 把图缩到 TILE 网格，再按 STEP 采样成点
    const n = Math.round(TILE / STEP);
    const off = document.createElement('canvas');
    off.width = n; off.height = n;
    const c = off.getContext('2d');
    c.drawImage(img, 0, 0, n, n);
    const d = c.getImageData(0, 0, n, n).data;

    const dots = document.createElement('canvas');
    dots.width = n * STEP; dots.height = n * STEP;
    const dc = dots.getContext('2d');
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        const i = (y * n + x) * 4;
        const r = d[i], g = d[i + 1], b = d[i + 2], a = d[i + 3];
        if (a < 40) continue;
        const lum = (r * 0.299 + g * 0.587 + b * 0.114) / 255;
        if (lum < 0.10) continue;                     // 太黑的点不画，留出负空间
        dc.beginPath();
        dc.fillStyle = `rgba(${r},${g},${b},${(0.10 + lum * 0.55).toFixed(3)})`;
        dc.arc(x * STEP + STEP / 2, y * STEP + STEP / 2, DOT, 0, 6.2832);
        dc.fill();
      }
    }
    return dots;
  }

  function layout() {
    const r = cv.getBoundingClientRect();
    W = r.width || innerWidth;
    H = r.height || innerHeight;
    cv.width = Math.round(W * DPR);
    cv.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);

    const cols = Math.ceil(W / (TILE * 0.86)) + 1;
    const rows = Math.ceil(H / (TILE * 0.86)) + 1;
    tiles.forEach(t => { if (!t.blob) t.blob = sample(t.img); });
    // 重新铺位
    tiles.forEach((t, i) => {
      const cx = (i % cols) * TILE * 0.86;
      const cy = Math.floor(i / cols) * TILE * 0.86;
      t.x = cx - TILE * 0.2;
      t.y = cy - TILE * 0.2;
    });
  }

  function frame(ts) {
    const t = (ts - t0) / 1000;
    ctx.clearRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'lighter';
    for (const tl of tiles) {
      if (!tl.blob) continue;
      const dx = Math.sin(t * 0.05 + tl.ph) * 14;
      const dy = Math.cos(t * 0.04 + tl.ph * 1.3) * 10;
      ctx.globalAlpha = 0.5 + 0.22 * Math.sin(t * 0.35 + tl.ph);   // 呼吸
      ctx.drawImage(tl.blob, tl.x + dx, tl.y + dy);
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    if (!reduced) requestAnimationFrame(frame);
  }

  function boot(files) {
    let left = files.length;
    tiles = files.map((f, i) => {
      const img = new Image();
      img.onload = img.onerror = () => {
        if (--left === 0) { ready = true; layout(); requestAnimationFrame(frame); }
      };
      img.src = `assets/food/${f}`;
      return { img, blob: null, x: 0, y: 0, ph: i * 0.9 };
    });
  }

  // 从 window.DISHES（data.js）里随机挑 10 张，避免和当前对局重复
  const all = (window.DISHES || []).map(d => (d.img || '').split('/').pop()).filter(Boolean);
  const pick = [];
  while (all.length && pick.length < PICK) {
    pick.push(all.splice(Math.floor(Math.random() * all.length), 1)[0]);
  }
  if (pick.length) boot(pick);

  // DEBUG_TITLE：本机预览时把点阵状态写进标题，方便核对（正式域名不触发）
  if (location.hostname === '127.0.0.1') {
    setTimeout(() => {
      const g = cv.getContext('2d');
      let lit = 0;
      try {
        const S = Math.min(200, cv.width, cv.height);
        const d = g.getImageData(Math.max(0,(cv.width-S)/2), Math.max(0,(cv.height-S)/2), S, S).data;
        for (let i = 3; i < d.length; i += 4) if (d[i] > 6) lit++;
      } catch (e) { document.title = 'foodfx ERR ' + e.message; return; }
      document.title = 'foodfx tiles=' + tiles.filter(t => t.blob).length + ' lit=' + lit + ' ' + document.title;
    }, 2500);
  }

  addEventListener('resize', () => { if (ready) layout(); }, { passive: true });
})();
