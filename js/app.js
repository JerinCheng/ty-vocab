/* ==========================================================
   应用主逻辑：路由 / 首页 / 查词 / 单词本
   ========================================================== */
const App = (() => {
  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  let screen = 'home';
  let current = null;       // { entry, fromBank, audio }
  let bankSort = 'due';
  let bankQuery = '';

  /* ---------- 路由 ---------- */
  function nav(name){
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    const el = $('screen-' + name);
    if (el) el.classList.add('active');
    screen = name;
    document.body.classList.toggle('reading', name === 'word' || name === 'bank');
    if (name === 'home') renderHome();
    if (name === 'bank') renderBank();
    if (name === 'review'){ const t = $('toast'); if (t) t.classList.remove('show'); Review.open(); }
  }

  /* ---------- 首页 ---------- */
  function greet(){
    const h = new Date().getHours();
    if (h >= 5 && h < 10) return '早上好呀 ☀️';
    if (h >= 10 && h < 13) return '中午好，背几个词？';
    if (h >= 13 && h < 18) return '下午好，来复习一下';
    return '晚上好，睡前记忆更牢';
  }

  function renderHome(){
    const all = Store.all();
    const due = Store.due();
    const t = Store.today();
    $('home-total').textContent = all.length;
    $('home-due').textContent = due.length;
    $('home-done').textContent = t.reviews || 0;
    $('home-streak').textContent = Store.streak();
    $('home-greet').textContent = greet();

    $('bank-sub').textContent = all.length ? all.length + ' 个单词' : '去添加第一个单词';
    $('review-sub').textContent = due.length ? ('今天有 ' + due.length + ' 个待复习') : (all.length ? '今天的都背完啦' : '先添加些单词吧');

    const tip = $('home-tip-text');
    if (!all.length) tip.textContent = '小提示：查词后点「加入单词本」，它就会按遗忘曲线安排复习哦。';
    else if (due.length) tip.textContent = '今天有 ' + due.length + ' 个单词到期了，记忆正在变淡，快去滚动复习吧。';
    else tip.textContent = '今天的复习完成啦 🎉 猫猫狗狗都在夸你。';

    renderWeek();

    // 吉祥物
    document.querySelectorAll('.entry-mascot').forEach(el => {
      el.innerHTML = BG.mascot(el.dataset.mascot);
    });
    const badge = $('brand-badge');
    if (badge && !badge.dataset.done){
      badge.innerHTML = BG.svg(BG.chars[Math.floor(Math.random() * BG.chars.length)]);
      badge.style.padding = '0';
      badge.dataset.done = '1';
    }
  }

  function renderWeek(){
    const box = $('week-days');
    if (!box) return;
    const names = ['日','一','二','三','四','五','六'];
    const stats = Store.stats();
    let html = '', filled = 0;
    for (let i = 6; i >= 0; i--){
      const d = new Date();
      d.setDate(d.getDate() - i);
      const k = Store.dayKey(d);
      const s = stats[k];
      const on = !!(s && s.reviews > 0);
      if (on) filled++;
      const today = i === 0;
      html += '<div class="week-day"><div class="week-dot' + (on ? ' on' : '') + (today ? ' today' : '') + '">' + (on ? '✓' : '·') + '</div>' +
        '<div class="week-label">' + (today ? '今天' : '周' + names[d.getDay()]) + '</div></div>';
    }
    box.innerHTML = html;
    $('week-summary').textContent = filled + ' / 7 天';
  }

  /* ---------- 查词 ---------- */
  async function openWord(q, opts){
    opts = opts || {};
    q = String(q || '').trim();
    if (!q) return;
    nav('word');
    $('word-scroll').scrollTop = 0;

    // 骨架
    $('w-word').textContent = q;
    $('w-phonetic').textContent = '';
    $('w-tags').innerHTML = '';
    $('w-zh').innerHTML = '<div class="placeholder-note">正在查词…</div>';
    $('w-en').innerHTML = '<div class="placeholder-note">正在加载…</div>';
    $('w-ex').innerHTML = '<div class="placeholder-note">正在加载…</div>';
    $('w-offline-badge').classList.add('hidden');
    $('w-stats').classList.add('hidden');
    $('w-delete').classList.add('hidden');
    $('w-add').classList.remove('hidden');
    $('w-add').disabled = true;
    $('w-add').textContent = '查词中…';

    current = { entry: null, fromBank: !!opts.fromBank, audio: '' };

    let entry = null;
    if (opts.fromBank){
      const rec = Store.get(q);
      if (rec){
        entry = { w: rec.w, ph: rec.ph, tr: rec.tr, tag: rec.tag, collins: rec.collins, oxford: rec.oxford, bnc: rec.bnc, frq: rec.frq, source: 'offline', mt: rec.mt };
      }
    }
    if (!entry){
      entry = await Dict.lookup(q);
    }
    if (screen !== 'word') return;

    if (!entry){
      renderNotFound(q);
      return;
    }
    current.entry = entry;
    $('w-word').textContent = entry.w || q;
    $('w-phonetic').textContent = entry.ph ? '/' + entry.ph + '/' : '';

    // 标签
    const tagHtml = [];
    Dict.tags(entry.tag).forEach(t => tagHtml.push('<span class="tag">' + esc(t) + '</span>'));
    if (entry.collins) tagHtml.push('<span class="tag amber">柯林斯 ' + '★'.repeat(Math.min(5, entry.collins)) + '</span>');
    if (entry.oxford) tagHtml.push('<span class="tag amber">牛津核心</span>');
    $('w-tags').innerHTML = tagHtml.join('');

    if (entry.source === 'offline') $('w-offline-badge').classList.remove('hidden');
    else $('w-offline-badge').classList.add('hidden');

    renderZh(entry);
    renderMeta(entry);

    // 在线补充
    Dict.enrich(entry.w).then(d => {
      if (!current || !current.entry || current.entry.w !== entry.w) return;
      current.audio = d.audio || '';
      if (d.phonetic && !entry.ph){
        entry.ph = d.phonetic;
        $('w-phonetic').textContent = '/' + d.phonetic + '/';
      }
      renderEn(d.en);
      renderExamples(d.examples, d.en);
    }).catch(() => {
      renderEn([]);
      renderExamples([], []);
    });
  }

  function renderZh(entry){
    const list = Dict.senses(entry.tr);
    if (!list.length){
      const note = entry.mt ? '中文释义来自机器翻译：' + entry.mt : '离线词库中没有这个词的中文释义（可以点 🔊 听发音）。';
      $('w-zh').innerHTML = '<div class="placeholder-note">' + esc(note) + '</div>';
      return;
    }
    const kc = Dict.keyCount(entry);
    let html = '';
    if (kc > 0) html += '<div class="sense-note">下划线标注的是常用释义</div>';
    list.forEach((s, i) => {
      html += '<div class="sense-item"><span class="pos ' + esc(s.pos) + '">' + esc(s.pos || '·') + '</span>' +
        '<span class="sense-text' + (i < kc ? ' key' : '') + '">' + esc(s.text) + '</span></div>';
    });
    $('w-zh').innerHTML = html;
  }

  function renderMeta(entry){
    const rec = Store.get(entry.w);
    const inBank = !!rec;
    const add = $('w-add');
    if (inBank){
      add.textContent = '✓ 已在单词本';
      add.disabled = true;
      $('w-delete').classList.remove('hidden');
      $('w-delete').onclick = () => confirmDelete(entry.w);
      const s = rec.srs;
      $('w-stats').classList.remove('hidden');
      $('w-stats').innerHTML =
        '<div><b>' + ((s.reps || 0) + (s.lapses || 0)) + '</b><span>复习次数</span></div>' +
        '<div><b>' + (s.strength || 0) + '%</b><span>记忆强度</span></div>' +
        '<div><b>' + SRS.dueLabel(s.due) + '</b><span>下次复习</span></div>';
    } else {
      add.textContent = '＋ 加入单词本';
      add.disabled = false;
      $('w-delete').classList.add('hidden');
      $('w-stats').classList.add('hidden');
    }
  }

  function renderEn(list){
    if (!list || !list.length){
      $('w-en').innerHTML = '<div class="placeholder-note">暂无英文释义（可能未联网，稍后再试）。</div>';
      return;
    }
    $('w-en').innerHTML = list.map(x =>
      '<div class="en-item"><span class="en-pos">' + esc(x.pos || '') + '</span>' + esc(x.def) + '</div>'
    ).join('');
  }

  function renderExamples(exs){
    if (!exs || !exs.length){
      $('w-ex').innerHTML = '<div class="placeholder-note">暂无例句（网络不可用时会这样）。</div>';
      return;
    }
    const w = ((current && current.entry && current.entry.w) || '').toLowerCase();
    function highlight(text){
      const raw = String(text || '');
      if (!w) return esc(raw);
      const idx = raw.toLowerCase().indexOf(w);
      if (idx < 0) return esc(raw);
      return esc(raw.slice(0, idx)) + '<b>' + esc(raw.slice(idx, idx + w.length)) + '</b>' + esc(raw.slice(idx + w.length));
    }
    $('w-ex').innerHTML = exs.map(x => {
      return '<div class="ex-item"><div class="ex-en">' + highlight(x.en) + '</div>' + (x.zh ? '<div class="ex-zh">' + esc(x.zh) + '</div>' : '') + '</div>';
    }).join('');
  }

  function renderNotFound(q){
    current = { entry: null, fromBank: false, audio: '' };
    $('w-word').textContent = q;
    $('w-phonetic').textContent = '';
    $('w-tags').innerHTML = '';
    $('w-zh').innerHTML = '<div class="placeholder-note">😿 没查到「' + esc(q) + '」。<br>检查一下拼写，或换个常用词；也可能是当前没有网络。离线词库覆盖 5.8 万常用词。</div>';
    $('w-en').innerHTML = '<div class="placeholder-note">—</div>';
    $('w-ex').innerHTML = '<div class="placeholder-note">—</div>';
    $('w-add').disabled = true;
    $('w-add').textContent = '没有可加入的词条';
  }

  /* ---------- 单词本 ---------- */
  function renderBank(){
    const all = Store.all();
    $('bank-head-count').textContent = all.length + ' 词';
    let list = all.slice();

    if (bankQuery){
      const q = bankQuery.toLowerCase();
      list = list.filter(x => (x.w || '').toLowerCase().includes(q) || (x.tr || '').toLowerCase().includes(q));
    }
    switch (bankSort){
      case 'due': list.sort((a, b) => (a.srs.due || 0) - (b.srs.due || 0)); break;
      case 'new': list.sort((a, b) => (b.addedAt || 0) - (a.addedAt || 0)); break;
      case 'weak': list.sort((a, b) => (a.srs.strength || 0) - (b.srs.strength || 0)); break;
      case 'az': list.sort((a, b) => (a.w || '').localeCompare(b.w || '')); break;
    }

    const box = $('bank-list');
    const empty = $('bank-empty');

    if (!all.length){
      box.innerHTML = '';
      empty.classList.remove('hidden');
      empty.querySelector('h3').textContent = '单词本还是空的';
      empty.querySelector('p').textContent = '回首页搜一个单词，点「加入单词本」就可以开始啦。';
      return;
    }
    empty.classList.add('hidden');

    if (!list.length){
      box.innerHTML = '<div class="placeholder-note" style="text-align:center;padding:40px 0;">没有匹配的单词</div>';
      return;
    }

    const now = Date.now();
    box.innerHTML = list.map(x => {
      const due = (x.srs.due || 0) <= now;
      const first = Dict.senses(x.tr)[0];
      const zh = first ? ((first.pos ? first.pos + ' ' : '') + first.text) : '（暂无释义）';
      const st = x.srs.strength || 0;
      return '<button class="bank-item" data-w="' + esc(x.w) + '">' +
        '<div class="bank-main">' +
          '<div class="bank-word">' + (due ? '<span class="dot"></span>' : '') + esc(x.w) + '</div>' +
          '<div class="bank-zh">' + esc(zh) + '</div>' +
        '</div>' +
        '<div class="bank-side">' +
          '<div class="bank-strength"><i style="width:' + st + '%;background:' + SRS.strengthColor(st) + '"></i></div>' +
          '<div class="bank-due' + (due ? ' now' : '') + '">' + SRS.dueLabel(x.srs.due) + '</div>' +
        '</div>' +
      '</button>';
    }).join('');

    box.querySelectorAll('.bank-item').forEach(b => {
      b.addEventListener('click', () => openWord(b.dataset.w, { fromBank: true }));
    });
  }

  /* ---------- 发音 ---------- */
  function speak(){
    const w = current && current.entry ? current.entry.w : '';
    if (!w) return;
    if (current.audio){
      const a = new Audio(current.audio);
      a.play().catch(() => tts(w));
      return;
    }
    tts(w);
  }
  function tts(w){
    if (!('speechSynthesis' in window)) { toast('这个浏览器不支持发音'); return; }
    const u = new SpeechSynthesisUtterance(w);
    u.lang = 'en-US'; u.rate = 0.88; u.pitch = 1;
    try { speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e){}
  }

  /* ---------- 加入 / 删除 ---------- */
  function addCurrent(){
    if (!current || !current.entry) return;
    const r = Store.add(current.entry);
    if (r.ok){
      toast('已加入单词本 🐱');
      confetti(14);
      renderMeta(current.entry);
    } else if (r.reason === 'exists'){
      toast('这个词已经在单词本里啦');
      renderMeta(current.entry);
    }
  }

  function confirmDelete(w){
    showSheet({
      title: '删除「' + w + '」？',
      text: '删除后，它的学习记录和复习进度也会一起消失。',
      ok: '删除',
      onOk: () => {
        Store.remove(w);
        toast('已删除');
        nav('bank');
      }
    });
  }

  /* ---------- 弹层 / Toast / 彩带 ---------- */
  let toastTimer = null;
  function toast(msg){
    const t = $('toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 1800);
  }

  let sheetCb = null;
  function showSheet(o){
    $('sheet-title').textContent = o.title || '';
    $('sheet-text').textContent = o.text || '';
    $('sheet-ok').textContent = o.ok || '确定';
    sheetCb = o.onOk || null;
    $('sheet-mask').classList.remove('hidden');
  }
  function hideSheet(){ $('sheet-mask').classList.add('hidden'); sheetCb = null; }

  function confetti(n){
    const layer = $('confetti');
    const colors = ['#7fe3c0', '#ffc96b', '#ff8f7c', '#b8a6ff', '#8fd0f0'];
    for (let i = 0; i < (n || 12); i++){
      const d = document.createElement('i');
      d.className = 'confetti';
      d.style.left = (10 + Math.random() * 80) + '%';
      d.style.top = (10 + Math.random() * 20) + '%';
      d.style.background = colors[i % colors.length];
      d.style.setProperty('--cx', (Math.random() * 160 - 80) + 'px');
      d.style.setProperty('--cr', (Math.random() * 540 - 270) + 'deg');
      d.style.setProperty('--dur', (1.1 + Math.random() * 1.1) + 's');
      layer.appendChild(d);
      setTimeout(() => d.remove(), 2400);
    }
  }

  /* ---------- 初始化 ---------- */
  function init(){
    BG.init();
    Review.init();

    $('search-form').addEventListener('submit', e => {
      e.preventDefault();
      const q = $('home-search').value.trim();
      if (!q) { $('home-search').focus(); return; }
      openWord(q);
    });
    $('home-search').addEventListener('input', e => Dict.preload(e.target.value));

    $('go-bank').addEventListener('click', () => nav('bank'));
    $('go-review').addEventListener('click', () => nav('review'));
    $('word-back').addEventListener('click', () => nav(current && current.fromBank ? 'bank' : 'home'));
    $('word-speak').addEventListener('click', speak);
    $('w-add').addEventListener('click', addCurrent);

    $('bank-back').addEventListener('click', () => nav('home'));
    $('bank-empty-back').addEventListener('click', () => { nav('home'); setTimeout(() => $('home-search').focus(), 350); });
    $('bank-search').addEventListener('input', e => { bankQuery = e.target.value.trim(); renderBank(); });
    $('bank-sorts').addEventListener('click', e => {
      const b = e.target.closest('.chip');
      if (!b) return;
      bankSort = b.dataset.sort;
      document.querySelectorAll('#bank-sorts .chip').forEach(c => c.classList.toggle('active', c === b));
      renderBank();
    });

    $('sheet-cancel').addEventListener('click', hideSheet);
    $('sheet-mask').addEventListener('click', e => { if (e.target === $('sheet-mask')) hideSheet(); });
    $('sheet-ok').addEventListener('click', () => {
      const cb = sheetCb; hideSheet();
      if (cb) cb();
    });

    document.addEventListener('keydown', e => {
      if (e.key === 'Escape'){
        if (!$('sheet-mask').classList.contains('hidden')) hideSheet();
        else if (screen === 'word') nav(current && current.fromBank ? 'bank' : 'home');
      }
    });

    renderHome();

    if ('serviceWorker' in navigator){
      window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
    }
  }

  return { init, nav, toast, confetti, speak };
})();

document.addEventListener('DOMContentLoaded', () => App.init());
