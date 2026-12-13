/* ─────────────────────────────────────────────────────────────
   이로우라 콘텐츠 스튜디오
   01 트렌드 분석 · 02 영상 라이브러리 · 03 기획 추출
   04 기획 검토·승인 · 05 브이로그 편집
   데이터: localStorage / 영상 원본: IndexedDB
   ───────────────────────────────────────────────────────────── */
(function () {
  'use strict';

  /* ── 1. 기준값 ───────────────────────────────────────────── */
  var LS_KEY = 'iloura-content-studio-v1';
  var DB_NAME = 'iloura-content-studio';
  var DB_STORE = 'media';

  var CATEGORIES = [
    { id: 'textbook', label: '교재 집필 및 조판', desc: '전문 교육과정이 만들어지는 과정', noun: '교재', scene: '한 권이 완성되기까지', alt: '한 권을 만드는 사람의 하루' },
    { id: 'author', label: '저자 미팅', desc: '출판사 대표 브이로그', noun: '출판 미팅', scene: '책이 나오는 과정', alt: '출판사에서 돌아온 원고' },
    { id: 'brand', label: '향수 브랜드 탐방', desc: '조향 전문가의 브랜드 분석', noun: '브랜드 리뷰', scene: '조향사의 향수 탐방', alt: '조향사가 브랜드를 보는 방법' },
    { id: 'oil', label: '에센셜 오일 연구', desc: '아로마테라피 전문지식', noun: '오일 노트', scene: '원료를 읽는 시간', alt: '원료를 읽는 사람의 노트' },
    { id: 'blend', label: '블렌딩 및 제품 개발', desc: '제품 개발 비하인드', noun: '블렌딩', scene: '제품이 되기 전의 실험', alt: '배합 노트의 마지막 장' },
    { id: 'class', label: '강의 준비 및 교육', desc: '교육자의 일상', noun: '수업 준비', scene: '교육자의 하루', alt: '수업을 여는 사람의 하루' },
    { id: 'academy', label: '아카데미 운영', desc: '1인 브랜드의 사업 확장', noun: '아카데미 운영', scene: '1인 브랜드의 확장', alt: '1인 아카데미의 운영 노트' }
  ];
  var TYPES = [
    { id: 'reel', label: '릴스' }, { id: 'carousel', label: '캐러셀' },
    { id: 'thread', label: '스레드' }, { id: 'feed', label: '피드' }
  ];
  var GRADES = [
    { id: 'S', label: 'S · 바로 쓰기' }, { id: 'A', label: 'A · 다듬어 쓰기' }, { id: 'B', label: 'B · 소재 보관' }
  ];
  /* 자막 스타일 10종 — 로라님 캡컷 기준 조합 */
  var STYLES = [
    { id: '01', name: '민트 형광 박스', use: '정보·꿀팁', colors: ['#00CFC6', '#000000', '#FFFFFF'], font: 'Pretendard Bold',
      cap: { color: '#000000', bg: '#00CFC6', scale: 0.052, weight: 800, pos: 'middle' } },
    { id: '02', name: '얇은 메인 + 하늘색 인트로', use: '차분한 톤', colors: ['#B8FFFF', '#FFFFFF', '#FFF8AF'], font: 'Pretendard Light',
      cap: { color: '#FFFFFF', stroke: '#000000', strokeScale: 0.075, scale: 0.058, weight: 400, pos: 'middle' } },
    { id: '03', name: '연한 하늘색 박스', use: '나눔고딕 단일', colors: ['#CAF6FF', '#000000'], font: '나눔고딕',
      cap: { color: '#000000', bg: '#CAF6FF', scale: 0.05, weight: 700, pos: 'middle' } },
    { id: '04', name: '제주명조 + 형광 연두', use: '에디토리얼', colors: ['#DAF100', '#FFFFFF', '#DAF100'], font: '제주명조',
      cap: { color: '#DAF100', stroke: '#000000', strokeScale: 0.07, scale: 0.05, weight: 600, pos: 'middle' } },
    { id: '05', name: '획 없이 그림자만', use: '브이로그·영상미', colors: ['#FFFFFF', '#BBFFB4', '#FF6EBD'], font: '느좋체',
      cap: { color: '#BBFFB4', shadow: true, scale: 0.055, weight: 500, pos: 'low' } },
    { id: '06', name: '손글씨 인트로 + 분홍', use: '말랑한 톤', colors: ['#FFF8AF', '#FFD6F3'], font: '교보손글씨',
      cap: { color: '#FFFFFF', stroke: '#000000', strokeScale: 0.07, scale: 0.052, weight: 500, pos: 'middle' } },
    { id: '07', name: '흰 박스 인트로 + 민트', use: '정보 전달', colors: ['#FFFFFF', '#6AFFFA'], font: '느좋체 B',
      cap: { color: '#000000', bg: '#FFFFFF', scale: 0.052, weight: 700, pos: 'top' } },
    { id: '08', name: '크림 글씨 + 분홍 박스', use: '따뜻한 톤', colors: ['#FFD6F3', '#FFF8AF'], font: '신야르체',
      cap: { color: '#3E2700', bg: '#FFD6F3', scale: 0.05, weight: 600, pos: 'middle' } },
    { id: '09', name: '흰 박스 메인 + 연두', use: '정보 전달', colors: ['#FFFFFF', '#BBFFB4'], font: '학교안심 바른돋움',
      cap: { color: '#000000', bg: '#FFFFFF', scale: 0.048, weight: 700, pos: 'middle' } },
    { id: '10', name: '분홍 라벨 + 진한 보라', use: '강한 대비', colors: ['#FFC0ED', '#67008C'], font: '카페24 아네모네',
      cap: { color: '#FFFFFF', bg: '#000000', accent: '#C86BFF', scale: 0.05, weight: 700, pos: 'middle' } }
  ];
  var STYLE_MAP = {};
  STYLES.forEach(function (s) { STYLE_MAP[s.id] = s; });

  var VIEWS = [
    { id: 'trend', no: '01', label: '인스타그램 트렌드 분석', desc: '조회·도달·저장·공유·댓글을 입력하면 저장율, 공유율, 참여율과 화제성 점수를 계산해 콘텐츠 유형·주제 태그별로 비교합니다.' },
    { id: 'library', no: '02', label: '보유 영상 라이브러리', desc: '촬영해 둔 영상을 올리거나 카탈로그 JSON을 불러와 7개 분류로 태깅하고 활용 가치를 매깁니다.' },
    { id: 'generate', no: '03', label: '콘텐츠 기획 추출', desc: '지금 화제성 높은 주제와 보유 영상의 키워드를 매칭해 제목·후킹·스토리라인·장면 구성 초안을 만듭니다.' },
    { id: 'review', no: '04', label: '기획안 검토 및 승인', desc: '제목과 장면 구성을 직접 고치고 버전으로 남깁니다. 최종 승인하면 자동 편집 요청문을 복사할 수 있습니다.' },
    { id: 'edit', no: '05', label: '브이로그 영상 편집', desc: '영상을 순서대로 이어 붙이고 구간·자막을 잡아 미리보기한 뒤 WebM으로 내보냅니다.' }
  ];

  /* ── 2. 도우미 ───────────────────────────────────────────── */
  function q(sel, root) { return (root || document).querySelector(sel); }
  function qa(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function cut(s, n) { s = String(s || ''); return s.length > n ? s.slice(0, n - 1) + '…' : s; }
  function uid(p) { return (p || 'x') + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function nowISO() { return new Date().toISOString(); }
  function num(v) { var n = Number(v); return isFinite(n) && n > 0 ? n : 0; }
  function nf(n) { return Number(n || 0).toLocaleString('ko-KR'); }
  function pct(r) { return (r * 100).toFixed(1) + '%'; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function nowStamp() {
    var d = new Date();
    function p(n) { return (n < 10 ? '0' : '') + n; }
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
  }
  function todayStr() {
    var d = new Date();
    function p(n) { return (n < 10 ? '0' : '') + n; }
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
  }
  function fmtTime(iso) {
    if (!iso) return '';
    var d = new Date(iso);
    if (isNaN(d.getTime())) return String(iso).slice(5, 16).replace('T', ' ');
    function p(n) { return (n < 10 ? '0' : '') + n; }
    return p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
  }
  function mmss(sec) {
    sec = Math.max(0, Math.floor(Number(sec) || 0));
    var m = Math.floor(sec / 60), s = sec % 60;
    return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
  }
  function catById(id) {
    for (var i = 0; i < CATEGORIES.length; i++) if (CATEGORIES[i].id === id) return CATEGORIES[i];
    return CATEGORIES[5];
  }
  function typeLabel(id) {
    for (var i = 0; i < TYPES.length; i++) if (TYPES[i].id === id) return TYPES[i].label;
    return id || '기타';
  }

  /* ── 3. 상태 ─────────────────────────────────────────────── */
  function blankState() {
    return {
      version: 1,
      trends: [],
      videos: [],
      plans: [],
      draft: null,
      project: { name: '새 브이로그', clips: [] },
      ui: { view: 'trend', planId: null, lib: { cat: '', grade: '', source: '', q: '' }, drawer: null },
      meta: { createdAt: nowISO(), savedAt: null }
    };
  }
  var state = loadState();

  function loadState() {
    try {
      var raw = localStorage.getItem(LS_KEY);
      if (!raw) return blankState();
      var s = JSON.parse(raw);
      var base = blankState();
      base.trends = Array.isArray(s.trends) ? s.trends : [];
      base.videos = Array.isArray(s.videos) ? s.videos : [];
      base.plans = Array.isArray(s.plans) ? s.plans : [];
      base.draft = s.draft || null;
      base.project = s.project && Array.isArray(s.project.clips) ? s.project : base.project;
      base.ui = s.ui || base.ui;
      base.ui.lib = base.ui.lib || { cat: '', grade: '', source: '', q: '' };
      base.meta = s.meta || base.meta;
      return base;
    } catch (e) { return blankState(); }
  }

  var saveTimer = null;
  function save() {
    state.meta.savedAt = nowISO();
    try {
      localStorage.setItem(LS_KEY, JSON.stringify(state));
      markSaved(true);
    } catch (e) {
      markSaved(false);
      toast('브라우저 저장 공간이 부족합니다. 백업을 내려받고 영상 원본을 정리해 주세요.');
    }
  }
  function saveSoon() {
    markSaved(null);
    clearTimeout(saveTimer);
    saveTimer = setTimeout(save, 420);
  }
  function markSaved(ok) {
    var dot = q('#saveDot'), txt = q('#saveState');
    if (!dot) return;
    if (ok === true) { dot.className = 'dot'; txt.textContent = '자동 저장됨 ' + nowStamp().slice(11); }
    else if (ok === false) { dot.className = 'dot dirty'; txt.textContent = '저장 실패'; }
    else { dot.className = 'dot dirty'; txt.textContent = '저장 중…'; }
  }

  /* ── 4. 미디어 저장소 (IndexedDB) ───────────────────────── */
  var memBlobs = {};
  var objUrls = {};
  var idbPromise = null;

  function idb() {
    if (idbPromise) return idbPromise;
    idbPromise = new Promise(function (res, rej) {
      if (!window.indexedDB) { rej(new Error('no idb')); return; }
      var r = indexedDB.open(DB_NAME, 1);
      r.onupgradeneeded = function () { if (!r.result.objectStoreNames.contains(DB_STORE)) r.result.createObjectStore(DB_STORE); };
      r.onsuccess = function () { res(r.result); };
      r.onerror = function () { rej(r.error || new Error('idb error')); };
    });
    return idbPromise;
  }
  function idbPut(key, blob) {
    return idb().then(function (db) {
      return new Promise(function (res, rej) {
        var tx = db.transaction(DB_STORE, 'readwrite');
        tx.objectStore(DB_STORE).put(blob, key);
        tx.oncomplete = function () { res(); };
        tx.onerror = function () { rej(tx.error); };
      });
    }).catch(function () { memBlobs[key] = blob; });
  }
  function idbGet(key) {
    return idb().then(function (db) {
      return new Promise(function (res, rej) {
        var tx = db.transaction(DB_STORE, 'readonly');
        var req = tx.objectStore(DB_STORE).get(key);
        req.onsuccess = function () { res(req.result || memBlobs[key] || null); };
        req.onerror = function () { rej(req.error); };
      });
    }).catch(function () { return memBlobs[key] || null; });
  }
  function idbDel(key) {
    delete memBlobs[key];
    if (objUrls[key]) { try { URL.revokeObjectURL(objUrls[key]); } catch (e) { } delete objUrls[key]; }
    return idb().then(function (db) {
      return new Promise(function (res) {
        var tx = db.transaction(DB_STORE, 'readwrite');
        tx.objectStore(DB_STORE).delete(key);
        tx.oncomplete = function () { res(); };
        tx.onerror = function () { res(); };
      });
    }).catch(function () { });
  }
  function urlFor(id) { return objUrls[id] || ''; }
  function ensureUrl(id) {
    if (objUrls[id]) return Promise.resolve(objUrls[id]);
    return idbGet(id).then(function (blob) {
      if (!blob) return '';
      objUrls[id] = URL.createObjectURL(blob);
      return objUrls[id];
    });
  }

  /* 영상 메타·썸네일 읽기 */
  function probeVideo(file) {
    return new Promise(function (res) {
      var url = URL.createObjectURL(file);
      var v = document.createElement('video');
      var done = false;
      function finish(out) {
        if (done) return; done = true;
        try { URL.revokeObjectURL(url); } catch (e) { }
        res(out);
      }
      v.preload = 'metadata';
      v.muted = true;
      v.playsInline = true;
      var timer = setTimeout(function () { finish({ durationSec: 0, resolution: '', hasAudio: true, thumb: '' }); }, 8000);
      v.onloadedmetadata = function () {
        var dur = isFinite(v.duration) ? Math.round(v.duration) : 0;
        var resStr = (v.videoWidth || 0) + '×' + (v.videoHeight || 0);
        var hasAudio = true;
        if (typeof v.mozHasAudio === 'boolean' && v.mozHasAudio === false) hasAudio = false;
        if (typeof v.webkitAudioDecodedByteCount === 'number' && v.videoWidth && v.webkitAudioDecodedByteCount === 0 && v.currentTime === 0) {
          /* 실제 음성 여부는 재생 뒤에 확정된다 */
        }
        try { v.currentTime = Math.min(1.2, Math.max(0.1, dur * 0.15)); } catch (e) { }
        v.onseeked = function () {
          var thumb = '';
          try {
            var c = document.createElement('canvas');
            var w = 360, h = Math.round(w * (videoH(v) / (v.videoWidth || 9)));
            c.width = w; c.height = h || 640;
            c.getContext('2d').drawImage(v, 0, 0, c.width, c.height);
            thumb = c.toDataURL('image/jpeg', 0.72);
          } catch (e) { }
          clearTimeout(timer);
          finish({ durationSec: dur, resolution: resStr, hasAudio: hasAudio, thumb: thumb });
        };
        setTimeout(function () {
          if (!done) { clearTimeout(timer); finish({ durationSec: dur, resolution: resStr, hasAudio: hasAudio, thumb: '' }); }
        }, 4000);
      };
      v.onerror = function () { clearTimeout(timer); finish({ durationSec: 0, resolution: '', hasAudio: true, thumb: '' }); };
      v.src = url;
    });
  }
  function videoH(v) {
    var vw = v.videoWidth || 9, vh = v.videoHeight || 16;
    return 360 * (vh / vw);
  }

  /* ── 5. 지표 계산 ────────────────────────────────────────── */
  function metrics(t) {
    var reach = num(t.reach) || num(t.views);
    var views = num(t.views), saves = num(t.saves), shares = num(t.shares), comments = num(t.comments);
    var saveRate = reach ? saves / reach : 0;
    var shareRate = reach ? shares / reach : 0;
    var engRate = reach ? (saves + shares + comments) / reach : 0;
    var score = 0;
    if (reach || views) {
      score = 100 * (
        0.40 * Math.min(1, saveRate / 0.05) +
        0.25 * Math.min(1, shareRate / 0.02) +
        0.20 * Math.min(1, engRate / 0.08) +
        0.15 * Math.min(1, Math.log(views + 1) / Math.log(100000))
      );
    }
    return {
      reach: reach, views: views, saves: saves, shares: shares, comments: comments,
      saveRate: saveRate, shareRate: shareRate, engRate: engRate,
      score: clamp(Math.round(score * 10) / 10, 0, 100)
    };
  }
  function tagList(t) {
    return String(t.tags || '').split(/[,/#]+/).map(function (s) { return s.trim(); }).filter(Boolean);
  }

  /* ── 6. 렌더 · 라우팅 ───────────────────────────────────── */
  var RENDER = {};

  function go(view, opt) {
    state.ui.view = view;
    if (opt && opt.planId) state.ui.planId = opt.planId;
    saveSoon();
    render();
    window.scrollTo(0, 0);
  }

  function render() {
    var v = state.ui.view || 'trend';
    var meta = null;
    VIEWS.forEach(function (x) { if (x.id === v) meta = x; });
    if (!meta) { v = 'trend'; meta = VIEWS[0]; }

    var nav = q('#nav');
    nav.innerHTML = VIEWS.map(function (x) {
      return '<button type="button" class="navitem' + (x.id === v ? ' on' : '') + '" data-act="go" data-view="' + x.id + '">' +
        '<em>' + x.no + '</em><span>' + esc(x.label) + '</span></button>';
    }).join('');

    q('#eyebrow').textContent = 'STEP ' + meta.no;
    var navEl = q('#nav');
    var onItem = q('.navitem.on', navEl);
    if (onItem && navEl.scrollWidth > navEl.clientWidth + 10) {
      try { onItem.scrollIntoView({ block: 'nearest', inline: 'center' }); } catch (e) { }
    }
    q('#pageTitle').textContent = meta.label;
    q('#pageDesc').textContent = meta.desc;
    q('#topActions').innerHTML = topActions(v);

    if (v !== 'edit') stopPlayback();

    q('#view').innerHTML = (function () {
      try { return RENDER[v] ? RENDER[v]() : ''; }
      catch (err) {
        return '<div class="empty"><b>화면을 그리지 못했습니다</b>' + esc((err && err.message) || '') +
          '<div style="margin-top:12px"><button type="button" class="btn tiny" data-act="go" data-view="trend">01로 돌아가기</button></div></div>';
      }
    })();
    if (v === 'library') { renderLibGrid(); }
    if (v === 'review') { }
    if (v === 'edit') { initPreview(); }
    renderDrawer();
    wire(v);
    if (state.meta.savedAt) markSaved(true);
  }

  function topActions(v) {
    if (v === 'trend' && !state.trends.length) return '<button type="button" class="btn" data-act="demo">예시 데이터로 둘러보기</button>';
    if (v === 'library') return '<button type="button" class="btn primary" data-act="pick-videos">영상 올리기</button>' +
      '<button type="button" class="btn" data-act="pick-catalog">카탈로그 JSON</button>';
    if (v === 'edit') return '<button type="button" class="btn" data-act="pick-videos">영상 올리기</button>';
    return '';
  }

  /* ── 7. 01 트렌드 분석 ─────────────────────────────────── */
  RENDER.trend = function () {
    var rows = state.trends.slice().sort(function (a, b) { return String(b.date || '').localeCompare(String(a.date || '')); });
    var ms = rows.map(function (t) { return { t: t, m: metrics(t) }; });
    var n = ms.length;
    var avgSave = 0, avgEng = 0, best = 0;
    ms.forEach(function (x) { avgSave += x.m.saveRate; avgEng += x.m.engRate; best = Math.max(best, x.m.score); });
    if (n) { avgSave /= n; avgEng /= n; }

    var html = '';
    html += '<div class="stats">' +
      stat('등록 콘텐츠', n, '건') +
      stat('평균 저장율', n ? (avgSave * 100).toFixed(1) : '—', '%') +
      stat('평균 참여율', n ? (avgEng * 100).toFixed(1) : '—', '%') +
      stat('최고 화제성', n ? best.toFixed(1) : '—', '점') +
      '</div>';

    html += '<div class="panel" style="margin-top:18px">' +
      '<div class="sec-head"><h2>지표 입력</h2><span class="sub">도달 계정을 비우면 조회수로 계산합니다</span></div>' +
      '<form id="trendForm" class="grid-form" autocomplete="off">' +
      '<div class="field c4"><label>콘텐츠 제목</label><input type="text" name="title" placeholder="예: 겨울 수면과 향 — 뉴로아로마 루틴" required></div>' +
      '<div class="field c2"><label>게시일</label><input type="date" name="date" value="' + todayStr() + '"></div>' +
      '<div class="field c2"><label>유형</label><select name="type">' + TYPES.map(function (t) { return '<option value="' + t.id + '">' + t.label + '</option>'; }).join('') + '</select></div>' +
      '<div class="field c4"><label>주제 태그</label><input type="text" name="tags" placeholder="쉼표로 구분 — 수면, 향, 루틴"></div>' +
      '<div class="field c2"><label>조회수</label><input type="number" name="views" min="0" placeholder="0"></div>' +
      '<div class="field c2"><label>도달 계정</label><input type="number" name="reach" min="0" placeholder="0"></div>' +
      '<div class="field c2"><label>저장</label><input type="number" name="saves" min="0" placeholder="0"></div>' +
      '<div class="field c2"><label>공유</label><input type="number" name="shares" min="0" placeholder="0"></div>' +
      '<div class="field c2"><label>댓글</label><input type="number" name="comments" min="0" placeholder="0"></div>' +
      '<div class="field c2"><label>팔로워 증가</label><input type="number" name="followers" min="0" placeholder="0"></div>' +
      '<div class="field c4"><label>게시물 링크 (선택)</label><input type="url" name="url" placeholder="https://www.instagram.com/p/…"></div>' +
      '<div class="field c2" style="justify-content:flex-end"><button type="submit" class="btn primary">등록</button></div>' +
      '</form>' +
      '<p class="hint">저장율 = 저장 ÷ 도달 · 공유율 = 공유 ÷ 도달 · 참여율 = (저장+공유+댓글) ÷ 도달</p>' +
      '</div>';

    /* 목록 */
    html += '<div class="panel"><div class="sec-head"><h2>등록된 콘텐츠</h2><span class="sub">' + (n ? n + '건' : '비어 있음') + '</span></div>';
    if (!n) {
      html += '<div class="empty"><b>아직 등록된 콘텐츠가 없습니다</b>위에 지표를 입력하거나 예시 데이터로 화면을 먼저 볼 수 있습니다.<div style="margin-top:12px"><button type="button" class="btn tiny" data-act="demo">예시 데이터 불러오기</button></div></div>';
    } else {
      html += '<div class="table-wrap"><table class="tb"><thead><tr>' +
        '<th>게시일</th><th>콘텐츠</th><th class="num">도달</th><th class="num">조회</th>' +
        '<th class="num">저장</th><th class="num">공유</th><th class="num">댓글</th>' +
        '<th class="num">저장율</th><th class="num">공유율</th><th class="num">참여율</th><th>화제성</th><th></th>' +
        '</tr></thead><tbody>' + ms.map(function (x) {
          var t = x.t, m = x.m;
          return '<tr>' +
            '<td class="mini">' + esc(t.date || '—') + '</td>' +
            '<td><div class="t-title">' + esc(cut(t.title, 34)) + '</div><div class="chips" style="margin-top:5px"><span class="chip">' + esc(typeLabel(t.type)) + '</span>' +
            (t.demo ? '<span class="chip gold">예시</span>' : '') +
            tagList(t).slice(0, 3).map(function (g) { return '<span class="chip">#' + esc(g) + '</span>'; }).join('') + '</div></td>' +
            '<td class="num">' + nf(m.reach) + '</td>' +
            '<td class="num">' + nf(m.views) + '</td>' +
            '<td class="num">' + nf(m.saves) + '</td>' +
            '<td class="num">' + nf(m.shares) + '</td>' +
            '<td class="num">' + nf(m.comments) + '</td>' +
            '<td class="num">' + pct(m.saveRate) + '</td>' +
            '<td class="num">' + pct(m.shareRate) + '</td>' +
            '<td class="num">' + pct(m.engRate) + '</td>' +
            '<td><div class="score-cell"><span class="score-num">' + m.score.toFixed(1) + '</span><span class="score-rail"><i style="width:' + clamp(m.score, 0, 100) + '%"></i></span></div></td>' +
            '<td><button type="button" class="icon-btn" title="삭제" data-act="del-trend" data-id="' + esc(t.id) + '">×</button></td>' +
            '</tr>';
        }).join('') + '</tbody></table></div>';
      if (state.trends.some(function (t) { return t.demo; })) {
        html += '<p style="margin:12px 0 0"><button type="button" class="btn tiny ghost" data-act="clear-demo">예시 데이터 지우기</button></p>';
      }
    }
    html += '</div>';

    /* 차트 */
    if (n) {
      var byScore = ms.slice().sort(function (a, b) { return b.m.score - a.m.score; }).slice(0, 7).map(function (x) {
        return { label: cut(x.t.title, 16), value: x.m.score };
      });
      var typeRows = groupScore(ms, function (x) { return typeLabel(x.t.type); });
      var tagRows = groupScore(ms, function (x) { return tagList(x.t); }).slice(0, 8);
      var linePts = ms.slice().sort(function (a, b) { return String(a.t.date).localeCompare(String(b.t.date)); }).map(function (x) {
        return { label: String(x.t.date || '').slice(5), value: x.m.views, note: x.t.title };
      });

      html += '<hr class="rule">';
      html += '<div class="sec-head"><h2>성과 비교</h2><span class="sub">화제성 점수 0–100</span></div>';
      html += '<div class="charts">' +
        '<div class="chart-box"><h3>콘텐츠별 화제성</h3>' + svgHBars(byScore, '') + '</div>' +
        '<div class="chart-box"><h3>도달 대비 조회 추이</h3>' + svgLine(linePts) + '</div>' +
        '<div class="chart-box"><h3>콘텐츠 유형별 평균 화제성</h3>' + svgHBars(typeRows, '', 100) + '</div>' +
        '<div class="chart-box"><h3>주제 태그별 평균 화제성</h3>' + svgHBars(tagRows, '', 100) + '</div>' +
        '</div>';
      html += '<details style="margin-top:14px"><summary class="mini" style="cursor:pointer">화제성 점수 산식</summary>' +
        '<p class="hint">저장율 40% + 공유율 25% + 참여율 20% + 조회 규모 15%. 각 항목은 목표치(저장율 5%, 공유율 2%, 참여율 8%, 조회 10만)에서 1로 수렴하도록 정규화한 뒤 100점 만점으로 환산합니다. 절대 조회수보다 도달 대비 반응을 보기 위한 점수입니다.</p></details>';
    }
    return html;
  };

  function stat(label, value, unit) {
    return '<div class="stat"><p class="stat-l">' + esc(label) + '</p><p class="stat-v">' + esc(value) + (unit ? '<small>' + esc(unit) + '</small>' : '') + '</p></div>';
  }
  function groupScore(ms, keyFn) {
    var map = {};
    ms.forEach(function (x) {
      var keys = keyFn(x);
      (Array.isArray(keys) ? keys : [keys]).forEach(function (k) {
        if (!k) return;
        if (!map[k]) map[k] = { sum: 0, n: 0 };
        map[k].sum += x.m.score; map[k].n++;
      });
    });
    return Object.keys(map).map(function (k) {
      return { label: k, value: Math.round((map[k].sum / map[k].n) * 10) / 10, n: map[k].n };
    }).sort(function (a, b) { return b.value - a.value; });
  }

  /* ── 8. SVG 차트 ─────────────────────────────────────────── */
  function svgHBars(rows, unit, maxV, tealAlt) {
    if (!rows || !rows.length) return '<p class="mini">표시할 데이터가 없습니다.</p>';
    var W = 680, rowH = 32, labelW = 186;
    var max = maxV || Math.max.apply(null, rows.map(function (r) { return r.value; }).concat([1]));
    var h = rows.length * rowH + 6;
    var s = '<svg class="chart" viewBox="0 0 ' + W + ' ' + h + '" preserveAspectRatio="xMidYMid meet" role="img">';
    rows.forEach(function (r, i) {
      var y = i * rowH + 4;
      var bw = Math.max(2, (W - labelW - 62) * (r.value / max));
      s += '<text class="ct-label" x="0" y="' + (y + rowH / 2 + 4) + '">' + esc(cut(r.label, 17)) + '</text>';
      s += '<rect class="ct-track" x="' + labelW + '" y="' + (y + 9) + '" width="' + (W - labelW - 62) + '" height="' + (rowH - 18) + '" rx="1"/>';
      s += '<rect class="ct-bar' + (tealAlt && i % 2 ? ' alt' : '') + '" x="' + labelW + '" y="' + (y + 9) + '" width="' + bw + '" height="' + (rowH - 18) + '" rx="1"/>';
      s += '<text class="ct-val" x="' + (W - 2) + '" y="' + (y + rowH / 2 + 4) + '" text-anchor="end">' + (Math.round(r.value * 10) / 10) + (unit ? ' ' + unit : '') + '</text>';
    });
    return s + '</svg>';
  }

  function svgLine(pts) {
    if (!pts || !pts.length) return '<p class="mini">표시할 데이터가 없습니다.</p>';
    if (pts.length === 1) {
      return '<p class="mini" style="padding:18px 0">게시물이 하나입니다. 두 건 이상 등록하면 추이가 표시됩니다.</p>';
    }
    var W = 680, H = 210, padL = 52, padR = 14, padT = 14, padB = 30;
    var max = Math.max.apply(null, pts.map(function (p) { return p.value; }).concat([1]));
    var stepX = (W - padL - padR) / Math.max(1, pts.length - 1);
    function px(i) { return padL + stepX * i; }
    function py(v) { return H - padB - (v / max) * (H - padT - padB); }
    var s = '<svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="xMidYMid meet" role="img">';
    [0, 0.5, 1].forEach(function (g) {
      var y = H - padB - g * (H - padT - padB);
      s += '<line class="ct-axis" x1="' + padL + '" y1="' + y + '" x2="' + (W - padR) + '" y2="' + y + '"/>';
      s += '<text class="ct-val" x="' + (padL - 8) + '" y="' + (y + 3) + '" text-anchor="end">' + shortNum(max * g) + '</text>';
    });
    var line = pts.map(function (p, i) { return px(i) + ',' + py(p.value); }).join(' ');
    s += '<polyline class="ct-line" points="' + line + '"/>';
    pts.forEach(function (p, i) {
      s += '<circle class="ct-dot" cx="' + px(i) + '" cy="' + py(p.value) + '" r="3.2"/>';
      if (i === 0 || i === pts.length - 1 || pts.length <= 6) {
        s += '<text class="ct-val" x="' + px(i) + '" y="' + (H - 10) + '" text-anchor="middle">' + esc(p.label) + '</text>';
      }
    });
    return s + '</svg>';
  }
  function shortNum(n) {
    if (n >= 10000) return (n / 10000).toFixed(n >= 100000 ? 0 : 1) + '만';
    return nf(Math.round(n));
  }

  /* ── 9. 02 영상 라이브러리 ─────────────────────────────── */
  RENDER.library = function () {
    var lib = state.ui.lib;
    var counts = { total: state.videos.length, local: 0, catalog: 0 };
    state.videos.forEach(function (v) { if (v.source === 'local') counts.local++; else counts.catalog++; });

    var html = '';
    html += '<div class="panel tight">' +
      '<div class="lib-toolbar" style="margin-bottom:14px">' +
      '<div class="chips"><span class="chip teal">전체 ' + counts.total + '</span><span class="chip">업로드 ' + counts.local + '</span><span class="chip">카탈로그 ' + counts.catalog + '</span></div>' +
      '<div class="btn-row"><button type="button" class="btn tiny" data-act="pick-catalog">카탈로그 불러오기</button><button type="button" class="btn tiny" data-act="export-catalog">카탈로그 내보내기</button></div>' +
      '</div>' +
      '<div class="drop" id="dropZone"><b>영상 파일을 끌어다 놓으세요</b>여러 개를 한 번에 올릴 수 있습니다. 브라우저 안에서 바로 재생되고 첫 장면이 썸네일로 잡힙니다.' +
      '<div style="margin-top:12px"><button type="button" class="btn tiny primary" data-act="pick-videos">파일 선택</button></div>' +
      '<p class="hint">원본 파일은 이 브라우저(IndexedDB)에만 보관됩니다. 백업 JSON에는 목록만 담깁니다.</p></div>' +
      '</div>';

    html += '<div class="panel"><div class="sec-head"><h2>필터</h2><span class="sub">7개 분류 · 활용 가치</span></div>' +
      '<div class="filters">' +
      '<select id="fCat"><option value="">전체 분류</option>' + CATEGORIES.map(function (c) {
        return '<option value="' + c.id + '"' + (lib.cat === c.id ? ' selected' : '') + '>' + c.label + '</option>';
      }).join('') + '</select>' +
      '<select id="fGrade"><option value="">전체 등급</option>' + GRADES.map(function (g) {
        return '<option value="' + g.id + '"' + (lib.grade === g.id ? ' selected' : '') + '>' + g.label + '</option>';
      }).join('') + '</select>' +
      '<select id="fSource"><option value="">전체 출처</option><option value="local"' + (lib.source === 'local' ? ' selected' : '') + '>업로드</option><option value="catalog"' + (lib.source === 'catalog' ? ' selected' : '') + '>카탈로그</option></select>' +
      '<input type="text" id="fQ" placeholder="제목·키워드 검색" value="' + esc(lib.q) + '">' +
      '</div></div>';

    html += '<div id="libGrid" class="vgrid" style="margin-top:18px"></div>';

    html += '<details class="panel" style="margin-top:18px"><summary class="mini" style="cursor:pointer">카탈로그 JSON 형식</summary>' +
      '<p class="hint">드라이브 영상 분석 결과를 아래 형식으로 불러오면 제목·분류·키워드·등급이 그대로 등록됩니다. <code>items</code> 배열만 있으면 되고, 없는 항목은 기본값으로 채웁니다.</p>' +
      '<div class="copy-box"><pre>' + esc(JSON.stringify({
        items: [{
          id: 'v-001', title: '교재 조판 3일차', driveUrl: 'https://drive.google.com/file/d/FILE_ID/view',
          folder: '2026 교재', category: '교재 집필 및 조판', durationSec: 74, resolution: '1080x1920',
          hasAudio: true, summary: 'B5 판형 여백을 잡는 과정', keywords: ['교재', '조판', '여백'],
          valueGrade: 'A', suggestedHooks: ['여백 하나로 책의 인상이 달라집니다'], thumbnail: ''
        }]
      }, null, 2)) + '</pre></div>' +
      '<p style="margin:12px 0 0"><button type="button" class="btn tiny" data-act="download-catalog-sample">예시 JSON 내려받기</button></p>' +
      '</details>';
    return html;
  };

  function filteredVideos() {
    var lib = state.ui.lib, qq = (lib.q || '').toLowerCase();
    return state.videos.filter(function (v) {
      if (lib.cat && v.category !== lib.cat) return false;
      if (lib.grade && v.valueGrade !== lib.grade) return false;
      if (lib.source && v.source !== lib.source) return false;
      if (qq) {
        var hay = [v.title, v.summary, v.sceneNote, (v.keywords || []).join(' '), v.folder].join(' ').toLowerCase();
        if (hay.indexOf(qq) === -1) return false;
      }
      return true;
    });
  }

  function renderLibGrid() {
    var grid = q('#libGrid');
    if (!grid) return;
    var list = filteredVideos();
    if (!list.length) {
      grid.outerHTML = '<div id="libGrid" class="vgrid" style="margin-top:18px"><div class="empty" style="grid-column:1/-1"><b>' +
        (state.videos.length ? '조건에 맞는 영상이 없습니다' : '보유 영상이 아직 없습니다') + '</b>' +
        (state.videos.length ? '필터를 바꿔 보세요.' : '위에 영상을 올리거나 카탈로그 JSON을 불러오면 기획 매칭에 바로 쓰입니다.') + '</div></div>';
      return;
    }
    grid.innerHTML = list.map(function (v) {
      var cat = catById(v.category);
      var thumb = v.thumb || v.thumbnail || '';
      return '<article class="vcard" data-act="open-video" data-id="' + esc(v.id) + '">' +
        '<div class="thumb">' +
        (thumb ? '<img src="' + esc(thumb) + '" alt="" loading="lazy">' : '<div class="ph"><b>' + esc(cat.noun) + '</b><span>' + esc(cat.label) + '</span></div>') +
        '<span class="grade">' + esc(v.valueGrade || 'B') + '</span>' +
        (v.durationSec ? '<span class="dur">' + mmss(v.durationSec) + '</span>' : '') +
        '</div>' +
        '<div class="vbody"><h4>' + esc(v.title || '제목 없음') + '</h4>' +
        '<p>' + esc(v.summary || v.sceneNote || cat.desc) + '</p>' +
        '<div class="vmeta"><span>' + esc(cat.label) + '</span>' +
        (v.source === 'local' ? '<span>· 업로드</span>' : '<span>· 카탈로그</span>') +
        ((v.keywords || []).length ? '<span>· ' + esc((v.keywords || []).slice(0, 2).join(', ')) + '</span>' : '') +
        '</div></div></article>';
    }).join('');
  }

  /* 카탈로그 */
  function catIdFrom(v) {
    if (!v) return 'class';
    var s = String(v).trim();
    for (var i = 0; i < CATEGORIES.length; i++) {
      if (CATEGORIES[i].id === s || CATEGORIES[i].label === s) return CATEGORIES[i].id;
    }
    for (var j = 0; j < CATEGORIES.length; j++) {
      if (s.indexOf(CATEGORIES[j].label.slice(0, 3)) !== -1 || CATEGORIES[j].label.indexOf(s) !== -1) return CATEGORIES[j].id;
    }
    var loose = [
      [/교재|조판|집필|원고/, 'textbook'], [/저자|출판|미팅|출간/, 'author'],
      [/브랜드|탐방|매장|성수/, 'brand'], [/오일|원료|연구|노트/, 'oil'],
      [/블렌딩|제품|개발|시향/, 'blend'], [/강의|수업|교육|실습/, 'class'],
      [/아카데미|운영|사업|지사/, 'academy']
    ];
    for (var k = 0; k < loose.length; k++) if (loose[k][0].test(s)) return loose[k][1];
    return 'class';
  }
  function normalizeCatItem(it, i) {
    var kw = it.keywords;
    if (typeof kw === 'string') kw = kw.split(/[,]+/);
    if (!Array.isArray(kw)) kw = [];
    kw = kw.map(function (s) { return String(s).trim(); }).filter(Boolean);
    var hooks = it.suggestedHooks;
    if (typeof hooks === 'string') hooks = hooks.split(/\n+/);
    if (!Array.isArray(hooks)) hooks = [];
    var g = String(it.valueGrade || it.grade || 'B').toUpperCase().slice(0, 1);
    if (['S', 'A', 'B'].indexOf(g) === -1) g = 'B';
    return {
      id: it.id ? 'v' + String(it.id).replace(/[^a-zA-Z0-9_-]/g, '') : uid('v'),
      title: it.title || ('영상 ' + (i + 1)),
      source: 'catalog',
      fileName: '',
      driveUrl: it.driveUrl || it.url || '',
      folder: it.folder || '',
      category: catIdFrom(it.category),
      durationSec: num(it.durationSec),
      resolution: it.resolution || '',
      hasAudio: it.hasAudio !== false,
      summary: it.summary || '',
      sceneNote: it.sceneNote || '',
      keywords: kw,
      valueGrade: g,
      suggestedHooks: hooks,
      thumbnail: it.thumbnail || it.thumb || '',
      addedAt: nowISO(),
      demo: false
    };
  }
  function importCatalog(text) {
    var data;
    try { data = JSON.parse(text); } catch (e) { toast('JSON을 읽지 못했습니다. 형식을 확인해 주세요.'); return; }
    var items = Array.isArray(data) ? data : (data && Array.isArray(data.items) ? data.items : null);
    if (!items) { toast('items 배열이 없습니다. 카탈로그 형식을 확인해 주세요.'); return; }
    var added = 0, dup = 0;
    items.forEach(function (it, i) {
      var v = normalizeCatItem(it, i);
      var exists = state.videos.some(function (x) {
        if (v.driveUrl) return x.driveUrl === v.driveUrl;
        return x.title === v.title && x.source === 'catalog';
      });
      if (exists) { dup++; return; }
      state.videos.unshift(v); added++;
    });
    save();
    render();
    toast(added + '개를 추가했습니다' + (dup ? ' · 중복 ' + dup + '개는 건너뜀' : ''));
  }
  function exportCatalog() {
    var items = state.videos.map(function (v) {
      return {
        id: v.id, title: v.title, driveUrl: v.driveUrl || '', folder: v.folder || '',
        category: catById(v.category).label, durationSec: v.durationSec || 0, resolution: v.resolution || '',
        hasAudio: v.hasAudio !== false, summary: v.summary || '', sceneNote: v.sceneNote || '',
        keywords: v.keywords || [], valueGrade: v.valueGrade || 'B',
        suggestedHooks: v.suggestedHooks || [], thumbnail: v.thumbnail || v.thumb || ''
      };
    });
    download('iloura_video_catalog.json', JSON.stringify({ items: items }, null, 2));
    toast('카탈로그 ' + items.length + '건을 내려받았습니다.');
  }

  /* 파일 업로드 */
  var uploadQueue = 0;
  function addVideoFiles(fileList) {
    var files = Array.prototype.slice.call(fileList || []).filter(function (f) {
      return /^video\//.test(f.type) || /\.(mp4|mov|m4v|webm|avi|mkv)$/i.test(f.name);
    });
    if (!files.length) { toast('영상 파일이 없습니다.'); return; }
    uploadQueue += files.length;
    showBusy('영상 읽는 중… 0/' + files.length);
    var done = 0;
    var chain = Promise.resolve();
    files.forEach(function (f) {
      chain = chain.then(function () {
        return probeVideo(f).then(function (meta) {
          var id = uid('v');
          var v = {
            id: id, title: f.name.replace(/\.[^.]+$/, ''), source: 'local', fileName: f.name, size: f.size,
            durationSec: meta.durationSec, resolution: meta.resolution, hasAudio: meta.hasAudio,
            folder: '', category: 'class', summary: '', sceneNote: '',
            keywords: [], valueGrade: 'A', suggestedHooks: [], driveUrl: '',
            thumb: meta.thumb, thumbnail: '', addedAt: nowISO(), demo: false
          };
          state.videos.unshift(v);
          return idbPut(id, f).then(function () { objUrls[id] = URL.createObjectURL(f); });
        }).then(function () {
          done++;
          var bt = q('#busyText');
          if (bt) bt.textContent = '영상 읽는 중… ' + done + '/' + files.length;
        });
      });
    });
    chain.then(function () {
      uploadQueue = 0;
      hideBusy();
      save();
      render();
      toast(files.length + '개 영상을 추가했습니다. 분류와 키워드를 채워 주세요.');
    }).catch(function () {
      uploadQueue = 0; hideBusy();
      toast('영상 처리 중 문제가 생겼습니다. 다시 시도해 주세요.');
    });
  }

  /* 영상 상세 드로어 */
  function renderDrawer() {
    var wrap = q('#drawerWrap'), box = q('#drawer');
    var id = state.ui.drawer;
    if (!id) { wrap.hidden = true; box.innerHTML = ''; return; }
    var v = null;
    state.videos.forEach(function (x) { if (x.id === id) v = x; });
    if (!v) { state.ui.drawer = null; wrap.hidden = true; return; }
    var cat = catById(v.category);
    var src = urlFor(v.id);
    wrap.hidden = false;
    box.innerHTML =
      '<button type="button" class="icon-btn d-close" data-act="close-drawer">×</button>' +
      '<h3>' + esc(v.title || '제목 없음') + '</h3>' +
      '<p class="mini">' + esc(cat.label) + ' · ' + (v.source === 'local' ? '업로드' : '카탈로그') +
      (v.durationSec ? ' · ' + mmss(v.durationSec) : '') + (v.resolution ? ' · ' + esc(v.resolution) : '') + '</p>' +
      '<div id="dPlayer">' + (src ? '<video id="dVideo" controls playsinline preload="metadata" src="' + esc(src) + '"></video>' :
        (v.driveUrl ? '<p class="mini" style="margin-top:14px">드라이브 원본: <a href="' + esc(v.driveUrl) + '" target="_blank" rel="noopener">' + esc(cut(v.driveUrl, 48)) + '</a></p>' :
          '<p class="note">이 항목은 원본 파일이 이 브라우저에 없습니다. 재생하려면 다시 올리거나 드라이브 링크를 넣어 주세요.</p>')) + '</div>' +
      '<div class="d-sec"><form id="videoForm" class="stack" style="gap:12px" autocomplete="off">' +
      '<div class="field"><label>제목</label><input type="text" name="title" value="' + esc(v.title) + '"></div>' +
      '<div class="grid-form" style="grid-template-columns:1fr 1fr;gap:12px">' +
      '<div class="field"><label>분류</label><select name="category">' + CATEGORIES.map(function (c) {
        return '<option value="' + c.id + '"' + (c.id === v.category ? ' selected' : '') + '>' + esc(c.label) + '</option>';
      }).join('') + '</select></div>' +
      '<div class="field"><label>활용 가치</label><select name="valueGrade">' + GRADES.map(function (g) {
        return '<option value="' + g.id + '"' + (g.id === v.valueGrade ? ' selected' : '') + '>' + esc(g.label) + '</option>';
      }).join('') + '</select></div>' +
      '</div>' +
      '<div class="field"><label>키워드 (쉼표로 구분)</label><input type="text" name="keywords" value="' + esc((v.keywords || []).join(', ')) + '" placeholder="조판, 여백, 교재"></div>' +
      '<div class="field"><label>요약</label><textarea name="summary" rows="2" placeholder="이 장면에서 하고 있는 일">' + esc(v.summary) + '</textarea></div>' +
      '<div class="field"><label>장면 메모</label><textarea name="sceneNote" rows="2" placeholder="몇 초에 어떤 장면이 나오는지">' + esc(v.sceneNote) + '</textarea></div>' +
      '<div class="field"><label>추천 후킹 문구 (줄바꿈으로 구분)</label><textarea name="suggestedHooks" rows="2">' + esc((v.suggestedHooks || []).join('\n')) + '</textarea></div>' +
      '<div class="grid-form" style="grid-template-columns:1fr 1fr;gap:12px">' +
      '<div class="field"><label>폴더</label><input type="text" name="folder" value="' + esc(v.folder || '') + '"></div>' +
      '<div class="field"><label>길이(초)</label><input type="number" name="durationSec" min="0" value="' + (v.durationSec || '') + '"></div>' +
      '</div>' +
      '<div class="field"><label>드라이브 링크</label><input type="url" name="driveUrl" value="' + esc(v.driveUrl || '') + '" placeholder="https://drive.google.com/…"></div>' +
      '<div class="btn-row"><button type="submit" class="btn primary">저장</button>' +
      '<button type="button" class="btn" data-act="video-to-timeline" data-id="' + esc(v.id) + '">타임라인에 추가</button>' +
      '<button type="button" class="btn danger" data-act="del-video" data-id="' + esc(v.id) + '">삭제</button></div>' +
      (v.thumb ? '<img src="' + esc(v.thumb) + '" alt="썸네일" style="width:100%;border-radius:6px;margin-top:6px">' : '') +
      '</form></div>';
    var form = q('#videoForm');
    if (!src && v.source === 'local') {
      ensureUrl(v.id).then(function (u) {
        var holder = q('#dPlayer');
        if (u && holder && !q('#dVideo')) {
          holder.innerHTML = '<video id="dVideo" controls playsinline preload="metadata" src="' + esc(u) + '"></video>';
        }
      });
    }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var fd = new FormData(form);
      v.title = String(fd.get('title') || '').trim() || v.title;
      v.category = fd.get('category');
      v.valueGrade = fd.get('valueGrade');
      v.keywords = String(fd.get('keywords') || '').split(',').map(function (s) { return s.trim(); }).filter(Boolean);
      v.summary = String(fd.get('summary') || '').trim();
      v.sceneNote = String(fd.get('sceneNote') || '').trim();
      v.suggestedHooks = String(fd.get('suggestedHooks') || '').split('\n').map(function (s) { return s.trim(); }).filter(Boolean);
      v.folder = String(fd.get('folder') || '').trim();
      v.durationSec = num(fd.get('durationSec')) || v.durationSec;
      v.driveUrl = String(fd.get('driveUrl') || '').trim();
      save(); render();
      toast('저장했습니다.');
    });
  }

  /* ── 10. 03 기획 추출 ──────────────────────────────────── */
  RENDER.generate = function () {
    var html = '';
    if (!state.trends.length || !state.videos.length) {
      html += '<div class="empty"><b>재료가 조금 더 필요합니다</b>' +
        (!state.trends.length ? '01에서 트렌드 지표를 먼저 등록하세요. ' : '') +
        (!state.videos.length ? '02에서 보유 영상을 올리거나 카탈로그를 불러오세요.' : '') +
        '<div style="margin-top:14px;justify-content:center" class="btn-row">' +
        (!state.trends.length ? '<button type="button" class="btn tiny" data-act="go" data-view="trend">01 트렌드로</button>' : '') +
        (!state.videos.length ? '<button type="button" class="btn tiny" data-act="go" data-view="library">02 라이브러리로</button>' : '') +
        '</div></div>';
      return html;
    }
    var trends = state.trends.slice().sort(function (a, b) {
      return metrics(b).score - metrics(a).score;
    });
    var g = state.ui.gen || {};
    var sel = g.trendId || (trends[0] ? trends[0].id : '');
    var gcat = g.category || '';
    var gkw = g.keyword || '';

    html += '<div class="panel"><div class="sec-head"><h2>기준 트렌드</h2><span class="sub">화제성 순으로 정렬</span></div>' +
      '<form id="genForm" class="grid-form" autocomplete="off">' +
      '<div class="field c3"><label>트렌드</label><select name="trendId">' + trends.map(function (t) {
        return '<option value="' + esc(t.id) + '"' + (t.id === sel ? ' selected' : '') + '>' + esc(cut(t.title, 30)) + ' · ' + metrics(t).score.toFixed(0) + '점</option>';
      }).join('') + '</select></div>' +
      '<div class="field c2"><label>분류 우선</label><select name="category"><option value="">전체 분류</option>' + CATEGORIES.map(function (c) {
        return '<option value="' + c.id + '"' + (gcat === c.id ? ' selected' : '') + '>' + esc(c.label) + '</option>';
      }).join('') + '</select></div>' +
      '<div class="field c1" style="justify-content:flex-end"><button type="submit" class="btn primary" style="width:100%">기획안 생성</button></div>' +
      '<div class="field c6"><label>매칭 키워드 (비우면 트렌드 태그·제목에서 추출)</label>' +
      '<input type="text" name="keyword" placeholder="예: 수면, 루틴, 향" value="' + esc(gkw) + '"></div>' +
      '</form>' +
      '<p class="hint">보유 영상의 키워드·분류·활용 가치를 트렌드와 대조해 장면을 고르고, 그 장면으로 제목·후킹·스토리라인 초안을 만듭니다. 초안은 04에서 직접 고치면 됩니다.</p></div>';

    var d = state.draft;
    if (d) {
      var style = STYLE_MAP[d.style] || STYLES[6];
      var vids = videoMap();
      html += '<div class="gen-result" style="margin-top:18px">' +
        '<div class="chips" style="margin-bottom:14px"><span class="chip teal">기획 초안</span><span class="chip">' + esc(catById(d.category).label) + '</span>' +
        '<span class="chip">트렌드 ' + esc(cut(d.trendTitle || '', 24)) + '</span></div>' +
        '<h3>' + esc(d.title) + '</h3>' +
        (d.titles || []).slice(1).map(function (t, i) {
          return '<div class="alt-title"><em>대안' + (i + 1) + '</em><span>' + esc(t) + '</span></div>';
        }).join('') +
        '<p class="hook" style="margin-top:18px">' + esc(d.hook) + '</p>' +
        '<div class="sec-head"><h2>스토리라인</h2></div>' +
        '<div class="story">' +
        storyCell('도입', d.storyline.intro) + storyCell('전개', d.storyline.develop) +
        storyCell('클라이맥스', d.storyline.climax) + storyCell('CTA', d.storyline.cta) +
        '</div>' +
        '<div class="sec-head" style="margin-top:22px"><h2>매칭된 보유 영상</h2><span class="sub">' + (d.scenes || []).length + '개 장면</span></div>' +
        '<ul class="scene-list">' + (d.scenes || []).map(function (s, i) {
          var v = vids[s.videoId] || {};
          return '<li><span class="n">' + (i + 1) + '</span><div><div class="t">' + esc(v.title || '영상 없음') + '</div>' +
            '<div class="m">' + esc(s.ment || v.summary || '') + '</div></div>' +
            '<span class="mini">' + mmss(s.start) + '–' + mmss(s.end) + '</span></li>';
        }).join('') + '</ul>' +
        '<div class="split" style="margin-top:20px">' +
        '<div><div class="sec-head"><h2>추천 자막 스타일</h2></div><div class="style-pick">' +
        '<span class="swatches">' + style.colors.map(function (c) { return '<i style="background:' + esc(c) + '"></i>'; }).join('') + '</span>' +
        '<div><b style="font-size:12.5px">STYLE ' + esc(style.id) + ' — ' + esc(style.name) + '</b><div class="mini">' + esc(style.use) + ' · ' + esc(style.font) + '</div></div></div></div>' +
        '<div><div class="sec-head"><h2>추천 해시태그</h2></div><div class="tag-list">' +
        (d.hashtags || []).map(function (h) { return '<span class="chip">' + esc(h) + '</span>'; }).join('') + '</div></div>' +
        '</div>' +
        '<div class="btn-row" style="margin-top:24px">' +
        '<button type="button" class="btn primary" data-act="send-review">04 기획 검토로 보내기</button>' +
        '<button type="button" class="btn" data-act="gen-again">다시 생성</button>' +
        '<button type="button" class="btn ghost" data-act="discard-draft">초안 버리기</button>' +
        '</div></div>';
    } else {
      html += '<div class="empty" style="margin-top:18px"><b>생성된 초안이 없습니다</b>트렌드를 고르고 기획안을 생성하세요. 트렌드 순위는 01에 등록한 지표로 계산됩니다.</div>';
    }
    return html;
  };
  function storyCell(k, v) {
    return '<div><dt>' + esc(k) + '</dt><dd>' + esc(v || '—') + '</dd></div>';
  }

  function tokens(s) {
    return String(s || '').toLowerCase().replace(/[^0-9a-z가-힣\s]/g, ' ').split(/\s+/).filter(function (w) { return w.length >= 2; });
  }

  function buildDraft(trendId, keywordStr, category) {
    var trend = null;
    state.trends.forEach(function (t) { if (t.id === trendId) trend = t; });
    if (!trend) trend = state.trends[0];
    if (!trend) { toast('트렌드를 먼저 등록해 주세요.'); return null; }

    var cat = category || '';
    var trendTags = tagList(trend);
    var kws = keywordStr ? keywordStr.split(/[,]+/).map(function (s) { return s.trim(); }).filter(Boolean) : [];
    if (!kws.length) kws = trendTags.slice();
    if (!kws.length) kws = tokens(trend.title);
    var keyTokens = {};
    kws.forEach(function (k) { tokens(k).forEach(function (t) { keyTokens[t] = 3; }); });
    tokens(trend.title).forEach(function (t) { if (!keyTokens[t]) keyTokens[t] = 1; });

    var scored = state.videos.map(function (v) {
      var score = 0;
      var kwsV = (v.keywords || []).map(function (k) { return String(k).toLowerCase(); });
      Object.keys(keyTokens).forEach(function (t) {
        var w = keyTokens[t];
        kwsV.forEach(function (k) { if (k.indexOf(t) !== -1 || t.indexOf(k) !== -1) score += w * 3; });
        if (String(v.title || '').toLowerCase().indexOf(t) !== -1) score += w * 2;
        if ((String(v.summary || '') + ' ' + String(v.sceneNote || '')).toLowerCase().indexOf(t) !== -1) score += w;
      });
      if (category) score += (v.category === category ? 14 : -6);
      var gradeW = v.valueGrade === 'S' ? 4 : v.valueGrade === 'A' ? 3 : 1;
      score += gradeW;
      if (cat && v.category === cat) score += 3;
      var used = state.plans.some(function (p) { return (p.scenes || []).some(function (s) { return s.videoId === v.id; }); });
      if (!used) score += 2;
      return { v: v, score: score };
    }).sort(function (a, b) { return b.score - a.score; });

    var picked = [];
    if (category) {
      scored.forEach(function (x) { if (picked.length < 3 && x.v.category === category) picked.push(x.v); });
    }
    scored.forEach(function (x) {
      if (picked.length < 3 && picked.indexOf(x.v) === -1 && x.score >= 0) picked.push(x.v);
    });
    scored.forEach(function (x) {
      if (picked.length < 3 && picked.indexOf(x.v) === -1) picked.push(x.v);
    });
    if (!picked.length) picked = scored.slice(0, 3).map(function (x) { return x.v; });

    var catObj = catById(category || (picked[0] ? picked[0].category : 'class'));
    var mainKw = (picked[0] && (picked[0].keywords || [])[0]) || catObj.noun;
    var trendKw = kws[0] || catObj.noun;

    var titles = [
      mainKw + ', ' + catObj.scene,
      catObj.alt || catObj.scene,
      catObj.scene
    ].map(function (s) { return s.replace(/\s+/g, ' ').trim(); });
    var uniq = [];
    titles.forEach(function (t) { if (uniq.indexOf(t) === -1) uniq.push(t); });
    while (uniq.length < 3) uniq.push(catObj.noun + ' 기록 ' + (uniq.length + 1));

    var hooks = {
      textbook: ['교재 한 권에 이만큼의 과정이 들어갑니다.', '이 문장 하나를 고르는 데 사흘이 걸렸습니다.'],
      author: ['책이 나오기까지, 출판사에서 오간 이야기입니다.', '원고를 넘기고 처음 듣는 말이 있었습니다.'],
      brand: ['향수 한 병을 고를 때 저는 이 세 가지를 봅니다.', '이 브랜드가 같은 향을 세 번 다시 만든 이유가 있습니다.'],
      oil: ['같은 라벤더라도 원산지가 다르면 향이 달라집니다.', '오일 한 방울의 차이를 확인하는 방법입니다.'],
      blend: ['이 향은 다섯 번을 버리고 나서 남았습니다.', '제품이 되기 전, 실패한 블렌딩 이야기입니다.'],
      class: ['수업 전날 준비하는 시간이 수업의 절반입니다.', '강의실 문을 열기 전, 이 순서를 먼저 봅니다.'],
      academy: ['1인 아카데미를 운영하며 가장 먼저 정리한 것은 이것입니다.', '지사가 늘어도 흔들리지 않게 만든 기준이 있습니다.']
    }[cat] || ['현장에서 쓰는 기준을 정리했습니다.'];
    if (trendTags.length) hooks = hooks.concat([trendKw + ' — 지금 가장 많이 물어보신 주제입니다.']);
    var hook = hooks[0];

    var v0 = picked[0] || {};
    var storyline = {
      intro: trendKw + '에 대한 반응이 최근 눈에 띄게 늘었습니다. ' + (trend.title ? '「' + trend.title + '」에서 확인한 지표를 기준으로 삼았습니다.' : ''),
      develop: (v0.summary || v0.sceneNote || catObj.desc) + ' 장면을 따라가며 실제 순서를 보여줍니다.',
      climax: (picked[1] && (picked[1].summary || picked[1].sceneNote)) ? picked[1].summary || picked[1].sceneNote : '영상의 마지막 장면에서 이 과정의 기준이 정리됩니다.',
      cta: '과정과 교재는 프로필 링크에서 확인하실 수 있습니다. 질문은 댓글로 남겨 주세요.'
    };

    var scenes = picked.map(function (v, i) {
      var dur = num(v.durationSec) || 15;
      return {
        videoId: v.id,
        start: 0,
        end: Math.min(dur || 12, i === 0 ? 8 : 12),
        ment: (v.suggestedHooks && v.suggestedHooks[0]) || v.summary || v.sceneNote || v.title
      };
    });

    var styleByCat = {
      textbook: '07', author: '08', brand: '05', oil: '09',
      blend: '01', class: '05', academy: '02'
    };
    var hashtags = ['#이로우라', '#ILOURA'];
    var catTags = {      textbook: ['#교재제작', '#조판', '#교육과정'], author: ['#출판', '#저자미팅', '#책쓰기'],
      brand: ['#향수', '#조향', '#브랜드리뷰'], oil: ['#아로마테라피', '#에센셜오일', '#원료'],
      blend: ['#블렌딩', '#제품개발', '#조향사'], class: ['#수업준비', '#교육자', '#강의'],
      academy: ['#아카데미', '#1인기업', '#브랜드운영']
    }[catObj.id] || [];
    hashtags = hashtags.concat(catTags);
    kws.slice(0, 4).forEach(function (k) {
      var tag = '#' + k.replace(/\s+/g, '');
      if (hashtags.indexOf(tag) === -1) hashtags.push(tag);
    });

    return {
      id: uid('plan'),
      createdAt: nowISO(),
      trendId: trend.id,
      trendTitle: trend.title,
      category: catObj.id,
      keyword: kws.join(', '),
      titles: uniq.slice(0, 3),
      title: uniq[0],
      hook: hook,
      hooks: hooks,
      storyline: storyline,
      scenes: scenes,
      style: styleByCat[catObj.id] || '05',
      hashtags: hashtags,
      status: '초안'
    };
  }

  /* ── 11. 04 기획 검토 ───────────────────────────────────── */
  RENDER.review = function () {
    if (!state.plans.length) {
      return '<div class="empty"><b>검토할 기획안이 없습니다</b>03에서 기획안을 만들어 보내거나, 아래에서 트렌드로 새로 시작하세요.' +
        '<div style="margin-top:14px"><button type="button" class="btn tiny" data-act="go" data-view="generate">03 기획 추출로</button></div></div>';
    }
    var plans = state.plans.slice().sort(function (a, b) { return String(b.updatedAt || b.createdAt).localeCompare(String(a.updatedAt || a.createdAt)); });
    var cur = null;
    plans.forEach(function (p) { if (p.id === state.ui.planId) cur = p; });
    if (!cur) { cur = plans[0]; state.ui.planId = cur.id; }

    var html = '<div class="split review">';
    html += '<div><div class="sec-head"><h2>기획안</h2><span class="sub">' + plans.length + '건</span></div><ul class="plan-list">' +
      plans.map(function (p) {
        return '<li class="' + (p.id === cur.id ? 'on' : '') + '" data-act="select-plan" data-id="' + esc(p.id) + '">' +
          '<span class="pt">' + esc(cut(p.title || '제목 없음', 40)) + '</span>' +
          '<span class="pm">' + statusChip(p.status) + '<span>' + esc(fmtTime(p.updatedAt || p.createdAt)) + '</span>' +
          '<span>v' + (p.currentVersion || 1) + '</span></span></li>';
      }).join('') + '</ul></div>';

    html += '<div>' + planEditor(cur) + '</div></div>';
    return html;
  };

  function statusChip(s) {
    var cls = s === '최종 승인' ? 'chip teal' : s === '검토중' ? 'chip gold' : 'chip';
    return '<span class="' + cls + '">' + esc(s || '초안') + '</span>';
  }

  function planEditor(p) {
    var vids = videoMap();
    var style = STYLE_MAP[p.style] || STYLES[6];
    var approved = p.status === '최종 승인';
    var html = '';
    html += '<div class="editor-head"><div><p class="eyebrow" style="margin-bottom:6px">PLAN ' + esc(p.id.slice(-6).toUpperCase()) + '</p>' +
      '<div class="chips">' + statusChip(p.status) + '<span class="chip">' + esc(catById(p.category).label) + '</span>' +
      '<span class="chip">v' + (p.currentVersion || 1) + '</span></div></div>' +
      '<div class="btn-row"><button type="button" class="btn tiny" data-act="save-version" data-id="' + esc(p.id) + '">현재 상태 저장</button>' +
      '<button type="button" class="btn tiny danger" data-act="del-plan" data-id="' + esc(p.id) + '">삭제</button></div></div>';

    /* 상태 */
    html += '<div class="panel tight" style="margin-bottom:16px"><div class="btn-row" style="justify-content:space-between">' +
      '<div class="status-flow"><span class="chip ' + (p.status === '초안' ? 'teal' : '') + '">초안</span><span class="arrow">→</span>' +
      '<span class="chip ' + (p.status === '검토중' ? 'teal' : '') + '">검토중</span><span class="arrow">→</span>' +
      '<span class="chip ' + (p.status === '최종 승인' ? 'teal' : '') + '">최종 승인</span></div>' +
      '<div class="btn-row">' +
      (p.status === '최종 승인'
        ? '<button type="button" class="btn tiny" data-act="set-status" data-status="검토중" data-id="' + esc(p.id) + '">승인 취소</button>'
        : (p.status === '초안' ? '<button type="button" class="btn tiny" data-act="set-status" data-status="검토중" data-id="' + esc(p.id) + '">검토중으로</button>' : '') +
          '<button type="button" class="btn tiny primary" data-act="set-status" data-status="최종 승인" data-id="' + esc(p.id) + '">최종 승인</button>') +
      '</div></div></div>';

    /* 본문 */
    html += '<div class="panel"><div class="sec-head"><h2>제목</h2><span class="sub">대안 ' + ((p.titles || []).length - 1) + '개</span></div>' +
      '<div class="field"><input type="text" data-plan="' + esc(p.id) + '" data-field="title" value="' + esc(p.title) + '"></div>' +
      (p.titles && p.titles.length > 1 ? '<div class="chips" style="margin-top:8px">' + p.titles.slice(1).map(function (t, i) {
        return '<button type="button" class="chip" data-act="use-title" data-id="' + esc(p.id) + '" data-title="' + esc(t) + '">대안' + (i + 1) + ' · ' + esc(cut(t, 28)) + '</button>';
      }).join('') + '</div>' : '') +
      '<div class="field" style="margin-top:14px"><label>첫 3초 후킹</label><textarea data-plan="' + esc(p.id) + '" data-field="hook" rows="2">' + esc(p.hook) + '</textarea></div>' +
      (p.hooks && p.hooks.length > 1 ? '<div class="chips" style="margin-top:8px">' + p.hooks.slice(1, 3).map(function (h) {
        return '<button type="button" class="chip" data-act="use-hook" data-id="' + esc(p.id) + '" data-hook="' + esc(h) + '">' + esc(cut(h, 34)) + '</button>';
      }).join('') + '</div>' : '') +
      '</div>';

    html += '<div class="panel"><div class="sec-head"><h2>스토리라인</h2><span class="sub">도입 · 전개 · 클라이맥스 · CTA</span></div>' +
      ['intro', 'develop', 'climax', 'cta'].map(function (k) {
        var label = { intro: '도입', develop: '전개', climax: '클라이맥스', cta: 'CTA' }[k];
        return '<div class="field" style="margin-bottom:10px"><label>' + label + '</label>' +
          '<textarea data-plan="' + esc(p.id) + '" data-field="storyline.' + k + '" rows="2">' + esc(p.storyline[k] || '') + '</textarea></div>';
      }).join('') + '</div>';

    /* 장면 */
    html += '<div class="panel"><div class="sec-head"><h2>장면 구성</h2><span class="sub">순서 · 구간 · 멘트</span></div>';
    html += '<div class="scene-edit mini" style="border-bottom:0;padding-bottom:4px"><span></span><span>영상</span><span>시작(초)</span><span>끝(초)</span><span>멘트</span><span></span></div>';
    html += (p.scenes || []).map(function (s, i) {
      var v = vids[s.videoId] || {};
      return '<div class="scene-edit">' +
        '<span class="mini">' + (i + 1) + '</span>' +
        '<div><div class="mini" style="color:var(--ink-2)">' + esc(cut(v.title || '영상 없음', 24)) + '</div>' +
        '<div class="mini">' + esc(mmss(v.durationSec || 0)) + ' · ' + esc(catById(v.category).label) + '</div></div>' +
        '<input type="number" min="0" step="0.1" value="' + (s.start || 0) + '" data-plan="' + esc(p.id) + '" data-scene="' + i + '" data-sfield="start">' +
        '<input type="number" min="0" step="0.1" value="' + (s.end || 0) + '" data-plan="' + esc(p.id) + '" data-scene="' + i + '" data-sfield="end">' +
        '<input type="text" class="ment" value="' + esc(s.ment || '') + '" data-plan="' + esc(p.id) + '" data-scene="' + i + '" data-sfield="ment">' +
        '<div class="icon-btns">' +
        '<button type="button" class="icon-btn" title="위로" data-act="move-scene" data-dir="-1" data-i="' + i + '" data-id="' + esc(p.id) + '">↑</button>' +
        '<button type="button" class="icon-btn" title="아래로" data-act="move-scene" data-dir="1" data-i="' + i + '" data-id="' + esc(p.id) + '">↓</button>' +
        '<button type="button" class="icon-btn" title="빼기" data-act="del-scene" data-i="' + i + '" data-id="' + esc(p.id) + '">×</button>' +
        '</div></div>';
    }).join('');
    html += '<div class="btn-row" style="margin-top:14px"><select id="sceneAdd" style="max-width:320px"><option value="">추가할 영상 선택</option>' +
      state.videos.map(function (v) { return '<option value="' + esc(v.id) + '">' + esc(cut(v.title, 32)) + '</option>'; }).join('') +
      '</select><button type="button" class="btn tiny" data-act="add-scene" data-id="' + esc(p.id) + '">장면 추가</button></div></div>';

    /* 스타일·해시태그 */
    html += '<div class="panel"><div class="split" style="gap:22px"><div>' +
      '<div class="sec-head"><h2>자막 스타일</h2></div>' +
      '<div class="field"><select data-plan="' + esc(p.id) + '" data-field="style">' + STYLES.map(function (s) {
        return '<option value="' + s.id + '"' + (s.id === p.style ? ' selected' : '') + '>STYLE ' + s.id + ' — ' + esc(s.name) + ' (' + esc(s.use) + ')</option>';
      }).join('') + '</select></div>' +
      '<div class="style-pick" style="margin-top:10px"><span class="swatches">' + style.colors.map(function (c) {
        return '<i style="background:' + esc(c) + '"></i>';
      }).join('') + '</span><span class="mini">' + esc(style.font) + ' · ' + esc(style.use) + '</span></div>' +
      '</div><div>' +
      '<div class="sec-head"><h2>해시태그</h2></div>' +
      '<div class="field"><textarea data-plan="' + esc(p.id) + '" data-field="hashtags" rows="3" placeholder="#이로우라 #조향">' + esc((p.hashtags || []).join(' ')) + '</textarea></div>' +
      '<p class="hint">공백이나 줄바꿈으로 구분합니다.</p>' +
      '</div></div></div>';

    /* 버전 */
    html += '<div class="panel"><div class="sec-head"><h2>버전 기록</h2><span class="sub">' + ((p.versions || []).length) + '개 저장됨</span></div>';
    if (!(p.versions || []).length) html += '<p class="mini">현재 v' + (p.currentVersion || 1) + '이 처음 만든 상태입니다. 고친 뒤 ‘현재 상태 저장’을 누르면 v2로 남습니다.</p>';
    else html += '<ul class="ver-list">' + p.versions.slice().reverse().map(function (ver) {
      return '<li><div><b>v' + ver.n + '</b> <span>' + esc(ver.savedAt) + '</span>' +
        (ver.note ? '<div class="mini">' + esc(ver.note) + '</div>' : '') + '</div>' +
        '<button type="button" class="btn tiny" data-act="restore-version" data-id="' + esc(p.id) + '" data-n="' + ver.n + '">이 버전 불러오기</button></li>';
    }).join('') + '</ul>';
    html += '</div>';

    /* 승인 → 자동 편집 요청 */
    html += '<div class="panel"><div class="sec-head"><h2>로라전트 자동 편집 요청</h2><span class="sub">' + (approved ? '복사 가능' : '최종 승인 후 사용') + '</span></div>' +
      '<p class="hint">최종 승인한 기획안을 이 형태로 채팅에 붙여넣으면, 드라이브 원본에서 해당 구간을 잘라 얼굴 모자이크 · 자막 · 음량 보정 · MP4 출력까지 진행합니다.</p>' +
      '<div class="btn-row" style="margin-top:12px">' +
      '<button type="button" class="btn primary" data-act="copy-agent" data-id="' + esc(p.id) + '"' + (approved ? '' : ' disabled') + '>편집 요청 복사</button>' +
      '<button type="button" class="btn" data-act="download-plan" data-id="' + esc(p.id) + '">JSON 내려받기</button>' +
      '<button type="button" class="btn ghost" data-act="plan-to-timeline" data-id="' + esc(p.id) + '">05 타임라인으로</button>' +
      '</div>' +
      (approved ? '' : '<p class="note">아직 초안입니다. 위의 ‘최종 승인’을 눌러야 복사 버튼이 열립니다.</p>') +
      '<div class="copy-box"><pre id="agentPreview">' + esc(agentText(p).slice(0, 900)) + '…</pre></div>' +
      '</div>';

    return html;
  }

  function videoMap() {
    var m = {};
    state.videos.forEach(function (v) { m[v.id] = v; });
    return m;
  }
  function findPlan(id) {
    var p = null;
    state.plans.forEach(function (x) { if (x.id === id) p = x; });
    return p;
  }

  function agentPayload(p) {
    var vids = videoMap();
    var style = STYLE_MAP[p.style] || STYLES[6];
    return {
      request: 'iloura-content-studio/auto-edit',
      version: 1,
      planId: p.id,
      status: p.status,
      approvedAt: p.approvedAt || null,
      title: p.title,
      hook: p.hook,
      storyline: p.storyline,
      subtitleStyle: { id: style.id, name: style.name, use: style.use, font: style.font, colors: style.colors },
      scenes: (p.scenes || []).map(function (s, i) {
        var v = vids[s.videoId] || {};
        return {
          order: i + 1,
          videoId: s.videoId,
          title: v.title || '',
          driveUrl: v.driveUrl || '',
          source: v.source || '',
          fileName: v.fileName || '',
          folder: v.folder || '',
          category: catById(v.category).label,
          startSec: Number(s.start) || 0,
          endSec: Number(s.end) || 0,
          caption: s.ment || ''
        };
      }),
      hashtags: p.hashtags || [],
      output: {
        width: 1080, height: 1920, fps: 30, format: 'mp4',
        faceMosaic: true, audioTarget: '-14 LUFS',
        note: '원본 화질 유지, 자막은 STYLE 기준(인트로·메인·포인트)으로 배치'
      }
    };
  }

  function agentText(p) {
    var pay = agentPayload(p);
    var style = STYLE_MAP[p.style] || STYLES[6];
    var lines = [];
    lines.push('[이로우라 콘텐츠 스튜디오 · 자동 편집 요청]');
    lines.push('기획안: ' + p.title);
    lines.push('상태: ' + (p.status || '초안') + (p.approvedAt ? ' (' + p.approvedAt + ')' : ''));
    lines.push('자막 스타일: STYLE ' + style.id + ' — ' + style.name + ' / ' + style.font);
    lines.push('후킹(0–3초): ' + (p.hook || ''));
    lines.push('');
    lines.push('스토리라인');
    lines.push(' · 도입: ' + (p.storyline.intro || ''));
    lines.push(' · 전개: ' + (p.storyline.develop || ''));
    lines.push(' · 클라이맥스: ' + (p.storyline.climax || ''));
    lines.push(' · CTA: ' + (p.storyline.cta || ''));
    lines.push('');
    lines.push('장면 구성');
    pay.scenes.forEach(function (s) {
      lines.push(' ' + s.order + '. ' + (s.title || '영상 없음') + ' | ' + mmss(s.startSec) + '–' + mmss(s.endSec) + ' | 멘트: ' + s.caption);
      lines.push('    원본: ' + (s.driveUrl || s.fileName || '(드라이브 링크 없음)') + (s.folder ? ' · ' + s.folder : ''));
    });
    lines.push('');
    lines.push('요청 작업: 얼굴 모자이크, STYLE ' + style.id + ' 자막, 음량 보정 -14 LUFS, 1080×1920 MP4 출력');
    lines.push('해시태그: ' + (p.hashtags || []).join(' '));
    lines.push('');
    lines.push('--- JSON ---');
    lines.push(JSON.stringify(pay, null, 2));
    return lines.join('\n');
  }

  /* ── 12. 05 브이로그 편집 ──────────────────────────────── */
  RENDER.edit = function () {
    var vids = videoMap();
    var clips = state.project.clips || [];
    var total = 0;
    clips.forEach(function (c) { total += Math.max(0, (Number(c.end) || 0) - (Number(c.start) || 0)); });

    var html = '<div class="edit-grid">';

    /* 왼쪽: 타임라인 */
    html += '<div><div class="panel"><div class="sec-head"><h2>타임라인</h2><span class="sub">' + clips.length + '개 클립 · ' + mmss(total) + '</span></div>';
    html += '<div class="btn-row" style="margin-bottom:6px">' +
      '<select id="clipAdd" style="max-width:300px"><option value="">영상 선택</option>' +
      state.videos.map(function (v) { return '<option value="' + esc(v.id) + '">' + esc(cut(v.title, 34)) + '</option>'; }).join('') +
      '</select><button type="button" class="btn tiny primary" data-act="add-clip">클립 추가</button>' +
      '<button type="button" class="btn tiny" data-act="pick-videos">새 영상 올리기</button>' +
      '</div>';

    if (!clips.length) {
      html += '<div class="empty"><b>타임라인이 비어 있습니다</b>라이브러리 영상을 골라 클립으로 추가하세요. 순서를 바꾸고 구간을 자르면 오른쪽 미리보기에 바로 반영됩니다.</div>';
    } else {
      html += clips.map(function (c, i) {
        var v = vids[c.videoId] || {};
        var style = STYLE_MAP[c.style] || STYLES[6];
        var dur = v.durationSec || 0;
        return '<div class="clip"><div class="mini" style="padding-top:4px">' + (i + 1) + '</div><div>' +
          '<div class="clip-head"><b>' + esc(v.title || '영상 없음') + '</b>' +
          '<div class="icon-btns">' +
          '<button type="button" class="icon-btn" title="위로" data-act="move-clip" data-dir="-1" data-i="' + i + '">↑</button>' +
          '<button type="button" class="icon-btn" title="아래로" data-act="move-clip" data-dir="1" data-i="' + i + '">↓</button>' +
          '<button type="button" class="icon-btn" title="클립 빼기" data-act="del-clip" data-i="' + i + '">×</button>' +
          '</div></div>' +
          '<div class="clip-fields">' +
          '<input type="number" min="0" step="0.1" value="' + (c.start || 0) + '" data-clip="' + i + '" data-cfield="start" title="시작(초)">' +
          '<input type="number" min="0" step="0.1" value="' + (c.end || 0) + '" data-clip="' + i + '" data-cfield="end" title="끝(초)">' +
          '<select data-clip="' + i + '" data-cfield="style" title="자막 스타일">' + STYLES.map(function (s) {
            return '<option value="' + s.id + '"' + (s.id === (c.style || '07') ? ' selected' : '') + '>STYLE ' + s.id + ' · ' + esc(s.use) + '</option>';
          }).join('') + '</select>' +
          '<input class="cap" type="text" value="' + esc(c.caption || '') + '" placeholder="화면에 올릴 자막" data-clip="' + i + '" data-cfield="caption">' +
          '</div>' +
          '<div class="mini" style="margin-top:5px">원본 ' + mmss(dur) + ' · 사용 구간 ' + mmss(Math.max(0, (c.end || 0) - (c.start || 0))) + ' · ' + esc(style.name) + '</div>' +
          '</div></div>';
      }).join('');
      html += '<div class="btn-row" style="margin-top:14px"><button type="button" class="btn tiny ghost" data-act="clear-timeline">타임라인 비우기</button></div>';
    }
    html += '</div>';

    /* 내보내기 */
    html += '<div class="panel"><div class="sec-head"><h2>내보내기</h2><span class="sub">브라우저에서 바로</span></div>' +
      '<div class="btn-row"><button type="button" class="btn primary" data-act="export-webm"' + (clips.length ? '' : ' disabled') + '>WebM으로 내보내기</button>' +
      '<button type="button" class="btn" data-act="export-timeline"' + (clips.length ? '' : ' disabled') + '>타임라인 JSON</button></div>' +
      '<div class="export-progress"><i id="exBar"></i></div>' +
      '<p class="hint" id="exNote">WebM은 Chrome·Edge 데스크톱에서 가장 안정적입니다. iOS Safari는 MediaRecorder 지원이 제한적이라 내보내기가 되지 않을 수 있습니다. 최종 MP4가 필요하면 타임라인 JSON을 채팅에 보내 주세요.</p>' +
      '</div>';

    html += '</div>';

    /* 오른쪽: 미리보기 */
    html += '<div class="preview-col"><div class="panel">' +
      '<div class="sec-head"><h2>미리보기</h2><span class="sub">9:16 캔버스</span></div>' +
      '<div class="stage"><canvas id="pvCanvas" width="540" height="960"></canvas><span class="badge" id="pvBadge">CLIP 1 / ' + Math.max(1, clips.length) + '</span></div>' +
      '<div class="transport">' +
      '<button type="button" class="btn tiny primary" data-act="pv-play">재생</button>' +
      '<button type="button" class="btn tiny" data-act="pv-restart">처음부터</button>' +
      '<button type="button" class="btn tiny" data-act="pv-pause">정지</button>' +
      '</div>' +
      '<p class="tc" id="pvTime">00:00 / ' + mmss(total) + '</p>' +
      '<p class="note">자막은 선택한 STYLE의 색·박스·위치로 그려집니다. 실제 내보내기에는 영상 원본과 이 캔버스가 함께 녹화됩니다.</p>' +
      '</div></div>';

    return html + '</div>';
  };

  /* 미리보기 엔진 */
  var pv = {
    video: null, canvas: null, ctx: null, index: 0, playing: false, raf: 0,
    hasSrc: false, srcFor: null, resolver: null, exportMode: false, audioCtx: null, srcNode: null, dest: null, loading: false
  };

  function pvEl() {
    if (!pv.video) {
      var v = document.createElement('video');
      v.playsInline = true;
      v.setAttribute('playsinline', '');
      v.preload = 'auto';
      v.muted = false;
      v.addEventListener('loadeddata', function () { if (!pv.playing) drawFrame(); });
      v.addEventListener('seeked', function () { if (!pv.playing) drawFrame(); });
      pv.video = v;
    }
    return pv.video;
  }

  function initPreview() {
    pv.canvas = q('#pvCanvas');
    if (!pv.canvas) return;
    pv.canvas.width = 540; pv.canvas.height = 960;
    pv.ctx = pv.canvas.getContext('2d');
    if (pv.index >= (state.project.clips || []).length) pv.index = 0;
    if (!pv.playing && (state.project.clips || []).length) {
      loadClip(pv.index, false);
    } else {
      drawFrame();
    }
    updatePvBadge();
    updateTime();
  }

  function updatePvBadge() {
    var b = q('#pvBadge');
    if (b) b.textContent = 'CLIP ' + (state.project.clips.length ? pv.index + 1 : 0) + ' / ' + state.project.clips.length;
  }

  function drawFrame() {
    if (!pv.ctx) return;
    var W = pv.canvas.width, H = pv.canvas.height, ctx = pv.ctx;
    ctx.fillStyle = '#0B0A08';
    ctx.fillRect(0, 0, W, H);

    var clips = state.project.clips || [];
    var c = clips[pv.index];
    if (pv.video && pv.hasSrc && pv.video.readyState >= 2) {
      var vw = pv.video.videoWidth || 9, vh = pv.video.videoHeight || 16;
      var s = Math.max(W / vw, H / vh);
      var dw = vw * s, dh = vh * s;
      try { ctx.drawImage(pv.video, (W - dw) / 2, (H - dh) / 2, dw, dh); } catch (e) { }
    } else {
      ctx.fillStyle = '#15130F';
      ctx.fillRect(0, 0, W, H);
      if (!c) {
        ctx.fillStyle = '#6B6455';
        ctx.font = '400 17px "Noto Sans KR",sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('클립을 추가하면 여기에 재생됩니다', W / 2, H / 2);
      }
    }
    if (c && c.caption) drawCaption(ctx, c.caption, STYLE_MAP[c.style] || STYLES[6], W, H);
  }

  function wrapText(ctx, text, maxW) {
    var lines = [], cur = '';
    var words = String(text).split(/\s+/);
    words.forEach(function (w) {
      var t = cur ? cur + ' ' + w : w;
      if (ctx.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; }
      else cur = t;
    });
    if (cur) lines.push(cur);
    /* 공백 없는 긴 문자열 대응 */
    var out = [];
    lines.forEach(function (ln) {
      if (ctx.measureText(ln).width <= maxW) { out.push(ln); return; }
      var part = '';
      for (var i = 0; i < ln.length; i++) {
        if (ctx.measureText(part + ln[i]).width > maxW && part) { out.push(part); part = ln[i]; }
        else part += ln[i];
      }
      if (part) out.push(part);
    });
    return out;
  }

  function drawCaption(ctx, text, style, W, H) {
    var c = style.cap;
    var size = Math.round(W * c.scale);
    var weight = c.weight || 700;
    ctx.font = weight + ' ' + size + 'px "Noto Sans KR","Malgun Gothic",sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    var lines = wrapText(ctx, text, W * 0.82);
    var lineH = size * 1.36;
    var blockH = lines.length * lineH;
    var cy = c.pos === 'top' ? H * 0.18 + blockH / 2 : c.pos === 'low' ? H * 0.76 - blockH / 2 : H * 0.46 - blockH / 2 + blockH / 2;
    var startY = cy - blockH / 2 + lineH / 2;

    if (c.bg) {
      var padX = size * 0.5, padY = size * 0.3;
      var maxLine = 0;
      lines.forEach(function (ln) { maxLine = Math.max(maxLine, ctx.measureText(ln).width); });
      var boxW = Math.min(W - 12, maxLine + padX * 2);
      var boxH = blockH + padY * 2;
      ctx.fillStyle = c.bg;
      ctx.fillRect(W / 2 - boxW / 2, startY - lineH / 2 - padY, boxW, boxH);
    }
    lines.forEach(function (ln, i) {
      var y = startY + i * lineH;
      if (c.shadow) {
        ctx.save();
        ctx.shadowColor = 'rgba(0,0,0,0.55)';
        ctx.shadowBlur = size * 0.28;
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = size * 0.08;
        ctx.fillStyle = c.color;
        ctx.fillText(ln, W / 2, y);
        ctx.restore();
      } else if (c.stroke) {
        ctx.lineJoin = 'round';
        ctx.miterLimit = 2;
        ctx.lineWidth = Math.max(2, size * (c.strokeScale || 0.07));
        ctx.strokeStyle = c.stroke;
        ctx.strokeText(ln, W / 2, y);
        ctx.fillStyle = c.color;
        ctx.fillText(ln, W / 2, y);
      } else {
        ctx.fillStyle = c.color;
        ctx.fillText(ln, W / 2, y);
      }
    });
  }

  function loadClip(i, autoplay) {
    var clips = state.project.clips || [];
    var c = clips[i];
    if (!c) return Promise.resolve(false);
    pv.index = i;
    pv.loading = true;
    updatePvBadge();
    return ensureUrl(c.videoId).then(function (url) {
      if (!url) {
        pv.hasSrc = false;
        pv.srcFor = null;
        pv.loading = false;
        drawFrame();
        if (autoplay) {
          setTimeout(function () {
            if (!pv.playing) return;
            if (pv.index >= clips.length - 1) finishPlayback();
            else loadClip(pv.index + 1, true);
          }, 1300);
        }
        return false;
      }
      var v = pvEl();
      if (pv.srcFor !== url) {
        v.src = url;
        pv.srcFor = url;
        pv.hasSrc = true;
        return new Promise(function (res) {
          function ready() {
            v.removeEventListener('loadedmetadata', ready);
            try { v.currentTime = Number(c.start) || 0; } catch (e) { }
            if (autoplay) v.play().catch(function () { });
            pv.loading = false;
            drawFrame();
            updateTime();
            setTimeout(drawFrame, 220);
            setTimeout(drawFrame, 700);
            res(true);
          }
          v.addEventListener('loadedmetadata', ready);
          setTimeout(function () {
            if (pv.loading) {
              try { v.currentTime = Number(c.start) || 0; } catch (e) { }
              if (autoplay) v.play().catch(function () { });
              pv.loading = false;
              drawFrame();
              updateTime();
              res(true);
            }
          }, 2500);
        });
      }
      pv.hasSrc = true;
      try { v.currentTime = Number(c.start) || 0; } catch (e) { }
      if (autoplay) v.play().catch(function () { });
      pv.loading = false;
      drawFrame();
      return true;
    });
  }

  function tick() {
    if (!pv.playing) { drawFrame(); return; }
    var clips = state.project.clips || [];
    var c = clips[pv.index];
    if (!pv.loading && c && pv.video) {
      var end = Number(c.end) || 0;
      if (pv.video.currentTime >= end - 0.03) {
        if (pv.index >= clips.length - 1) { finishPlayback(); return; }
        loadClip(pv.index + 1, true);
      }
    }
    drawFrame();
    updateTime();
    pv.raf = requestAnimationFrame(tick);
  }

  function updateTime() {
    var el = q('#pvTime');
    if (!el) return;
    var clips = state.project.clips || [];
    var elapsed = 0;
    for (var i = 0; i < pv.index && i < clips.length; i++) {
      elapsed += Math.max(0, (Number(clips[i].end) || 0) - (Number(clips[i].start) || 0));
    }
    var c = clips[pv.index];
    if (c && pv.video) elapsed += clamp((pv.video.currentTime || 0) - (Number(c.start) || 0), 0, Math.max(0, (Number(c.end) || 0) - (Number(c.start) || 0)));
    var total = 0;
    clips.forEach(function (x) { total += Math.max(0, (Number(x.end) || 0) - (Number(x.start) || 0)); });
    el.textContent = mmss(elapsed) + ' / ' + mmss(total);
  }

  function playPreview() {
    var clips = state.project.clips || [];
    if (!clips.length) { toast('먼저 클립을 추가해 주세요.'); return; }
    if (!pv.canvas) initPreview();
    pv.playing = true;
    if (pv.index >= clips.length) pv.index = 0;
    loadClip(pv.index, true).then(function () {
      if (pv.raf) cancelAnimationFrame(pv.raf);
      pv.raf = requestAnimationFrame(tick);
    });
  }
  function stopPlayback() {
    pv.playing = false;
    if (pv.raf) { cancelAnimationFrame(pv.raf); pv.raf = 0; }
    if (pv.video) { try { pv.video.pause(); } catch (e) { } }
  }
  function finishPlayback() {
    pv.playing = false;
    if (pv.raf) { cancelAnimationFrame(pv.raf); pv.raf = 0; }
    if (pv.video) { try { pv.video.pause(); } catch (e) { } }
    if (pv.resolver) { var r = pv.resolver; pv.resolver = null; r(); }
    updateTime();
  }

  /* WebM 내보내기 */
  function ensureAudioGraph() {
    if (pv.srcNode) return true;
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      pv.audioCtx = new AC();
      pv.srcNode = pv.audioCtx.createMediaElementSource(pvEl());
      pv.dest = pv.audioCtx.createMediaStreamDestination();
      pv.srcNode.connect(pv.dest);
      pv.srcNode.connect(pv.audioCtx.destination);
      if (pv.audioCtx.state === 'suspended') { try { pv.audioCtx.resume(); } catch (e) { } }
      return true;
    } catch (e) { return false; }
  }

  function exportWebm() {
    var clips = state.project.clips || [];
    if (!clips.length) { toast('클립이 없습니다.'); return; }
    if (!window.MediaRecorder) {
      toast('이 브라우저는 MediaRecorder를 지원하지 않습니다. 타임라인 JSON을 내려받아 채팅에 보내 주세요.');
      return;
    }
    var mimes = ['video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm;codecs=vp8', 'video/webm'];
    var mime = '';
    for (var i = 0; i < mimes.length; i++) {
      if (MediaRecorder.isTypeSupported(mimes[i])) { mime = mimes[i]; break; }
    }
    if (!mime) { toast('WebM 녹화를 지원하지 않는 브라우저입니다. 타임라인 JSON을 사용해 주세요.'); return; }

    initPreview();
    var oldW = pv.canvas.width, oldH = pv.canvas.height;
    pv.canvas.width = 720; pv.canvas.height = 1280;

    var stream;
    try { stream = pv.canvas.captureStream(30); } catch (e) { toast('캔버스 녹화를 시작할 수 없습니다.'); return; }
    var withAudio = clips.some(function (c) {
      var v = videoMap()[c.videoId];
      return v && v.hasAudio !== false && v.source === 'local';
    });
    if (withAudio && ensureAudioGraph() && pv.dest) {
      pv.dest.stream.getAudioTracks().forEach(function (t) { try { stream.addTrack(t); } catch (e) { } });
    }

    var chunks = [];
    var failsafe = null;
    var rec;
    try {
      rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 7000000, audioBitsPerSecond: 128000 });
    } catch (e) {
      try { rec = new MediaRecorder(stream); } catch (e2) { toast('녹화기를 시작하지 못했습니다.'); return; }
    }
    rec.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
    rec.onstop = function () {
      if (failsafe) clearTimeout(failsafe);
      hideBusy();
      restoreCanvas();
      var blob = new Blob(chunks, { type: 'video/webm' });
      var ts = nowStamp().replace(/[: ]/g, '').replace(/-/g, '');
      downloadBlob('iloura_vlog_' + ts + '.webm', blob);
      var bar = q('#exBar'); if (bar) bar.style.width = '100%';
      toast('WebM을 내려받았습니다 (' + (blob.size / 1048576).toFixed(1) + 'MB).');
    };
    function restoreCanvas() {
      if (pv.canvas) { pv.canvas.width = oldW; pv.canvas.height = oldH; drawFrame(); }
    }

    pv.exportMode = true;
    showBusy('녹화 중… 창을 닫거나 다른 탭으로 이동하지 마세요');
    var bar = q('#exBar'); if (bar) bar.style.width = '0%';
    rec.start(250);

    pv.index = 0;
    loadClip(0, true);
    var startedAt = Date.now();
    var total = 0;
    clips.forEach(function (c) { total += Math.max(0, (Number(c.end) || 0) - (Number(c.start) || 0)); });

    pv.resolver = function () {
      setTimeout(function () {
        try { rec.stop(); } catch (e) { hideBusy(); restoreCanvas(); }
        pv.exportMode = false;
      }, 420);
    };
    pv.playing = true;
    if (pv.raf) cancelAnimationFrame(pv.raf);
    pv.raf = requestAnimationFrame(tick);

    failsafe = setTimeout(function () {
      if (rec.state !== 'inactive') {
        pv.playing = false;
        try { rec.stop(); } catch (e) { hideBusy(); restoreCanvas(); }
      }
    }, Math.max(20000, total * 1000 + 20000));

    var progressTimer = setInterval(function () {
      var b2 = q('#exBar');
      if (!b2) { clearInterval(progressTimer); return; }
      var frac = clamp((Date.now() - startedAt) / (total * 1000 || 1), 0, 0.98);
      b2.style.width = (frac * 100).toFixed(0) + '%';
      if (!pv.playing) clearInterval(progressTimer);
    }, 300);
  }

  /* ── 13. 동작 연결 ──────────────────────────────────────── */
  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-act]');
    if (!el) return;
    var act = el.getAttribute('data-act');
    var d = el.dataset;
    switch (act) {
      case 'go': go(d.view); break;
      case 'demo': loadDemo(); break;
      case 'clear-demo': clearDemo(); break;
      case 'del-trend': {
        if (!confirm('이 콘텐츠 지표를 삭제할까요?')) return;
        state.trends = state.trends.filter(function (t) { return t.id !== d.id; });
        save(); render(); toast('삭제했습니다.');
        break;
      }
      case 'pick-videos': { var pi = q('#videoPick'); if (pi) pi.click(); break; }
      case 'pick-catalog': { var ci = q('#catalogPick'); if (ci) ci.click(); break; }
      case 'open-video': { state.ui.drawer = d.id; renderDrawer(); break; }
      case 'close-drawer': { state.ui.drawer = null; renderDrawer(); break; }
      case 'del-video': {
        if (!confirm('이 영상을 라이브러리에서 삭제할까요? 올린 원본도 함께 지워집니다.')) return;
        idbDel(d.id);
        state.videos = state.videos.filter(function (v) { return v.id !== d.id; });
        state.ui.drawer = null;
        save(); render(); toast('삭제했습니다.');
        break;
      }
      case 'video-to-timeline': {
        var vv = videoMap()[d.id];
        if (!vv) return;
        addClip(vv.id);
        state.ui.drawer = null;
        go('edit');
        toast('타임라인에 추가했습니다.');
        break;
      }
      case 'export-catalog': exportCatalog(); break;
      case 'download-catalog-sample': download('iloura_video_catalog_sample.json', JSON.stringify({
        items: [{
          id: 'v-001', title: '교재 조판 3일차', driveUrl: 'https://drive.google.com/file/d/FILE_ID/view',
          folder: '2026 교재', category: '교재 집필 및 조판', durationSec: 74, resolution: '1080x1920',
          hasAudio: true, summary: 'B5 판형 여백을 잡는 과정', keywords: ['교재', '조판', '여백'],
          valueGrade: 'A', suggestedHooks: ['여백 하나로 책의 인상이 달라집니다'], thumbnail: ''
        }]
      }, null, 2)); break;
      case 'gen-again': { runGenerate(true); break; }
      case 'discard-draft': { state.draft = null; save(); render(); break; }
      case 'send-review': {
        var dr = state.draft;
        if (!dr) return;
        var plan = clone(dr);
        plan.id = uid('plan');
        plan.createdAt = nowISO();
        plan.updatedAt = nowISO();
        plan.status = '초안';
        plan.currentVersion = 1;
        plan.versions = [{ n: 1, savedAt: nowStamp(), note: '기획 추출 초안', data: snapshot(plan) }];
        state.plans.unshift(plan);
        state.ui.planId = plan.id;
        save();
        go('review', { planId: plan.id });
        toast('04 기획 검토로 보냈습니다.');
        break;
      }
      case 'select-plan': { state.ui.planId = d.id; saveSoon(); render(); break; }
      case 'set-status': {
        var p1 = findPlan(d.id);
        if (!p1) return;
        if (d.status === '최종 승인') {
          if (!p1.title || !(p1.scenes || []).length) { toast('제목과 장면을 먼저 채워 주세요.'); return; }
          if (!confirm('이 기획안을 최종 승인할까요? 승인 후 자동 편집 요청을 복사할 수 있습니다.')) return;
          p1.status = '최종 승인';
          p1.approvedAt = nowStamp();
        } else {
          p1.status = d.status;
        }
        p1.updatedAt = nowISO();
        save(); render();
        break;
      }
      case 'save-version': {
        var p2 = findPlan(d.id);
        if (!p2) return;
        var n = (p2.currentVersion || 1) + 1;
        p2.versions = p2.versions || [];
        p2.versions.push({ n: n, savedAt: nowStamp(), note: '수동 저장', data: snapshot(p2) });
        p2.currentVersion = n;
        p2.updatedAt = nowISO();
        save(); render(); toast('v' + n + '으로 저장했습니다.');
        break;
      }
      case 'restore-version': {
        var p3 = findPlan(d.id);
        if (!p3) return;
        var ver = null;
        (p3.versions || []).forEach(function (x) { if (String(x.n) === String(d.n)) ver = x; });
        if (!ver) return;
        if (!confirm('v' + d.n + ' 상태로 되돌릴까요? 지금 내용은 저장되지 않습니다.')) return;
        applySnapshot(p3, ver.data);
        p3.updatedAt = nowISO();
        save(); render(); toast('v' + d.n + '을 불러왔습니다. 새 버전으로 저장해 두세요.');
        break;
      }
      case 'use-title': {
        var p4 = findPlan(d.id);
        if (!p4) return;
        p4.title = d.title;
        p4.updatedAt = nowISO();
        save(); render();
        break;
      }
      case 'use-hook': {
        var p5 = findPlan(d.id);
        if (!p5) return;
        p5.hook = d.hook;
        p5.updatedAt = nowISO();
        save(); render();
        break;
      }
      case 'move-scene': {
        var p6 = findPlan(d.id);
        if (!p6) return;
        var i6 = Number(d.i), j6 = i6 + Number(d.dir);
        if (j6 < 0 || j6 >= p6.scenes.length) return;
        var tmp = p6.scenes[i6]; p6.scenes[i6] = p6.scenes[j6]; p6.scenes[j6] = tmp;
        p6.updatedAt = nowISO(); save(); render();
        break;
      }
      case 'del-scene': {
        var p7 = findPlan(d.id);
        if (!p7) return;
        p7.scenes.splice(Number(d.i), 1);
        p7.updatedAt = nowISO(); save(); render();
        break;
      }
      case 'add-scene': {
        var p8 = findPlan(d.id);
        var sel = q('#sceneAdd');
        if (!p8 || !sel || !sel.value) { toast('영상을 선택해 주세요.'); return; }
        var v8 = videoMap()[sel.value] || {};
        p8.scenes.push({ videoId: sel.value, start: 0, end: Math.min(num(v8.durationSec) || 12, 12), ment: v8.summary || '' });
        p8.updatedAt = nowISO(); save(); render();
        break;
      }
      case 'del-plan': {
        if (!confirm('이 기획안을 삭제할까요? 되돌릴 수 없습니다.')) return;
        state.plans = state.plans.filter(function (p) { return p.id !== d.id; });
        if (state.ui.planId === d.id) state.ui.planId = state.plans[0] ? state.plans[0].id : null;
        save(); render(); toast('삭제했습니다.');
        break;
      }
      case 'copy-agent': {
        var p9 = findPlan(d.id);
        if (!p9) return;
        if (p9.status !== '최종 승인') { toast('최종 승인 후에 복사할 수 있습니다.'); return; }
        copyText(agentText(p9)).then(function (ok) {
          toast(ok ? '편집 요청을 복사했습니다. 채팅에 붙여넣어 주세요.' : '복사 권한이 없습니다. JSON 내려받기를 사용해 주세요.');
        });
        break;
      }
      case 'download-plan': {
        var p10 = findPlan(d.id);
        if (!p10) return;
        download('iloura_plan_' + p10.id.slice(-6) + '.json', JSON.stringify(agentPayload(p10), null, 2));
        break;
      }
      case 'plan-to-timeline': {
        var p11 = findPlan(d.id);
        if (!p11) return;
        (p11.scenes || []).forEach(function (s) {
          state.project.clips.push({ id: uid('c'), videoId: s.videoId, start: Number(s.start) || 0, end: Number(s.end) || 0, caption: s.ment || '', style: p11.style || '07' });
        });
        save(); go('edit'); toast('장면을 타임라인으로 옮겼습니다.');
        break;
      }
      case 'add-clip': {
        var sel2 = q('#clipAdd');
        if (!sel2 || !sel2.value) { toast('영상을 선택해 주세요.'); return; }
        addClip(sel2.value); save(); render(); break;
      }
      case 'move-clip': {
        var i12 = Number(d.i), j12 = i12 + Number(d.dir);
        var cs = state.project.clips;
        if (j12 < 0 || j12 >= cs.length) return;
        var t12 = cs[i12]; cs[i12] = cs[j12]; cs[j12] = t12;
        save(); render(); break;
      }
      case 'del-clip': {
        state.project.clips.splice(Number(d.i), 1);
        save(); render(); break;
      }
      case 'clear-timeline': {
        if (!confirm('타임라인을 비울까요? 라이브러리 영상은 그대로 남습니다.')) return;
        state.project.clips = [];
        save(); render(); break;
      }
      case 'pv-play': playPreview(); break;
      case 'pv-pause': stopPlayback(); break;
      case 'pv-restart': { stopPlayback(); pv.index = 0; loadClip(0, false); break; }
      case 'export-webm': exportWebm(); break;
      case 'export-timeline': {
        var vids13 = videoMap();
        var payload = {
          request: 'iloura-content-studio/timeline',
          project: state.project.name,
          output: { width: 1080, height: 1920, fps: 30, format: 'mp4', faceMosaic: true, audioTarget: '-14 LUFS' },
          clips: state.project.clips.map(function (c, i) {
            var v = vids13[c.videoId] || {};
            var st = STYLE_MAP[c.style] || STYLES[6];
            return {
              order: i + 1, videoId: c.videoId, title: v.title || '', driveUrl: v.driveUrl || '', fileName: v.fileName || '',
              startSec: Number(c.start) || 0, endSec: Number(c.end) || 0, caption: c.caption || '',
              subtitleStyle: { id: st.id, name: st.name, font: st.font, colors: st.colors }
            };
          })
        };
        download('iloura_timeline.json', JSON.stringify(payload, null, 2));
        toast('타임라인 JSON을 내려받았습니다.');
        break;
      }
      case 'export-all': {
        var copy = JSON.parse(JSON.stringify(state));
        copy.exportedAt = nowISO();
        copy.note = '영상 원본 파일은 포함되지 않습니다. 목록과 메타데이터만 백업됩니다.';
        download('iloura_content_studio_backup_' + todayStr() + '.json', JSON.stringify(copy, null, 2));
        toast('백업을 내려받았습니다.');
        break;
      }
      default: break;
    }
  });

  function addClip(videoId) {
    var v = videoMap()[videoId] || {};
    var dur = num(v.durationSec) || 12;
    state.project.clips.push({
      id: uid('c'), videoId: videoId, start: 0,
      end: Math.min(dur, 12), caption: v.summary || v.title || '', style: '07'
    });
  }

  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function snapshot(p) {
    return {
      title: p.title, hook: p.hook, storyline: clone(p.storyline), scenes: clone(p.scenes),
      style: p.style, hashtags: clone(p.hashtags), titles: clone(p.titles || []), hooks: clone(p.hooks || [])
    };
  }
  function applySnapshot(p, d) {
    if (!d) return;
    if (d.title) p.title = d.title;
    if (d.hook) p.hook = d.hook;
    if (d.storyline) p.storyline = clone(d.storyline);
    if (d.scenes) p.scenes = clone(d.scenes);
    if (d.style) p.style = d.style;
    if (d.hashtags) p.hashtags = clone(d.hashtags);
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).then(function () { return true; }).catch(function () { return fallbackCopy(text); });
    }
    return Promise.resolve(fallbackCopy(text));
  }
  function fallbackCopy(text) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      var ok = document.execCommand('copy');
      ta.remove();
      return !!ok;
    } catch (e) { return false; }
  }

  /* ── 14. 기획 실행 연결 ─────────────────────────────────── */
  function runGenerate(again) {
    var form = q('#genForm');
    if (!form) return;
    var fd = new FormData(form);
    state.ui.gen = {
      trendId: fd.get('trendId'),
      category: fd.get('category') || '',
      keyword: String(fd.get('keyword') || '').trim()
    };
    var draft = buildDraft(fd.get('trendId'), state.ui.gen.keyword, state.ui.gen.category);
    if (!draft) return;
    state.draft = draft;
    save();
    render();
    if (again) {
      var box = q('.gen-result');
      if (box) box.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    toast('기획 초안을 만들었습니다.');
  }

  function wire(view) {
    var tf = q('#trendForm');
    if (tf) {
      tf.addEventListener('submit', function (e) {
        e.preventDefault();
        var fd = new FormData(tf);
        state.trends.unshift({
          id: uid('t'),
          date: fd.get('date') || todayStr(),
          title: String(fd.get('title') || '').trim(),
          type: fd.get('type') || 'reel',
          tags: String(fd.get('tags') || '').trim(),
          views: num(fd.get('views')), reach: num(fd.get('reach')),
          saves: num(fd.get('saves')), shares: num(fd.get('shares')),
          comments: num(fd.get('comments')), followers: num(fd.get('followers')),
          url: String(fd.get('url') || '').trim(),
          createdAt: nowISO()
        });
        save(); render();
        toast('지표를 등록했습니다.');
        var t2 = q('#trendForm input[name=title]');
        if (t2) t2.focus();
      });
    }

    var dz = q('#dropZone');
    if (dz) {
      ['dragenter', 'dragover'].forEach(function (ev) {
        dz.addEventListener(ev, function (e) { e.preventDefault(); dz.classList.add('over'); });
      });
      ['dragleave', 'drop'].forEach(function (ev) {
        dz.addEventListener(ev, function (e) { e.preventDefault(); dz.classList.remove('over'); });
      });
      dz.addEventListener('drop', function (e) {
        if (e.dataTransfer && e.dataTransfer.files) addVideoFiles(e.dataTransfer.files);
      });
    }
    ['fCat', 'fGrade', 'fSource'].forEach(function (id) {
      var el = q('#' + id);
      if (!el) return;
      el.addEventListener('change', function () {
        state.ui.lib.cat = q('#fCat') ? q('#fCat').value : '';
        state.ui.lib.grade = q('#fGrade') ? q('#fGrade').value : '';
        state.ui.lib.source = q('#fSource') ? q('#fSource').value : '';
        saveSoon();
        renderLibGrid();
      });
    });
    var fq = q('#fQ');
    if (fq) {
      fq.addEventListener('input', function () {
        state.ui.lib.q = fq.value;
        saveSoon();
        renderLibGrid();
      });
    }

    var gf = q('#genForm');
    if (gf) {
      gf.addEventListener('submit', function (e) { e.preventDefault(); runGenerate(false); });
    }

    /* 기획안 편집 입력 */
    qa('[data-plan][data-field]', q('#view') || document).forEach(function (el) {
      el.addEventListener('input', function () {
        var p = findPlan(el.getAttribute('data-plan'));
        if (!p) return;
        var f = el.getAttribute('data-field');
        var val = el.value;
        if (f.indexOf('storyline.') === 0) {
          p.storyline = p.storyline || {};
          p.storyline[f.split('.')[1]] = val;
        } else if (f === 'hashtags') {
          p.hashtags = val.split(/[\s,]+/).map(function (s) { return s.trim(); }).filter(Boolean);
        } else if (f === 'style') {
          p.style = val;
          render();
        } else {
          p[f] = val;
        }
        p.updatedAt = nowISO();
        saveSoon();
      });
    });
    qa('[data-plan][data-scene]', q('#view') || document).forEach(function (el) {
      el.addEventListener('input', function () {
        var p = findPlan(el.getAttribute('data-plan'));
        if (!p) return;
        var i = Number(el.getAttribute('data-scene'));
        var f = el.getAttribute('data-sfield');
        if (!p.scenes[i]) return;
        p.scenes[i][f] = f === 'ment' ? el.value : (Number(el.value) || 0);
        p.updatedAt = nowISO();
        saveSoon();
        var prev = q('#agentPreview');
        if (prev) prev.textContent = agentText(p).slice(0, 900) + '…';
      });
    });
    qa('[data-clip][data-cfield]', q('#view') || document).forEach(function (el) {
      el.addEventListener('input', function () {
        var i = Number(el.getAttribute('data-clip'));
        var f = el.getAttribute('data-cfield');
        var c = state.project.clips[i];
        if (!c) return;
        c[f] = f === 'caption' || f === 'style' ? el.value : (Number(el.value) || 0);
        if (f === 'style') { render(); }
        else { drawFrame(); }
        saveSoon();
      });
    });

  }

  function wireOnce() {
    var vp = q('#videoPick');
    if (vp) vp.addEventListener('change', function () { addVideoFiles(vp.files); vp.value = ''; });
    var cp = q('#catalogPick');
    if (cp) {
      cp.addEventListener('change', function () {
        var f = cp.files && cp.files[0];
        if (!f) return;
        var fr = new FileReader();
        fr.onload = function () { importCatalog(String(fr.result)); };
        fr.readAsText(f);
        cp.value = '';
      });
    }
    var ia = q('#importAll');
    if (ia) {
      ia.addEventListener('change', function () {
        var f = ia.files && ia.files[0];
        if (!f) return;
        var fr = new FileReader();
        fr.onload = function () { importAll(String(fr.result)); };
        fr.readAsText(f);
        ia.value = '';
      });
    }
  }

  function importAll(text) {
    var data;
    try { data = JSON.parse(text); } catch (e) { toast('JSON을 읽지 못했습니다.'); return; }
    if (!data || !Array.isArray(data.trends) || !Array.isArray(data.videos)) {
      toast('백업 파일 형식이 아닙니다.');
      return;
    }
    if (!confirm('지금 데이터(' + state.trends.length + '개 지표 · ' + state.videos.length + '개 영상 · ' + state.plans.length + '개 기획안)를 불러온 내용으로 바꿀까요?')) return;
    state.trends = data.trends;
    state.videos = data.videos;
    state.plans = data.plans || [];
    state.draft = data.draft || null;
    state.project = data.project && Array.isArray(data.project.clips) ? data.project : { name: '새 브이로그', clips: [] };
    state.ui.planId = state.plans[0] ? state.plans[0].id : null;
    save(); render();
    toast('백업을 불러왔습니다. 영상 원본은 다시 올려야 재생됩니다.');
  }

  /* ── 15. 예시 데이터 ───────────────────────────────────── */
  function loadDemo() {
    var d = todayStr();
    var demoTrends = [
      { id: uid('t'), date: '2026-12-05', title: '겨울 수면과 향 — 뉴로아로마 루틴', type: 'reel', tags: '수면, 향, 루틴', views: 18400, reach: 15200, saves: 1240, shares: 320, comments: 96, followers: 143, demo: true, createdAt: nowISO() },
      { id: uid('t'), date: '2026-12-08', title: '교재 조판 500쪽, 이렇게 만듭니다', type: 'carousel', tags: '교재, 조판, 교육', views: 6200, reach: 5400, saves: 410, shares: 88, comments: 41, followers: 52, demo: true, createdAt: nowISO() },
      { id: uid('t'), date: '2026-12-10', title: '향수 브랜드 탐방 — 성수', type: 'thread', tags: '향수, 브랜드, 성수', views: 9800, reach: 8600, saves: 260, shares: 210, comments: 33, followers: 64, demo: true, createdAt: nowISO() },
      { id: uid('t'), date: '2026-12-12', title: '에센셜 오일 한 방울의 차이', type: 'feed', tags: '에센셜오일, 아로마테라피', views: 3400, reach: 3100, saves: 190, shares: 40, comments: 18, followers: 21, demo: true, createdAt: nowISO() }
    ];
    var demoVideos = [
      { title: '교재 조판 3일차 — 여백 잡기', category: 'textbook', durationSec: 84, summary: 'B5 판형에서 여백과 행간을 맞추는 과정', sceneNote: '00:12 손이 자를 대는 장면', keywords: ['교재', '조판', '여백', 'B5', '교육과정'], valueGrade: 'S', suggestedHooks: ['여백 하나로 책의 인상이 달라집니다'] },
      { title: '출판사 대표와 저자 미팅', category: 'author', durationSec: 132, summary: '첫 미팅에서 원고 방향과 일정을 정리하는 자리', sceneNote: '01:05 계약서 넘기는 장면', keywords: ['출판', '저자', '미팅', '원고'], valueGrade: 'A', suggestedHooks: ['책이 나오기까지, 출판사에서 오간 이야기입니다'] },
      { title: '성수 향수 브랜드 탐방', category: 'brand', durationSec: 96, summary: '매장에서 향을 고르는 기준 세 가지를 짚는 장면', sceneNote: '00:31 시향지 집는 장면', keywords: ['향수', '브랜드', '성수', '조향'], valueGrade: 'S', suggestedHooks: ['향수 한 병을 고를 때 저는 이 세 가지를 봅니다'] },
      { title: '라벤더 원산지별 향 비교', category: 'oil', durationSec: 110, summary: '같은 라벤더라도 원산지에 따라 향이 어떻게 달라지는지', sceneNote: '00:48 병 세 개 나란히', keywords: ['에센셜오일', '라벤더', '원산지', '아로마테라피'], valueGrade: 'A', suggestedHooks: ['같은 라벤더라도 원산지가 다르면 향이 달라집니다'] },
      { title: '탄생향 블렌딩 5차 실험', category: 'blend', durationSec: 76, summary: '다섯 번의 실패 끝에 남은 배합을 정리하는 장면', sceneNote: '00:22 노트에 배합 적는 손', keywords: ['블렌딩', '탄생향', '제품개발', '배합'], valueGrade: 'A', suggestedHooks: ['이 향은 다섯 번을 버리고 나서 남았습니다'] },
      { title: '수업 전날 교안 점검', category: 'class', durationSec: 58, summary: '강의 전날 교안과 오일을 준비하는 순서', sceneNote: '00:15 책상 위 오일 정리', keywords: ['수업', '교안', '강의', '준비'], valueGrade: 'B', suggestedHooks: ['수업 전날 준비하는 시간이 수업의 절반입니다'] },
      { title: '지사 미팅 — 아카데미 운영 정리', category: 'academy', durationSec: 91, summary: '지사가 늘어도 흔들리지 않게 만든 운영 기준', sceneNote: '00:40 화이트보드에 일정 정리', keywords: ['아카데미', '지사', '운영', '사업'], valueGrade: 'A', suggestedHooks: ['1인 아카데미를 운영하며 가장 먼저 정리한 것은 이것입니다'] }
    ];
    demoTrends.forEach(function (t) { state.trends.push(t); });
    demoVideos.reverse().forEach(function (v) {
      state.videos.unshift({
        id: uid('v'), title: v.title, source: 'catalog', fileName: '', driveUrl: '', folder: '예시',
        category: v.category, durationSec: v.durationSec, resolution: '1080×1920', hasAudio: true,
        summary: v.summary, sceneNote: v.sceneNote, keywords: v.keywords, valueGrade: v.valueGrade,
        suggestedHooks: v.suggestedHooks, thumb: '', thumbnail: '', addedAt: nowISO(), demo: true
      });
    });
    save(); render();
    toast('예시 데이터를 불러왔습니다. 실제 지표를 넣기 전 구조를 확인해 보세요.');
  }
  function clearDemo() {
    state.trends = state.trends.filter(function (t) { return !t.demo; });
    state.videos = state.videos.filter(function (v) { return !v.demo; });
    save(); render();
    toast('예시 데이터를 지웠습니다.');
  }

  /* ── 16. 내려받기 · 알림 ───────────────────────────────── */
  function download(name, text, mime) {
    downloadBlob(name, new Blob([text], { type: mime || 'application/json;charset=utf-8' }));
  }
  function downloadBlob(name, blob) {
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { try { URL.revokeObjectURL(a.href); } catch (e) { } a.remove(); }, 2000);
  }
  var toastTimer = null;
  function toast(msg) {
    var el = q('#toast');
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.hidden = true; }, 4200);
  }
  function showBusy(msg) {
    var b = q('#busy'), t = q('#busyText');
    if (!b) return;
    if (t && msg) t.textContent = msg;
    b.hidden = false;
  }
  function hideBusy() { var b = q('#busy'); if (b) b.hidden = true; }

  /* ── 17. 시작 ───────────────────────────────────────────── */
  window.addEventListener('beforeunload', function () {
    if (saveTimer) { clearTimeout(saveTimer); save(); }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && state.ui.drawer) { state.ui.drawer = null; renderDrawer(); }
  });

  wireOnce();
  render();
  if (!state.trends.length && !state.videos.length && !state.plans.length) {
    /* 첫 방문: 빈 상태 안내만 보여 준다 */
  }
})();
