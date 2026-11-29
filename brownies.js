'use strict';
/* =========================================================
   Proper fudgy brownies: a square pan, a dense slab that barely
   rises, a shiny crackly top, cut into squares with a gooey,
   dark, fudgy inside. Overbaking or whisking in air makes them
   cakey, and the judge says so.
   ========================================================= */

DEF.square = { name: 'Square brownie pan', cont: 1, recv: 1, pan: 1, pour: { max: 0, tilt: 1.6 }, tare: 450 };
RECT.square = { rx: 0.11, rz: 0.11, h: 0.045, cap: 1500 };
PAN_NAME.square = 'square brownie pan';
SPEC.square = { rad: 0.13, h: 0.045 };

/* ---------- textures ---------- */
const BROWNIE_TOP = canvTex(512, 512, (g, w, h) => {
  g.fillStyle = '#3e2416'; g.fillRect(0, 0, w, h);
  // the papery, shiny crust that cracks
  for (let i = 0; i < 70; i++) { const x = Math.random() * w, y = Math.random() * h, r = 20 + Math.random() * 60; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(105,66,44,.3)'); gr.addColorStop(1, 'rgba(105,66,44,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
  g.lineCap = 'round';
  for (let i = 0; i < 90; i++) {
    let x = Math.random() * w, y = Math.random() * h, a = Math.random() * TAU; g.strokeStyle = `rgba(28,14,8,${0.5 + Math.random() * 0.4})`; g.lineWidth = 1 + Math.random() * 2.2; g.beginPath(); g.moveTo(x, y);
    for (let k = 0; k < 6; k++) { a += (Math.random() - 0.5) * 1.4; x += Math.cos(a) * (8 + Math.random() * 18); y += Math.sin(a) * (8 + Math.random() * 18); g.lineTo(x, y); } g.stroke();
    g.strokeStyle = 'rgba(170,120,90,.35)'; g.lineWidth = 0.8; g.stroke();
  }
  for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(160,110,80,${Math.random() * 0.25})`; g.fillRect(Math.random() * w, Math.random() * h, 2, 1); }
}, [1, 1]);
const BROWNIE_CUT = canvTex(256, 256, (g, w, h) => {
  g.fillStyle = '#2f190f'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 160; i++) { const x = Math.random() * w, y = Math.random() * h, r = 4 + Math.random() * 14; g.fillStyle = `rgba(${Math.random() < 0.5 ? '70,40,26' : '22,11,6'},${0.25 + Math.random() * 0.3})`; g.beginPath(); g.ellipse(x, y, r, r * 0.7, Math.random() * 3, 0, TAU); g.fill(); }
  // melted chocolate chunks
  for (let i = 0; i < 14; i++) { const x = Math.random() * w, y = Math.random() * h; g.fillStyle = '#160a05'; g.beginPath(); g.ellipse(x, y, 6 + Math.random() * 6, 4 + Math.random() * 4, Math.random() * 3, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.12)'; g.beginPath(); g.ellipse(x - 2, y - 2, 2, 1.2, 0, 0, TAU); g.fill(); }
  for (let i = 0; i < 30; i++) { g.fillStyle = 'rgba(10,5,2,.6)'; g.beginPath(); g.arc(Math.random() * w, Math.random() * h, 0.8 + Math.random() * 1.2, 0, TAU); g.fill(); }
}, [1, 1]);
function brownieMats(b) {
  const bk = b.bake, over = clamp((bk.b - 1.15) / 0.4, 0, 1), dark = clamp(bk.brown, 0.6, 1.6);
  const tint = new THREE.Color(rgb(mixc([255, 240, 228], [200, 175, 150], over))).multiplyScalar(1 / Math.max(0.8, dark * 0.9));
  const top = new THREE.MeshPhysicalMaterial({ map: BROWNIE_TOP, color: tint, roughness: 0.42, clearcoat: lerp(0.8, 0.2, over), clearcoatRoughness: 0.25 });
  const cut = new THREE.MeshPhysicalMaterial({ map: BROWNIE_CUT, color: new THREE.Color(rgb(mixc([255, 255, 255], [230, 200, 175], over))), roughness: lerp(0.5, 0.85, over), clearcoat: lerp(0.35, 0, over), clearcoatRoughness: 0.5 });
  const side = new THREE.MeshStandardMaterial({ map: BROWNIE_CUT, color: new THREE.Color(0x9a8070), roughness: 0.8 });
  return { top, cut, side };
}
const pieceH = b => clamp((b.m.vol() / Math.max(1, b.count || 9)) * 1e-6 / (0.07 * 0.07) * 1.1, 0.014, 0.034);

/* ---------- the pan ---------- */
const _bimBr = buildItemModel;
buildItemModel = function (it) {
  if (it.kind !== 'square') return _bimBr(it);
  const g = new THREE.Group(); it.parts = {}; const add = m => (g.add(m), m);
  const metal = new THREE.MeshStandardMaterial({ color: 0x55585c, metalness: 0.7, roughness: 0.45 });
  add(box(0.24, 0.003, 0.24, metal, 0, 0.0015, 0));
  [[0, 0.1185, 0.24, 0.003], [0, -0.1185, 0.24, 0.003], [0.1185, 0, 0.003, 0.24], [-0.1185, 0, 0.003, 0.24]].forEach(([x, z, w, d]) => add(box(w, 0.045, d, metal, x, 0.0225, z)));
  it.parts.batter = add(mesh(new THREE.BoxGeometry(0.232, 1, 0.232), [null, null, null, null, null, null].map(() => new THREE.MeshPhysicalMaterial({ color: 0x3a2014, roughness: 0.35, clearcoat: 0.5 })), 0, 0, 0));
  it.parts.batter.visible = false;
  g.traverse(o => { if (o.isMesh) o.userData.item = it; });
  return g;
};
const _syncItemBr = syncItem;
syncItem = function (it) {
  _syncItemBr(it);
  if (it.kind !== 'square' || !it.parts || !it.parts.batter) return;
  const P = it.parts, m = it.m, show = m && m.total() > 1; P.batter.visible = show; if (!show) return;
  const bk = it.bake, hh = Math.max(0.002, m.vol() * 1e-6 / (0.232 * 0.232) * (1 + (bk ? bk.rise * 0.3 : 0)));
  P.batter.scale.y = hh; P.batter.position.y = 0.003 + hh / 2;
  const mats = P.batter.material, baked = bk && bk.b > 0.4;
  if (baked && mats[2].map !== BROWNIE_TOP) { mats[2].map = BROWNIE_TOP; mats[2].color.set(0xffffff); mats[2].needsUpdate = true; }
  if (!baked) { mats.forEach(x => { x.map = null; x.color = new THREE.Color(rgb(m.color())); x.needsUpdate = true; }); }
};
// it lives in the drawer with the Dutch oven
const _build3Br = build3;
function addSquarePan() {
  if (items.some(i => i.kind === 'square')) return;
  const d = DRW[3], dutch = items.find(i => i.kind === 'dutch');
  if (dutch) { dutch.p.x = d.x + 0.14; dutch.home.p.x = dutch.p.x; }
  const it = mk3('square', d.x - 0.14, d.floor, 0.07, 'drawer'); it.drawer = 3; it.dz = 0.07; it.home = { p: it.p.clone(), zone: 'drawer', drawer: 3, dz: 0.07 };
}
build3 = function () { _build3Br(); addSquarePan(); };
addSquarePan();
const _hoverBr = hover3;
hover3 = function () { const h = _hoverBr(); return h && /Dutch oven$/.test(h) && /drawer/.test(h) ? h + ', square brownie pan' : h; };

/* ---------- baking: dense, barely rises ---------- */
const _bakeStepBr = bakeStep;
bakeStep = function (it, dtMin) {
  if (it.kind === 'square' && !it.bake && OV.temp >= 60 && it.m && it.m.total() > 20) {
    const R0 = recipe && recipe.product === 'brownie' ? recipe : null;
    it.bake = { type: 'brownie', b: 0, brown: 0, rise: 0, spread: 0, ideal: R0 ? R0.temp : 175, time: R0 ? R0.time : 25, tsum: 0, ttime: 0 };
  }
  _bakeStepBr(it, dtMin);
  if (it.bake && it.bake.type === 'brownie') it.bake.rise = Math.min(it.bake.rise, 0.06 + (it.m.whip || 0) * 0.3);
};
const _turnOutBr = turnOut;
turnOut = function (pan, tgt) {
  if (pan.kind !== 'square') return _turnOutBr(pan, tgt);
  const pos = tgt.h ? V3(tgt.h.p.x, hostTop(tgt.h), tgt.h.p.z) : V3(pan.p.x, CT, clamp(pan.p.z, -0.2, 0.2));
  const b = mkBake('brownies', pan, pos, tgt.h || null); b.count = 9; b.cut = false; b.temp = pan.temp; refreshDims(b);
  pan.m = new Mix(); pan.bake = null;
  SFX.thunk(0.8); say('Turned out. Cut it into squares with the bread knife.', 2.5);
};

/* ---------- the slab and its squares ---------- */
PIECE_SHAPES.push('brownies');
const _bakeDimsBr = bakeDims;
bakeDims = function (b) {
  if (b.shape !== 'brownies') return _bakeDimsBr(b);
  const h = pieceH(b); if ((b.count || 9) === 1) return { rx: 0.034, rz: 0.034, h };
  return { rx: 0.108, rz: 0.108, h };
};
const BR_SPOTS = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) BR_SPOTS.push([(c - 1) * 0.071, (r - 1) * 0.071]);
const _rebuildBakeBr = rebuildBake;
rebuildBake = function (b) {
  if (b.shape !== 'brownies') return _rebuildBakeBr(b);
  if (b.count == null) b.count = 9;
  const g = b.model; for (let i = g.children.length - 1; i >= 0; i--) if (g.children[i] !== b.decoG) g.remove(g.children[i]);
  const M = brownieMats(b), h = pieceH(b), cut = b.cut || b.count < 9;
  const put = (m, i) => { m.userData.item = b; if (i != null) m.userData.piece = i; g.add(m); return m; };
  if (!cut) {
    const s = mesh(new THREE.BoxGeometry(0.212, h, 0.212), [M.side, M.side, M.top, M.side, M.side, M.side], 0, h / 2, 0); put(s);
  } else if (b.count === 1) {
    put(mesh(new THREE.BoxGeometry(0.066, h, 0.066), [M.cut, M.cut, M.top, M.side, M.cut, M.cut], 0, h / 2, 0), 0);
  } else {
    for (let i = 0; i < b.count; i++) {
      const s = BR_SPOTS[i % 9], up = Math.floor(i / 9) * h, m = mesh(new THREE.BoxGeometry(0.066, h, 0.066), [M.cut, M.cut, M.top, M.side, M.cut, M.cut], s[0] * (b.cut && b.count === 9 && !b.plated ? 1.03 : 1), up + h / 2, s[1] * (b.cut && b.count === 9 && !b.plated ? 1.03 : 1));
      m.rotation.y = (i % 3 - 1) * 0.02; put(m, i);
    }
  }
  b.topY = h * Math.ceil(b.count / 9);
  b.builtSig = rebuildSig(b);
};
const _canTakePieceBr = canTakePiece;
canTakePiece = function (hit) { const it = hit.it; if (it && it.kind === 'bake' && it.shape === 'brownies' && !it.cut && it.count === 9) return false; return _canTakePieceBr(hit); };

/* ---------- cutting the slab into squares ---------- */
const BRC = { b: null, anim: null };
function brownieGrid(b) {
  const h = pieceH(b) + 0.003, e = 0.106;
  return [-0.0355, 0.0355].flatMap(c => [[V3(c, h, -e), V3(c, h, e)], [V3(-e, h, c), V3(e, h, c)]]);
}
const _decoToolBr = decoTool;
decoTool = function (it, dt) {
  const d = DEF[it.kind];
  const b = d.knife && bakesOf('brownies').find(x => !x.cut && x.count === 9 && x.zone !== 'held' && visible3(x) && Math.hypot(x.p.x - it.p.x, x.p.z - it.p.z) < 0.25);
  if (!b) { if (BRC.b) brownieGridHide(BRC.b); BRC.b = null; return _decoToolBr(it, dt); }
  BRC.b = b; it.cutPose = null;
  brownieGrid(b).forEach((pts, i) => { const L = dashLine(b, 'grid' + i, pts); if (L.parent !== b.root) b.root.add(L); });
  const top = b.p.y + pieceH(b);
  if (BRC.anim) {
    const A = BRC.anim; A.t += dt; const line = Math.min(3, Math.floor(A.t / 0.35)), k = (A.t % 0.35) / 0.35;
    const pts = brownieGrid(b)[line], p0 = pts[0], p1 = pts[1], lp = p0.clone().lerp(p1, k), w = worldOf(b, lp.x, lp.z);
    it.p.set(w.x, top + 0.01 - Math.sin(k * Math.PI) * 0.012, w.z); if (Math.random() < 0.4) sNoise(0.04, 1200, 3, 0.12);
    if (A.t >= 1.4) { BRC.anim = null; b.cut = true; rebuildBake(b); brownieGridHide(b); SFX.scrape && SFX.scrape(); say('Cut into 9 fudgy squares. Pick one up to plate it.', 3); }
    return;
  }
  setRay(PT.x, PT.y); const hp = planeHit(V3(0, 1, 0), V3(0, top, 0)); if (hp) { it.p.set(hp.x, top + 0.04, hp.z); it.zTarget = hp.z; }
};
function brownieGridHide(b) { for (let i = 0; i < 4; i++) hideLine(b['grid' + i]); }
const _onDownBr = onDown3;
onDown3 = function () {
  if (!TABLE.on && held && held.it.kind === 'knife' && BRC.b && !BRC.anim) { BRC.anim = { t: 0 }; return; }
  _onDownBr();
};
const _hoverBr2 = hover3;
hover3 = function () { if (held && held.it.kind === 'knife' && BRC.b) return BRC.anim ? 'Cutting…' : 'Click to cut the slab into squares along the dotted lines'; return _hoverBr2(); };

/* ---------- the recipe ---------- */
(function () {
  const R = RECIPES.find(r => r.id === 'brownies'); if (!R) return;
  R.product = 'brownie'; R.pan = 'square'; R.time = 25; R.temp = 175;
  R.blurb = 'Dense, fudgy and gooey in the middle, with a shiny crackly top. Just stir; don’t whisk in air, and don’t overbake.';
  R.steps = [
    { t: `Preheat the oven to ${R.temp} °C.`, c: () => near(OV.set, R.temp, 10) },
    { t: 'Beat the butter and sugar together.', c: () => anyMix(m => (m.g.butter || 0) > R.ing.butter * 0.6 && (m.g.sugar || 0) > R.ing.sugar * 0.5 && m.mix > 0.7) },
    { t: 'Stir in the eggs, cocoa, flour and chocolate chips just until combined. Don’t whisk.', c: () => anyMix(m => hasAll(m, R) && m.mix > 0.8) },
    { t: 'Pour the batter into the square brownie pan (drawer under the counter).', c: () => items.some(i => i.kind === 'square' && i.m && i.m.total() > 200) || bakesOf('brownies').length > 0 },
    { t: `Bake for about ${R.time} minutes, until the top is shiny and crackly but the middle is still soft.`, c: () => items.some(i => i.kind === 'square' && i.bake && i.bake.b > 0.9) || bakesOf('brownies').length > 0 },
    { t: 'Cool it on the wire rack, then carry it to the decorating counter.', c: cooledOut('square', 'brownies') },
    { t: 'Turn it out onto the board and cut it into squares with the bread knife.', c: () => bakesOf('brownies').some(b => b.cut || b.count < 9) },
    { t: 'Dust with icing sugar, put a square on a plate and ring the bell.', c: () => !!scorecard }
  ];
})();
HINTS.unshift(
  [/square brownie pan/i, ['square'], 'The square brownie pan is in the drawer under the counter, next to the Dutch oven.'],
  [/cut it into squares/i, ['knife', 'board'], 'Tip the pan over the board to turn it out, pick up the bread knife and click on the slab.']);

/* ---------- judging: fudgy or cakey? ---------- */
const _judgeBr = judge;
judge = function (it) {
  if (it && it.shape === 'brownies') {
    // judge the whole batch, not just the square on the plate
    const all = bakesOf('brownies'), m = new Mix(); all.forEach(b => m.merge(b.m));
    const keep = it.m; it.m = m; try { _judgeBr(it); } finally { it.m = keep; }
  } else _judgeBr(it);
  if (!scorecard || !it || !it.bake || it.bake.type !== 'brownie') return;
  const bk = it.bake, g = [], n = [];
  if (bk.b > 1.3) n.push('Overbaked: dry and cakey instead of fudgy. Take brownies out while the middle is still soft.');
  else if (bk.b < 0.8) n.push('Raw in the middle; it needed a few more minutes.');
  else g.push('Fudgy, gooey middle with a shiny, crackly top.');
  const whip = (it.m.whip || 0); if (whip > 0.5) n.push('Too much air was whisked in, so it rose like a cake.');
  if (it.cut || it.count < 9) g.push('Neatly cut into squares.');
  scorecard.good = [...g, ...scorecard.good].slice(0, 4); scorecard.notes = [...n, ...scorecard.notes].slice(0, 4);
  scorecard.stars = Math.round(clamp(scorecard.stars + g.length * 0.25 - n.length * 0.5, 0.5, 5) * 2) / 2;
};

/* ---------- Skip ---------- */
const _performStepBr = performStep;
performStep = async function (i) {
  const t = recipe.steps[i].t;
  if (recipe.product === 'brownie' && /cut it into squares/i.test(t)) {
    await _performStepBr(i); // turns it out onto the board
    const b = bakesOf('brownies')[0]; if (!b) return; look(b);
    const kn = findK('knife');
    if (kn) { kn.pose = 'held'; await flyTo(kn, b.p.clone().add(V3(0, pieceH(b) + 0.05, 0)), 0.5); await animate(1.4, (k, raw) => { const line = Math.min(3, Math.floor(raw * 4)), kk = (raw * 4) % 1, pts = brownieGrid(b)[line], lp = pts[0].clone().lerp(pts[1], kk), w = worldOf(b, lp.x, lp.z); kn.p.set(w.x, b.p.y + pieceH(b) + 0.01 - Math.sin(kk * Math.PI) * 0.012, w.z); }); await home(kn); }
    b.cut = true; rebuildBake(b); SFX.scrape && SFX.scrape(); return;
  }
  if (recipe.product === 'brownie' && /dust with icing sugar, put a square/i.test(t)) {
    const b = bakesOf('brownies').find(x => x.count > 1) || bakesOf('brownies')[0]; if (!b) return; look(b);
    const ic = findK('icing'); if (ic) await toolOverSource(ic, b); b.dust = Math.max(b.dust || 0, 0.6); b.dustDirty = true;
    const pl = await plateReady();
    if (pl && b.count > 1) { const part = b.m.take(1 / b.count); b.count--; refreshDims(b); const p = mkBake('brownies', { m: part, bake: b.bake, temp: b.temp }, V3(pl.p.x, hostTop(pl), pl.p.z), pl); p.count = 1; p.cut = true; p.dust = b.dust; p.dustDirty = true; refreshDims(p); p.touched = touchN++; look(p); await waitS(0.5); }
    serve(); return;
  }
  return _performStepBr(i);
};
