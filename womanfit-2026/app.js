/* 우먼핏 2026 마지막 모집 캐러셀 편집기 — 스토리 라벨형
   1080×1350 · Canvas 렌더 · PNG / ZIP 내보내기 */
(function () {
  'use strict';

  const W = 1080, H = 1350;
  const GAP = 12, RADIUS = 8, PAD_X = 20, PAD_Y = 10, LH = 1.24;
  const FAMILY = '"WF Pretendard",Pretendard,"Noto Sans KR",-apple-system,sans-serif';
  const WEIGHT = { med: 500, bold: 700, xbold: 800 };
  const STORE_KEY = 'iloura.womanfit2026.v1';
  const DB_NAME = 'iloura-womanfit-editor', DB_VER = 1, DB_PHOTOS = 'photos';

  const PHOTOS = window.WF.PHOTOS;
  const PRESETS = window.WF.SLIDES;

  const state = { slides: [], current: 0 };
  const imgs = {};        // photo id -> Image
  const uploads = {};     // id -> {id, dataUrl, name}

  const $ = (sel) => document.querySelector(sel);
  const cv = $('#cv');
  const ctx = cv.getContext('2d');

  /* ── util ─────────────────────────────────────────────── */
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const clone = (o) => JSON.parse(JSON.stringify(o));

  function toast(msg) {
    const el = $('#toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => el.classList.remove('show'), 2600);
  }
  function setSaveState(t) {
    const el = $('#saveState');
    if (el) el.textContent = t;
  }
  function pad2(n) { return n < 10 ? '0' + n : '' + n; }
  function todayStamp() {
    const d = new Date();
    return d.getFullYear() + pad2(d.getMonth() + 1) + pad2(d.getDate());
  }
  function loadImage(url) {
    return new Promise((resolve, reject) => {
      const im = new Image();
      im.onload = () => resolve(im);
      im.onerror = () => reject(new Error('image load failed'));
      im.decoding = 'async';
      im.src = url;
    });
  }

  /* ── 그리기 ───────────────────────────────────────────── */
  function weightOf(it) {
    return WEIGHT[it.weight] || (it.kind === 'dark' ? 700 : 500);
  }

  function lineMetrics(c, it, maxW) {
    let size = Math.max(10, Math.round(it.size || 26));
    const text = it.text == null ? '' : String(it.text);
    const w = weightOf(it);
    let tw = 0;
    for (let guard = 0; guard < 48; guard++) {
      c.font = w + ' ' + size + 'px ' + FAMILY;
      tw = c.measureText(text || ' ').width;
      if (tw + PAD_X * 2 <= maxW || size <= 12) break;
      size -= 1;
    }
    return {
      size: size,
      weight: w,
      text: text,
      tw: tw,
      bw: Math.round(tw) + PAD_X * 2,
      bh: Math.round(size * LH) + PAD_Y * 2
    };
  }

  function roundRect(c, x, y, w, h, r) {
    c.beginPath();
    if (c.roundRect) { c.roundRect(x, y, w, h, r); return; }
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  }

  function drawStack(c, items, slide, where) {
    const left = slide.left == null ? 62 : slide.left;
    const list = (items || []).filter((it) => String(it.text || '').trim() !== '');
    if (!list.length) return;
    const ms = list.map((it) => {
      const maxW = W - left - clamp(it.offset || 0, -200, 200) - 44;
      return lineMetrics(c, it, maxW);
    });
    let total = 0;
    ms.forEach((m) => { total += m.bh; });
    total += GAP * (ms.length - 1);

    const topM = slide.topMargin == null ? 70 : slide.topMargin;
    const botM = slide.bottomMargin == null ? 62 : slide.bottomMargin;
    let y = where === 'top' ? topM : H - botM - total;

    ms.forEach((m, i) => {
      const it = list[i];
      const x = left + (it.offset || 0);
      const dark = it.kind === 'dark';

      c.save();
      c.shadowColor = 'rgba(0,0,0,0.27)';
      c.shadowBlur = 6;
      c.shadowOffsetX = 0;
      c.shadowOffsetY = 2;
      c.fillStyle = dark ? 'rgba(24,56,45,0.969)' : 'rgba(255,255,255,0.96)';
      roundRect(c, x, y, m.bw, m.bh, RADIUS);
      c.fill();
      c.restore();

      c.save();
      c.font = m.weight + ' ' + m.size + 'px ' + FAMILY;
      c.fillStyle = dark ? '#FFFFFF' : '#111111';
      c.textAlign = 'left';
      c.textBaseline = 'alphabetic';
      const tm = c.measureText(m.text || ' ');
      const fa = tm.fontBoundingBoxAscent || m.size * 0.88;
      const fd = tm.fontBoundingBoxDescent || m.size * 0.22;
      const baseline = y + m.bh / 2 - 1 + (fa - fd) / 2;
      c.fillText(m.text, x + PAD_X, baseline);
      c.restore();

      y += m.bh + GAP;
    });
  }

  function getImg(id) { return id ? imgs[id] : null; }

  function paint(c, s) {
    c.save();
    c.clearRect(0, 0, W, H);
    c.fillStyle = '#101010';
    c.fillRect(0, 0, W, H);

    const img = getImg(s.photo);
    if (img) {
      const iw = img.naturalWidth || img.width;
      const ih = img.naturalHeight || img.height;
      const zoom = s.zoom || 1;
      const sc = Math.max(W / iw, H / ih) * zoom;
      const nw = iw * sc, nh = ih * sc;
      const dx = -Math.max(0, nw - W) * clamp(s.fx == null ? 0.5 : s.fx, 0, 1);
      const dy = -Math.max(0, nh - H) * clamp(s.fy == null ? 0.5 : s.fy, 0, 1);
      c.imageSmoothingEnabled = true;
      c.imageSmoothingQuality = 'high';
      c.drawImage(img, dx, dy, nw, nh);
    }

    drawStack(c, s.top, s, 'top');
    drawStack(c, s.bottom, s, 'bottom');
    c.restore();
  }

  let rafPending = false;
  function scheduleRender() {
    if (rafPending) return;
    rafPending = true;
    requestAnimationFrame(() => {
      rafPending = false;
      paint(ctx, state.slides[state.current]);
    });
  }
  function renderNow() { paint(ctx, state.slides[state.current]); }

  /* ── 썸네일 ───────────────────────────────────────────── */
  const thumbCanvases = [];
  function thumbSize() { return { w: 90, h: 113 }; }

  function drawThumb(i) {
    const c = thumbCanvases[i];
    if (!c) return;
    const g = c.getContext('2d');
    g.save();
    g.clearRect(0, 0, c.width, c.height);
    g.scale(c.width / W, c.height / H);
    paint(g, state.slides[i]);
    g.restore();
  }
  let thumbTimer = null;
  function scheduleThumb(i) {
    clearTimeout(thumbTimer);
    thumbTimer = setTimeout(() => drawThumb(i == null ? state.current : i), 220);
  }

  /* ── 저장 ─────────────────────────────────────────────── */
  function serialize() {
    return JSON.stringify({
      v: 1,
      current: state.current,
      slides: state.slides.map((s) => ({
        key: s.key, title: s.title,
        photo: s.photo, fx: s.fx, fy: s.fy, zoom: s.zoom,
        topMargin: s.topMargin, bottomMargin: s.bottomMargin, left: s.left,
        top: s.top.map((l) => ({ text: l.text, size: l.size, kind: l.kind, offset: l.offset, weight: l.weight })),
        bottom: s.bottom.map((l) => ({ text: l.text, size: l.size, kind: l.kind, offset: l.offset, weight: l.weight }))
      }))
    });
  }

  let saveTimer = null;
  function saveSoon() {
    clearTimeout(saveTimer);
    setSaveState('저장 중…');
    saveTimer = setTimeout(() => {
      try {
        localStorage.setItem(STORE_KEY, serialize());
        setSaveState('자동 저장됨');
      } catch (e) {
        setSaveState('저장 공간 부족');
      }
    }, 400);
  }

  function restoreState() {
    state.slides = clone(PRESETS);
    state.current = 0;
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem(STORE_KEY) || 'null'); } catch (e) { saved = null; }
    if (!saved || !Array.isArray(saved.slides) || saved.slides.length !== PRESETS.length) return;

    saved.slides.forEach((ss, i) => {
      const base = clone(PRESETS[i]);
      const merged = Object.assign(base, {
        photo: ss.photo || base.photo,
        fx: typeof ss.fx === 'number' ? ss.fx : base.fx,
        fy: typeof ss.fy === 'number' ? ss.fy : base.fy,
        zoom: typeof ss.zoom === 'number' ? ss.zoom : base.zoom,
        topMargin: typeof ss.topMargin === 'number' ? ss.topMargin : base.topMargin,
        bottomMargin: typeof ss.bottomMargin === 'number' ? ss.bottomMargin : base.bottomMargin,
        left: typeof ss.left === 'number' ? ss.left : base.left
      });
      if (Array.isArray(ss.top)) merged.top = ss.top.map(normalizeLine);
      if (Array.isArray(ss.bottom)) merged.bottom = ss.bottom.map(normalizeLine);
      state.slides[i] = merged;
    });
    if (typeof saved.current === 'number' && saved.current >= 0 && saved.current < PRESETS.length) {
      state.current = saved.current;
    }
  }

  function normalizeLine(l) {
    return {
      text: l && l.text != null ? String(l.text) : '',
      size: l && l.size ? clamp(Math.round(l.size), 10, 96) : 26,
      kind: l && l.kind === 'dark' ? 'dark' : 'w',
      offset: l && typeof l.offset === 'number' ? l.offset : 0,
      weight: l && WEIGHT[l.weight] ? l.weight : (l && l.kind === 'dark' ? 'bold' : 'med')
    };
  }

  /* ── IndexedDB (올린 사진) ─────────────────────────────── */
  let dbPromise = null;
  function openDB() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise((resolve) => {
      let req = null;
      try { req = indexedDB.open(DB_NAME, DB_VER); } catch (e) { return resolve(null); }
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(DB_PHOTOS)) db.createObjectStore(DB_PHOTOS, { keyPath: 'id' });
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
      req.onblocked = () => resolve(null);
    });
    return dbPromise;
  }
  function dbWrite(work) {
    return openDB().then((db) => {
      if (!db) return false;
      return new Promise((resolve) => {
        let tx;
        try { tx = db.transaction(DB_PHOTOS, 'readwrite'); } catch (e) { return resolve(false); }
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => resolve(false);
        tx.onabort = () => resolve(false);
        try { work(tx.objectStore(DB_PHOTOS)); } catch (e) { resolve(false); }
      });
    });
  }
  function dbAll() {
    return openDB().then((db) => {
      if (!db) return [];
      return new Promise((resolve) => {
        let tx, out = [];
        try { tx = db.transaction(DB_PHOTOS, 'readonly'); } catch (e) { return resolve([]); }
        const rq = tx.objectStore(DB_PHOTOS).getAll();
        rq.onsuccess = () => { out = rq.result || []; };
        rq.onerror = () => { out = []; };
        tx.oncomplete = () => resolve(out);
        tx.onabort = () => resolve([]);
      });
    });
  }
  const photoPut = (rec) => dbWrite((st) => st.put(rec));
  const photoClear = () => dbWrite((st) => st.clear());

  /* ── 사진 불러오기 ────────────────────────────────────── */
  async function loadPresetPhoto(id) {
    if (imgs[id]) return imgs[id];
    const meta = PHOTOS[id];
    if (!meta) return null;
    try {
      const im = await loadImage(meta.src);
      imgs[id] = im;
      return im;
    } catch (e) { return null; }
  }

  async function preloadAll() {
    const keys = Object.keys(PHOTOS);
    for (const k of keys) {
      await loadPresetPhoto(k);
      state.slides.forEach((s, i) => { if (s.photo === k) drawThumb(i); });
    }
  }

  /* ── 라벨 편집 UI ─────────────────────────────────────── */
  const lists = { top: $('#topList'), bottom: $('#bottomList') };

  function buildList(which) {
    const host = lists[which];
    const lines = state.slides[state.current][which];
    host.innerHTML = '';
    lines.forEach((line, i) => host.appendChild(makeRow(which, i, line)));
  }

  function makeRow(which, i, line) {
    const row = document.createElement('div');
    row.className = 'line-row' + (line.kind === 'dark' ? ' dark' : '');

    const top = document.createElement('div');
    top.className = 'line-top';

    const input = document.createElement('input');
    input.type = 'text';
    input.className = 'line-text';
    input.value = line.text;
    input.placeholder = '문구를 입력하세요';
    input.setAttribute('aria-label', which === 'top' ? '상단 라벨 문구' : '하단 라벨 문구');
    input.addEventListener('input', () => {
      line.text = input.value;
      scheduleRender();
      scheduleThumb();
      saveSoon();
    });

    const del = document.createElement('button');
    del.type = 'button';
    del.className = 'icon-btn del';
    del.title = '줄 삭제';
    del.innerHTML = '&times;';
    del.addEventListener('click', () => {
      lines.splice(i, 1);
      afterStructureChange(which);
    });

    top.appendChild(input);
    top.appendChild(del);

    const opts = document.createElement('div');
    opts.className = 'line-opts';

    const seg = document.createElement('div');
    seg.className = 'seg';
    const bW = document.createElement('button');
    bW.type = 'button';
    bW.innerHTML = '<span class="sw" style="background:#fff"></span>흰';
    bW.title = '흰 라벨 · 검정 글씨';
    bW.classList.toggle('on', line.kind !== 'dark');
    bW.addEventListener('click', () => {
      line.kind = 'w';
      line.weight = 'med';
      afterRowRestyle(which, i, row);
    });
    const bD = document.createElement('button');
    bD.type = 'button';
    bD.innerHTML = '<span class="sw" style="background:#18382D"></span>딥그린';
    bD.title = '딥그린 라벨 · 흰 글씨';
    bD.classList.toggle('on', line.kind === 'dark');
    bD.addEventListener('click', () => {
      line.kind = 'dark';
      line.weight = 'bold';
      afterRowRestyle(which, i, row);
    });
    seg.appendChild(bW);
    seg.appendChild(bD);

    const sizeBox = document.createElement('span');
    sizeBox.className = 'size-box';
    const sizeLbl = document.createElement('span');
    sizeLbl.textContent = 'px';
    const sizeIn = document.createElement('input');
    sizeIn.type = 'number';
    sizeIn.min = '10';
    sizeIn.max = '96';
    sizeIn.value = line.size;
    sizeIn.setAttribute('aria-label', '글자 크기');
    sizeIn.addEventListener('change', () => {
      const v = clamp(parseInt(sizeIn.value, 10) || 26, 10, 96);
      line.size = v;
      sizeIn.value = v;
      scheduleRender();
      scheduleThumb();
      saveSoon();
    });
    sizeBox.appendChild(sizeLbl);
    sizeBox.appendChild(sizeIn);

    const quick = document.createElement('span');
    quick.className = 'quick';
    [[26, '본문'], [36, '제목'], [44, '제목44']].forEach(([sz, lbl]) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = lbl;
      b.title = sz + 'px';
      b.addEventListener('click', () => {
        line.size = sz;
        sizeIn.value = sz;
        scheduleRender();
        scheduleThumb();
        saveSoon();
      });
      quick.appendChild(b);
    });

    const bold = document.createElement('button');
    bold.type = 'button';
    bold.className = 'b-btn' + (line.weight !== 'med' ? ' on' : '');
    bold.textContent = 'B';
    bold.title = '굵게';
    bold.addEventListener('click', () => {
      line.weight = line.weight === 'med' ? 'bold' : 'med';
      bold.classList.toggle('on', line.weight !== 'med');
      scheduleRender();
      scheduleThumb();
      saveSoon();
    });

    const spacer = document.createElement('span');
    spacer.className = 'grow';

    const up = document.createElement('button');
    up.type = 'button';
    up.className = 'icon-btn';
    up.title = '위로';
    up.textContent = '↑';
    up.addEventListener('click', () => {
      if (i === 0) return;
      const arr = state.slides[state.current][which];
      [arr[i - 1], arr[i]] = [arr[i], arr[i - 1]];
      afterStructureChange(which);
    });

    const down = document.createElement('button');
    down.type = 'button';
    down.className = 'icon-btn';
    down.title = '아래로';
    down.textContent = '↓';
    down.addEventListener('click', () => {
      const arr = state.slides[state.current][which];
      if (i === arr.length - 1) return;
      [arr[i + 1], arr[i]] = [arr[i], arr[i + 1]];
      afterStructureChange(which);
    });

    opts.appendChild(seg);
    opts.appendChild(sizeBox);
    opts.appendChild(quick);
    opts.appendChild(bold);
    opts.appendChild(spacer);
    opts.appendChild(up);
    opts.appendChild(down);

    row.appendChild(top);
    row.appendChild(opts);
    return row;
  }

  function afterRowRestyle(which, i, row) {
    buildList(which);
    scheduleRender();
    scheduleThumb();
    saveSoon();
  }

  function afterStructureChange(which) {
    buildList(which);
    scheduleRender();
    scheduleThumb();
    saveSoon();
  }

  document.querySelectorAll('[data-add]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const which = btn.dataset.add;
      state.slides[state.current][which].push({
        text: '새 문구', size: 26, kind: 'w', offset: 0, weight: 'med'
      });
      afterStructureChange(which);
      const host = lists[which];
      const last = host.lastElementChild;
      if (last) {
        const inp = last.querySelector('.line-text');
        if (inp) { inp.focus(); inp.select(); }
        last.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }
    });
  });

  /* ── 위치 · 사진 UI ───────────────────────────────────── */
  const posFields = [
    ['#r-top', '#o-top', 'topMargin', (v) => v + 'px'],
    ['#r-bottom', '#o-bottom', 'bottomMargin', (v) => v + 'px'],
    ['#r-left', '#o-left', 'left', (v) => v + 'px'],
    ['#r-fy', '#o-fy', 'fy', (v) => Math.round(v * 100) + '%'],
    ['#r-fx', '#o-fx', 'fx', (v) => Math.round(v * 100) + '%'],
    ['#r-zoom', '#o-zoom', 'zoom', (v) => Math.round(v * 100) + '%']
  ];

  function syncPosFields() {
    const s = state.slides[state.current];
    posFields.forEach(([rSel, oSel, key]) => {
      const r = $(rSel), o = $(oSel);
      let v;
      if (key === 'fy' || key === 'fx') v = Math.round((s[key] == null ? 0.5 : s[key]) * 100);
      else if (key === 'zoom') v = Math.round((s.zoom || 1) * 100);
      else v = s[key];
      r.value = v;
      o.textContent = key === 'fy' || key === 'fx' ? v + '%' : (key === 'zoom' ? v + '%' : v + 'px');
    });
  }

  posFields.forEach(([rSel, oSel, key]) => {
    const r = $(rSel), o = $(oSel);
    r.addEventListener('input', () => {
      const s = state.slides[state.current];
      const v = parseFloat(r.value);
      if (key === 'fy' || key === 'fx') { s[key] = v / 100; o.textContent = Math.round(v) + '%'; }
      else if (key === 'zoom') { s.zoom = v / 100; o.textContent = Math.round(v) + '%'; }
      else { s[key] = v; o.textContent = v + 'px'; }
      scheduleRender();
      scheduleThumb();
      saveSoon();
    });
  });

  $('#btnPosReset').addEventListener('click', () => {
    const i = state.current;
    const base = PRESETS[i];
    const s = state.slides[i];
    s.topMargin = base.topMargin; s.bottomMargin = base.bottomMargin; s.left = base.left;
    s.fx = base.fx; s.fy = base.fy; s.zoom = base.zoom;
    syncPosFields();
    scheduleRender();
    scheduleThumb();
    saveSoon();
    toast('위치를 처음 값으로 되돌렸습니다');
  });

  function buildPhotoGrid() {
    const host = $('#photoGrid');
    host.innerHTML = '';
    Object.keys(PHOTOS).forEach((id) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'photo-item';
      b.dataset.photo = id;
      const im = document.createElement('img');
      im.src = PHOTOS[id].src.replace('/photos/', '/photos/thumbs/').replace('photos/', 'photos/thumbs/');
      im.alt = PHOTOS[id].name;
      im.loading = 'lazy';
      im.decoding = 'async';
      const sp = document.createElement('span');
      sp.textContent = PHOTOS[id].name;
      b.appendChild(im);
      b.appendChild(sp);
      b.addEventListener('click', async () => {
        const s = state.slides[state.current];
        s.photo = id;
        await loadPresetPhoto(id);
        syncPhotoGrid();
        scheduleRender();
        scheduleThumb();
        saveSoon();
      });
      host.appendChild(b);
    });
  }

  function syncPhotoGrid() {
    const cur = state.slides[state.current].photo;
    document.querySelectorAll('#photoGrid .photo-item').forEach((b) => {
      b.classList.toggle('on', b.dataset.photo === cur);
    });
  }

  $('#btnPhotoReset').addEventListener('click', async () => {
    const i = state.current;
    const s = state.slides[i];
    s.photo = PRESETS[i].photo;
    s.fx = PRESETS[i].fx; s.fy = PRESETS[i].fy; s.zoom = PRESETS[i].zoom;
    await loadPresetPhoto(s.photo);
    syncPhotoGrid();
    syncPosFields();
    scheduleRender();
    scheduleThumb();
    saveSoon();
    toast('이 장의 원래 사진으로 되돌렸습니다');
  });

  /* 사진 업로드 */
  $('#filePhoto').addEventListener('change', async (e) => {
    const f = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!f) return;
    try {
      const dataUrl = await compressFile(f);
      const im = await loadImage(dataUrl);
      const id = 'u' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
      imgs[id] = im;
      // 올린 원본 파일도 함께 보관 (사진 저장 버튼이 원본 그대로 내려주도록)
      const keepOrig = f.size && f.size <= 12 * 1024 * 1024 && window.File;
      uploads[id] = keepOrig
        ? { id: id, dataUrl: dataUrl, name: f.name, orig: f }
        : { id: id, dataUrl: dataUrl, name: f.name };
      const s = state.slides[state.current];
      s.photo = id;
      s.fx = 0.5; s.fy = 0.5; s.zoom = 1;
      syncPhotoGrid();
      syncPosFields();
      scheduleRender();
      scheduleThumb();
      saveSoon();
      // 원본까지 보관해 보고, 공간이 모자라면 압축본만 저장
      let ok = await photoPut(uploads[id]);
      if (!ok && uploads[id].orig) ok = await photoPut({ id: id, dataUrl: dataUrl, name: f.name });
      toast(ok ? '사진을 바꿨습니다 · 끌어서 위치를 맞춰 보세요' : '사진을 바꿨지만 보관소에 저장하지 못했습니다');
    } catch (err) {
      toast('사진을 불러오지 못했습니다 · 다른 사진으로 시도해 주세요');
    }
  });

  function compressFile(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const im = new Image();
      im.onload = () => {
        try {
          const maxSide = 1600;
          const s = Math.min(1, maxSide / Math.max(im.naturalWidth, im.naturalHeight));
          const c = document.createElement('canvas');
          c.width = Math.round(im.naturalWidth * s);
          c.height = Math.round(im.naturalHeight * s);
          const g = c.getContext('2d');
          g.imageSmoothingQuality = 'high';
          g.drawImage(im, 0, 0, c.width, c.height);
          URL.revokeObjectURL(url);
          resolve(c.toDataURL('image/jpeg', 0.86));
        } catch (err) { URL.revokeObjectURL(url); reject(err); }
      };
      im.onerror = () => { URL.revokeObjectURL(url); reject(new Error('load fail')); };
      im.src = url;
    });
  }

  /* ── 드래그로 사진 위치 ───────────────────────────────── */
  (function () {
    let drag = null;
    cv.addEventListener('pointerdown', (e) => {
      const s = state.slides[state.current];
      const img = getImg(s.photo);
      if (!img) return;
      drag = { x: e.clientX, y: e.clientY, fx: s.fx, fy: s.fy, s: s };
      try { cv.setPointerCapture(e.pointerId); } catch (err) {}
    });
    cv.addEventListener('pointermove', (e) => {
      if (!drag) return;
      const s = drag.s;
      const rect = cv.getBoundingClientRect();
      const k = W / rect.width;
      const dx = (e.clientX - drag.x) * k;
      const dy = (e.clientY - drag.y) * k;
      const img = getImg(s.photo);
      if (!img) return;
      const iw = img.naturalWidth, ih = img.naturalHeight;
      const sc = Math.max(W / iw, H / ih) * (s.zoom || 1);
      const ox = iw * sc - W, oy = ih * sc - H;
      if (ox > 1) s.fx = clamp(drag.fx - dx / ox, 0, 1);
      if (oy > 1) s.fy = clamp(drag.fy - dy / oy, 0, 1);
      syncPosFields();
      paint(ctx, s);
    });
    const end = () => { if (drag) { drag = null; saveSoon(); scheduleThumb(); } };
    cv.addEventListener('pointerup', end);
    cv.addEventListener('pointercancel', end);
  })();

  /* ── 슬라이드 선택 ────────────────────────────────────── */
  function buildThumbs() {
    const host = $('#thumbs');
    host.innerHTML = '';
    thumbCanvases.length = 0;
    const size = thumbSize();
    state.slides.forEach((s, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'thumb' + (i === state.current ? ' on' : '');
      b.dataset.i = i;
      b.title = (i + 1) + '장 · ' + s.title;
      const c = document.createElement('canvas');
      c.width = size.w;
      c.height = size.h;
      const sp = document.createElement('span');
      sp.textContent = pad2(i + 1) + ' ' + s.title;
      b.appendChild(c);
      b.appendChild(sp);
      b.addEventListener('click', () => selectSlide(i));
      host.appendChild(b);
      thumbCanvases[i] = c;
      drawThumb(i);
    });
  }

  async function selectSlide(i) {
    state.current = i;
    document.querySelectorAll('.thumb').forEach((t, idx) => t.classList.toggle('on', idx === i));
    $('#pagePill').textContent = pad2(i + 1) + ' / ' + pad2(state.slides.length);
    await loadPresetPhoto(state.slides[i].photo);
    prefetchPhotoBlob(state.slides[i].photo);
    buildList('top');
    buildList('bottom');
    syncPosFields();
    syncPhotoGrid();
    renderNow();
    saveSoon();
    const on = document.querySelector('.thumb.on');
    if (on) on.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
  }

  $('#btnPrev').addEventListener('click', () => {
    selectSlide((state.current - 1 + state.slides.length) % state.slides.length);
  });
  $('#btnNext').addEventListener('click', () => {
    selectSlide((state.current + 1) % state.slides.length);
  });

  /* ── 내보내기 ─────────────────────────────────────────── */
  function toBlob(canvas) {
    return new Promise((resolve) => {
      if (canvas.toBlob) canvas.toBlob((b) => resolve(b), 'image/png');
      else resolve(null);
    });
  }
  function downloadBlob(blob, name) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  }
  function renderOffscreen(i) {
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    paint(c.getContext('2d'), state.slides[i]);
    return c;
  }

  async function exportCurrent() {
    const i = state.current;
    await loadPresetPhoto(state.slides[i].photo);
    const c = renderOffscreen(i);
    const blob = await toBlob(c);
    if (!blob) { toast('PNG를 만들지 못했습니다'); return; }
    downloadBlob(blob, 'womanfit-2026-' + pad2(i + 1) + '.png');
    toast(pad2(i + 1) + '장 PNG를 저장했습니다 · 1080×1350');
  }

  let exporting = false;
  async function exportAll() {
    if (exporting) return;
    exporting = true;
    toast('11장 PNG를 만드는 중…');
    try {
      const files = [];
      for (let i = 0; i < state.slides.length; i++) {
        await loadPresetPhoto(state.slides[i].photo);
        const c = renderOffscreen(i);
        const blob = await toBlob(c);
        if (!blob) throw new Error('render fail');
        files.push({
          name: 'womanfit-2026-' + pad2(i + 1) + '.png',
          data: new Uint8Array(await blob.arrayBuffer())
        });
      }
      const zip = makeZip(files);
      downloadBlob(zip, 'womanfit-2026-carousel-' + todayStamp() + '.zip');
      toast(state.slides.length + '장 PNG를 ZIP 한 파일로 내려받았습니다');
    } catch (e) {
      toast('전체 저장에 실패했습니다 · 잠시 뒤 다시 시도해 주세요');
    }
    exporting = false;
  }

  $('#btnPngOne').addEventListener('click', exportCurrent);
  $('#btnSaveOne').addEventListener('click', exportCurrent);
  $('#btnPngAll').addEventListener('click', exportAll);
  $('#btnSaveAll').addEventListener('click', exportAll);

  /* ── 배경 사진(올린 사진)만 저장 ──────────────────────── */
  const photoBlobCache = {};     // 프리셋 id -> 원본 Blob
  const blobQueue = {};
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

  function extOfName(name, fallback) {
    const m = /\.([a-z0-9]{2,5})(?:[?#].*)?$/i.exec(String(name || ''));
    return m ? m[1].toLowerCase() : (fallback || 'jpg');
  }
  function extOfBlob(blob, fallback) {
    const t = String((blob && blob.type) || '').toLowerCase();
    if (/jpe?g/.test(t)) return 'jpg';
    if (/png/.test(t)) return 'png';
    if (/webp/.test(t)) return 'webp';
    if (/hei[cf]/.test(t)) return 'heic';
    if (/gif/.test(t)) return 'gif';
    return fallback || 'jpg';
  }
  function dataUrlToBlob(dataUrl) {
    try {
      const s = String(dataUrl);
      const comma = s.indexOf(',');
      if (comma < 0) return null;
      const mime = (/^data:([^;,]+)/.exec(s) || [])[1] || 'image/jpeg';
      const bin = atob(s.slice(comma + 1));
      const u8 = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
      return new Blob([u8], { type: mime });
    } catch (e) { return null; }
  }

  // 올린 사진(IndexedDB/메모리)의 파일
  function assetOfUpload(id) {
    const rec = uploads[id];
    if (!rec) return null;
    if (rec.orig && typeof rec.orig.size === 'number' && rec.orig.size > 0) {
      return { blob: rec.orig, ext: extOfBlob(rec.orig, extOfName(rec.name, 'jpg')) };
    }
    const b = dataUrlToBlob(rec.dataUrl);
    return b ? { blob: b, ext: extOfBlob(b, extOfName(rec.name, 'jpg')) } : null;
  }

  // 기다리지 않고 지금 바로 쓸 수 있는 사진 (아이폰 공유 시트는 누른 순간을 요구)
  function photoAssetNow(id) {
    if (!id) return null;
    if (String(id).charAt(0) === 'u') return assetOfUpload(id);
    const b = photoBlobCache[id];
    return b ? { blob: b, ext: extOfBlob(b, extOfName((PHOTOS[id] || {}).src, 'jpg')) } : null;
  }

  async function photoAssetFor(id) {
    const now = photoAssetNow(id);
    if (now) return now;
    if (!id || String(id).charAt(0) === 'u') return null;
    const b = await presetPhotoBlob(id);
    return b ? { blob: b, ext: extOfBlob(b, extOfName((PHOTOS[id] || {}).src, 'jpg')) } : null;
  }

  function presetPhotoBlob(id) {
    if (photoBlobCache[id]) return Promise.resolve(photoBlobCache[id]);
    const meta = PHOTOS[id];
    if (!meta) return Promise.resolve(null);
    if (blobQueue[id]) return blobQueue[id];
    const p = fetch(meta.src, { cache: 'force-cache' })
      .then((r) => { if (!r.ok) throw new Error('http ' + r.status); return r.blob(); })
      .then((b) => { photoBlobCache[id] = b; delete blobQueue[id]; return b; })
      .catch(() => { delete blobQueue[id]; return null; });
    blobQueue[id] = p;
    return p;
  }
  function prefetchPhotoBlob(id) {
    if (!id || String(id).charAt(0) === 'u' || photoBlobCache[id]) return;
    presetPhotoBlob(id);
  }

  // 아이폰·아이패드는 공유 시트('사진에 저장') 우선, 막히면 일반 다운로드
  function saveBlobSmart(blob, name) {
    const canShare = navigator.canShare && window.File;
    if (isIOS && canShare) {
      try {
        const file = new File([blob], name, { type: blob.type || 'application/octet-stream' });
        if (navigator.canShare({ files: [file] })) {
          return navigator.share({ files: [file] }).then(() => true).catch((err) => {
            if (err && err.name === 'AbortError') return false;   // 사용자가 닫음
            downloadBlob(blob, name);
            return true;
          });
        }
      } catch (e) { /* 일반 다운로드로 */ }
    }
    downloadBlob(blob, name);
    return Promise.resolve(true);
  }

  function photoFileName(i, ext) {
    return 'womanfit-2026-photo-' + pad2(i + 1) + '.' + ext;
  }

  async function saveCurrentPhoto() {
    const i = state.current;
    const s = state.slides[i];
    const now = photoAssetNow(s.photo);
    if (now) {
      const name = photoFileName(i, now.ext);
      const done = await saveBlobSmart(now.blob, name);
      if (done) toast('사진을 내려받았습니다 · ' + name);
      return;
    }
    const a = await photoAssetFor(s.photo);
    if (!a) { toast('이 장의 사진을 찾지 못했습니다'); return; }
    const name = photoFileName(i, a.ext);
    const done = await saveBlobSmart(a.blob, name);
    if (done) toast('사진을 내려받았습니다 · ' + name);
  }

  let exportingPhotos = false;
  async function exportAllPhotos() {
    if (exportingPhotos) return;
    exportingPhotos = true;
    toast('11장의 사진을 모으는 중…');
    try {
      const files = [];
      for (let i = 0; i < state.slides.length; i++) {
        const a = await photoAssetFor(state.slides[i].photo);
        if (!a) continue;
        files.push({
          name: photoFileName(i, a.ext),
          data: new Uint8Array(await a.blob.arrayBuffer())
        });
      }
      if (!files.length) throw new Error('no photo');
      const zip = makeZip(files);
      const name = 'womanfit-2026-photos-' + todayStamp() + '.zip';
      const done = await saveBlobSmart(zip, name);
      if (done) toast(files.length + '장 사진을 ZIP 한 파일로 내려받았습니다');
    } catch (e) {
      toast('사진 전체 저장에 실패했습니다 · 잠시 뒤 다시 시도해 주세요');
    }
    exportingPhotos = false;
  }

  document.querySelectorAll('[data-save-photo]').forEach((b) => {
    b.addEventListener('click', saveCurrentPhoto);
  });
  $('#btnPhotoAll').addEventListener('click', exportAllPhotos);

  $('#btnResetOne').addEventListener('click', async () => {
    const i = state.current;
    if (!confirm(pad2(i + 1) + '장을 처음 상태로 되돌릴까요?')) return;
    state.slides[i] = clone(PRESETS[i]);
    await loadPresetPhoto(state.slides[i].photo);
    buildList('top');
    buildList('bottom');
    syncPosFields();
    syncPhotoGrid();
    renderNow();
    drawThumb(i);
    saveSoon();
    toast(pad2(i + 1) + '장을 처음 상태로 되돌렸습니다');
  });

  $('#btnResetAll').addEventListener('click', async () => {
    if (!confirm('11장 전체를 처음 상태로 되돌릴까요? 고친 문구와 올린 사진이 모두 사라집니다.')) return;
    state.slides = clone(PRESETS);
    state.current = 0;
    Object.keys(uploads).forEach((k) => delete uploads[k]);
    await photoClear();
    document.querySelectorAll('.thumb').forEach((t, idx) => t.classList.toggle('on', idx === 0));
    $('#pagePill').textContent = '01 / ' + pad2(state.slides.length);
    await loadPresetPhoto(state.slides[0].photo);
    buildList('top');
    buildList('bottom');
    syncPosFields();
    syncPhotoGrid();
    state.slides.forEach((s, i) => drawThumb(i));
    renderNow();
    saveSoon();
    toast('전체를 처음 상태로 되돌렸습니다');
  });

  /* ── ZIP (무압축 store) ───────────────────────────────── */
  const CRC_TABLE = (function () {
    const t = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
      t[n] = c >>> 0;
    }
    return t;
  })();
  function crc32(buf) {
    let c = 0xFFFFFFFF;
    for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xFF] ^ (c >>> 8);
    return (c ^ 0xFFFFFFFF) >>> 0;
  }
  function makeZip(files) {
    const enc = new TextEncoder();
    const parts = [], central = [];
    let offset = 0;
    const now = new Date();
    const dosTime = ((now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1)) & 0xFFFF;
    const dosDate = (((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate()) & 0xFFFF;

    files.forEach((f) => {
      const name = enc.encode(f.name);
      const data = f.data;
      const crc = crc32(data);
      const lh = new DataView(new ArrayBuffer(30));
      lh.setUint32(0, 0x04034b50, true);
      lh.setUint16(4, 20, true);
      lh.setUint16(6, 0x0800, true);
      lh.setUint16(8, 0, true);
      lh.setUint16(10, dosTime, true);
      lh.setUint16(12, dosDate, true);
      lh.setUint32(14, crc, true);
      lh.setUint32(18, data.length, true);
      lh.setUint32(22, data.length, true);
      lh.setUint16(26, name.length, true);
      lh.setUint16(28, 0, true);
      parts.push(new Uint8Array(lh.buffer), name, data);

      const ch = new DataView(new ArrayBuffer(46));
      ch.setUint32(0, 0x02014b50, true);
      ch.setUint16(4, 20, true);
      ch.setUint16(6, 20, true);
      ch.setUint16(8, 0x0800, true);
      ch.setUint16(10, 0, true);
      ch.setUint16(12, dosTime, true);
      ch.setUint16(14, dosDate, true);
      ch.setUint32(16, crc, true);
      ch.setUint32(20, data.length, true);
      ch.setUint32(24, data.length, true);
      ch.setUint16(28, name.length, true);
      ch.setUint16(30, 0, true);
      ch.setUint16(32, 0, true);
      ch.setUint16(34, 0, true);
      ch.setUint16(36, 0, true);
      ch.setUint32(38, 0, true);
      ch.setUint32(42, offset, true);
      central.push(new Uint8Array(ch.buffer), name);

      offset += 30 + name.length + data.length;
    });

    let centralSize = 0;
    central.forEach((p) => { centralSize += p.length; });
    const end = new DataView(new ArrayBuffer(22));
    end.setUint32(0, 0x06054b50, true);
    end.setUint16(4, 0, true);
    end.setUint16(6, 0, true);
    end.setUint16(8, files.length, true);
    end.setUint16(10, files.length, true);
    end.setUint32(12, centralSize, true);
    end.setUint32(16, offset, true);
    end.setUint16(20, 0, true);

    return new Blob(parts.concat(central, [new Uint8Array(end.buffer)]), { type: 'application/zip' });
  }

  /* ── 부팅 ─────────────────────────────────────────────── */
  async function loadFonts() {
    if (!document.fonts) return;
    try {
      await Promise.all([
        document.fonts.load('500 26px "WF Pretendard"'),
        document.fonts.load('700 36px "WF Pretendard"'),
        document.fonts.load('800 44px "WF Pretendard"')
      ]);
      await document.fonts.ready;
    } catch (e) { /* 시스템 폰트로 대체 */ }
  }

  function withTimeout(p, ms) {
    return Promise.race([p, new Promise((resolve) => setTimeout(() => resolve(null), ms))]);
  }

  async function restoreUploads() {
    const recs = (await withTimeout(dbAll(), 2500)) || [];
    if (!recs.length) return false;
    recs.forEach((r) => {
      if (!r || !r.id || !r.dataUrl) return;
      uploads[r.id] = r;
    });
    await Promise.all(Object.keys(uploads).map(async (id) => {
      try { imgs[id] = await loadImage(uploads[id].dataUrl); } catch (e) { /* skip */ }
    }));
    state.slides.forEach((s, i) => {
      if (s.photo && String(s.photo).charAt(0) === 'u' && !imgs[s.photo]) {
        s.photo = PRESETS[i].photo;
        s.fx = PRESETS[i].fx; s.fy = PRESETS[i].fy; s.zoom = PRESETS[i].zoom;
      }
    });
    return true;
  }

  async function boot() {
    restoreState();
    buildPhotoGrid();

    // 편집 UI 먼저 (사진·저장소 대기 없이)
    $('#pagePill').textContent = pad2(state.current + 1) + ' / ' + pad2(state.slides.length);
    buildList('top');
    buildList('bottom');
    syncPosFields();
    syncPhotoGrid();
    buildThumbs();

    try {
      await loadFonts();
      await loadPresetPhoto(state.slides[state.current].photo);
      renderNow();
      drawThumb(state.current);
      setSaveState('자동 저장');
    } catch (e) {
      setSaveState('불러오기 오류');
    }

    // 사진 저장용 원본은 뒤에서 미리 받아 둠 (아이폰 공유 시트용)
    prefetchPhotoBlob(state.slides[state.current].photo);
    setTimeout(() => { state.slides.forEach((s) => prefetchPhotoBlob(s.photo)); }, 1200);

    // 올린 사진 복원은 뒤에서 (막혀도 화면은 그대로 동작)
    restoreUploads().then((ok) => {
      if (!ok) return;
      syncPhotoGrid();
      renderNow();
      drawThumb(state.current);
    });

    preloadAll();
  }

  window.addEventListener('error', (e) => { window.__wfErr = String((e && e.message) || ''); });
  window.addEventListener('unhandledrejection', (e) => { window.__wfErr = String((e && e.reason) || ''); });

  boot();
})();
