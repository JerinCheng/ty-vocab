/* ==========================================================
   背单词：滚动复习会话（拼写卡 + 认识卡，左右滑 + 按钮）
   ========================================================== */
const Review = (() => {
  const $ = id => document.getElementById(id);
  let S = null;

  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function fmtTime(sec){
    const m = Math.floor(sec / 60), s = sec % 60;
    return m + ':' + String(s).padStart(2, '0');
  }

  /* ---------- 会话入口 ---------- */
  function open(opts){
    opts = opts || {};
    if (S){ clearInterval(S.timer); S.active = false; S = null; }
    const all = Store.all();
    if (!all.length){ showEmpty('empty'); return; }
    let queue;
    if (opts.extra){
      queue = all.slice().sort((a, b) => (a.srs.strength || 0) - (b.srs.strength || 0)).slice(0, 5);
    } else {
      queue = Store.due();
    }
    if (!queue.length){ showEmpty('nodue'); return; }
    start(queue);
  }

  function start(words){
    S = {
      queue: words.map(w => ({ rec: w, mode: null, fails: 0 })),
      total: words.length,
      done: new Set(),
      firstPass: new Set(),
      failedOnce: new Set(),
      spellTotal: 0, spellOk: 0, recogTotal: 0, recogOk: 0,
      startedAt: Date.now(),
      active: true,
      card: null, locked: false,
      timer: null
    };
    $('rv-empty').classList.add('hidden');
    $('rv-done').classList.add('hidden');
    $('rv-stage').classList.remove('hidden');
    $('rv-actions').classList.remove('hidden');
    $('rv-head').style.visibility = 'visible';
    document.body.classList.add('reviewing');
    updateProgress();
    updateTimer();
    S.timer = setInterval(updateTimer, 1000);
    next();
  }

  function updateTimer(){
    if (!S) return;
    $('rv-timer').textContent = fmtTime(Math.floor((Date.now() - S.startedAt) / 1000));
  }

  function updateProgress(){
    if (!S) return;
    const pct = S.total ? Math.round(S.done.size / S.total * 100) : 0;
    $('rv-fill').style.width = pct + '%';
    $('rv-count').textContent = S.done.size + ' / ' + S.total;
  }

  /* ---------- 出卡 ---------- */
  function next(){
    if (!S || !S.active) return;
    S.locked = false;
    S.card = null;
    const card = $('rv-card');

    // 找下一张
    while (S.queue.length){
      const item = S.queue.shift();
      if (S.done.has(item.rec.w)) continue;
      if (!item.mode) item.mode = SRS.chooseMode(item.rec.srs);
      S.card = {
        item,
        mode: item.mode,
        startedAt: Date.now(),
        peeked: false,
        hints: 0,
        moved: false
      };
      break;
    }
    if (!S.card){ finish(); return; }

    card.className = 'rv-card';
    card.style.transform = '';
    card.style.opacity = '';
    if (S.card.mode === 'recog') renderRecog(); else renderSpell();
    requestAnimationFrame(() => card.classList.add('enter'));
  }

  function senseHTML(rec, limit){
    const list = Dict.senses(rec.tr).slice(0, limit || 8);
    if (!list.length) return '<div class="rv-zh-line">（暂无中文释义）</div>';
    return list.map(s => '<div class="rv-zh-line">' + (s.pos ? '<span class="pos">' + esc(s.pos) + '</span>' : '') + esc(s.text) + '</div>').join('');
  }

  function renderRecog(){
    const rec = S.card.item.rec;
    const card = $('rv-card');
    card.innerHTML = '<div class="rv-label">看英文 · 你认识它吗</div>' +
      '<div class="rv-word">' + esc(rec.w) + '</div>' +
      (rec.ph ? '<div class="rv-phon">/' + esc(rec.ph) + '/</div>' : '') +
      '<div class="rv-mean-box hidden" id="rv-mean-box">' + senseHTML(rec, 4) + '</div>' +
      '<div class="rv-tap-mean" id="rv-tap-mean">想不起来？点一下卡片看释义</div>';

    $('rv-mean-box').className = 'rv-mean-box hidden';

    const tap = () => {
      if (S.locked || !S.card) return;
      if (S.card.moved) return;
      if (S.card.peeked) return;
      S.card.peeked = true;
      $('rv-mean-box').classList.remove('hidden');
      $('rv-tap-mean').outerHTML = '<div class="rv-peeked">👀 已经偷看啦 · 这次评分会低一点</div>';
    };
    card.addEventListener('click', tap);

    setActionsRecog();
    bindSwipe();
  }

  function renderSpell(){
    const rec = S.card.item.rec;
    const card = $('rv-card');
    card.innerHTML = '<div class="rv-label">看中文 · 拼出英文</div>' +
      '<div class="rv-zh-box">' + senseHTML(rec, 3) + '</div>' +
      '<div class="rv-typing"><input id="rv-input" type="text" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="send" placeholder="输入英文单词"></div>' +
      '<div class="rv-pattern" id="rv-pattern"></div>';

    const input = $('rv-input');
    input.addEventListener('keydown', e => {
      if (e.key === 'Enter'){ e.preventDefault(); submitSpell(); }
    });
    setTimeout(() => { try { input.focus(); } catch (e){} }, 120);

    setActionsSpell();
  }

  /* ---------- 操作区 ---------- */
  function setActionsRecog(){
    const wrap = $('rv-actions');
    wrap.className = 'rv-actions';
    wrap.innerHTML = '<button class="rv-btn rv-no" id="rv-no"><b>✕</b><span>不认识</span></button>' +
      '<button class="rv-btn rv-yes" id="rv-yes"><b>✓</b><span>认识</span></button>';
    $('rv-no').onclick = () => answerRecog(false);
    $('rv-yes').onclick = () => answerRecog(true);
    $('rv-swipe-hint').classList.remove('hidden');
  }

  function setActionsSpell(){
    const wrap = $('rv-actions');
    wrap.className = 'rv-actions spell';
    wrap.innerHTML = '<button class="rv-hint" id="rv-hint"><b>💡</b><span>提示</span></button>' +
      '<button class="rv-btn rv-yes rv-submit" id="rv-submit"><b>✓</b><span>提交答案</span></button>';
    $('rv-hint').onclick = useHint;
    $('rv-submit').onclick = submitSpell;
    $('rv-swipe-hint').classList.add('hidden');
  }

  function useHint(){
    if (!S || !S.card || S.locked) return;
    const rec = S.card.item.rec;
    S.card.hints++;
    const word = rec.w;
    const revealed = Math.min(S.card.hints, word.length);
    let pat = '';
    for (let i = 0; i < word.length; i++){
      const ch = word[i];
      if (!/[a-zA-Z]/.test(ch)) { pat += ch; continue; }
      pat += i < revealed ? ch.toUpperCase() : '_';
    }
    $('rv-pattern').textContent = pat.split('').join(' ');
    if (revealed >= word.length){
      $('rv-pattern').textContent = '已经全告诉你了，再拼一次吧';
    }
  }

  function submitSpell(){
    if (!S || !S.card || S.locked) return;
    const rec = S.card.item.rec;
    const input = $('rv-input');
    if (!input) return;
    const val = Dict.norm(input.value);
    if (!val){ input.focus(); return; }
    const target = Dict.norm(rec.w);
    const clean = s => s.replace(/[\s\-']/g, '');
    const ok = clean(val) === clean(target);

    S.locked = true;
    $('rv-submit').disabled = true;
    const ms = Date.now() - S.card.startedAt;
    S.spellTotal++;
    if (ok) S.spellOk++;

    const q = SRS.grade(rec.srs, { mode: 'spell', ok, ms, hints: S.card.hints, len: rec.w.length });
    SRS.apply(rec.srs, q, 'spell', Date.now());
    Store.bump('spell', ok);

    if (ok){
      input.classList.add('right');
      feedback('✓ 拼对了！', 'ok');
      App.confetti(10);
      markDone(rec.w);
      setTimeout(() => { if (S) slideOut('right'); }, 680);
    } else {
      input.classList.add('wrong');
      feedback('正确答案：' + rec.w, 'bad', 1500);
      // 展示正确拼写
      if ($('rv-pattern')) $('rv-pattern').textContent = rec.w;
      requeue(rec, 'spell');
      setTimeout(() => { if (S) slideOut('left'); }, 1600);
    }
  }

  function answerRecog(ok, fromSwipe){
    if (!S || !S.card || S.locked) return;
    const rec = S.card.item.rec;
    S.locked = true;
    const ms = Date.now() - S.card.startedAt;
    const peeked = !!S.card.peeked;
    S.recogTotal++;
    if (ok) S.recogOk++;

    const q = SRS.grade(rec.srs, { mode: 'recog', ok, ms, peeked });
    SRS.apply(rec.srs, q, 'recog', Date.now());
    Store.bump('recog', ok);

    if (ok){
      feedback(q >= 4 ? '✓ 记得很牢！' : '✓ 记住了', 'ok');
      markDone(rec.w);
      setTimeout(() => { if (S) slideOut('right'); }, 520);
    } else {
      // 不认识：先展示释义
      const box = $('rv-mean-box');
      if (box) box.classList.remove('hidden');
      const tip = $('rv-tap-mean');
      if (tip) tip.outerHTML = '<div class="rv-peeked">没关系，记住它，稍后会再出现</div>';
      feedback('✗ 再记一遍', 'bad', 900);
      requeue(rec, 'recog');
      setTimeout(() => { if (S) slideOut('left'); }, 1700);
    }
  }

  function requeue(rec, mode){
    if (!S) return;
    const item = S.card.item;
    item.fails = (item.fails || 0) + 1;
    S.failedOnce.add(rec.w);
    if (item.fails >= 3){ S.done.add(rec.w); updateProgress(); return; } // 最多重来 3 次，避免卡死
    const at = Math.min(3 + Math.floor(Math.random() * 3), S.queue.length);
    S.queue.splice(at, 0, { rec, mode, fails: item.fails });
  }

  function markDone(w){
    S.done.add(w);
    if (!S.failedOnce.has(w)) S.firstPass.add(w);
    updateProgress();
  }

  function slideOut(dir){
    const card = $('rv-card');
    card.style.transform = '';
    card.classList.add(dir === 'right' ? 'swipe-right' : 'swipe-left');
    setTimeout(showNext, 260);
  }
  function showNext(){
    if (!S) return;
    next();
  }

  let fbTimer = null;
  function feedback(text, type, ms){
    let fb = $('rv-feedback');
    if (!fb){
      fb = document.createElement('div');
      fb.id = 'rv-feedback';
      fb.className = 'rv-feedback';
      $('rv-stage').appendChild(fb);
    }
    fb.textContent = text;
    fb.className = 'rv-feedback ' + (type || 'ok');
    void fb.offsetWidth;
    fb.classList.add('show');
    clearTimeout(fbTimer);
    fbTimer = setTimeout(() => fb.classList.remove('show'), ms || 800);
  }

  /* ---------- 左右滑 ---------- */
  function bindSwipe(){
    const card = $('rv-card');
    let sx = 0, sy = 0, dx = 0, active = false;
    card.addEventListener('pointerdown', e => {
      if (!S || !S.card || S.locked) return;
      active = true; sx = e.clientX; sy = e.clientY; dx = 0;
      card.style.transition = 'none';
      try { card.setPointerCapture(e.pointerId); } catch (err){}
    });
    card.addEventListener('pointermove', e => {
      if (!active) return;
      const mx = e.clientX - sx, my = e.clientY - sy;
      if (Math.abs(my) > Math.abs(mx) * 1.5) return;
      dx = mx;
      if (Math.abs(dx) > 8) S.card.moved = true;
      card.style.transform = 'translateX(' + dx + 'px) rotate(' + (dx / 24).toFixed(1) + 'deg)';
      card.style.opacity = 1 - Math.min(Math.abs(dx) / 700, .3);
    });
    const end = () => {
      if (!active) return;
      active = false;
      card.style.transition = '';
      if (Math.abs(dx) > 88){
        card.style.transform = ''; card.style.opacity = '';
        answerRecog(dx > 0, true);
      } else {
        card.style.transform = ''; card.style.opacity = '';
      }
      dx = 0;
      setTimeout(() => { if (S && S.card) S.card.moved = false; }, 60);
    };
    card.addEventListener('pointerup', end);
    card.addEventListener('pointercancel', end);
  }

  /* ---------- 结束 / 空状态 ---------- */
  function finish(){
    if (!S) return;
    clearInterval(S.timer);
    const seconds = Math.max(1, Math.round((Date.now() - S.startedAt) / 1000));
    const stats = {
      words: S.done.size,
      spellAcc: S.spellTotal ? Math.round(S.spellOk / S.spellTotal * 100) : null,
      time: fmtTime(seconds)
    };
    $('rv-stage').classList.add('hidden');
    $('rv-actions').classList.add('hidden');
    $('rv-head').style.visibility = 'hidden';
    $('rv-done').classList.remove('hidden');
    document.body.classList.remove('reviewing');
    $('rv-done-stats').innerHTML =
      '<div class="done-stat"><b>' + stats.words + '</b><span>复习词数</span></div>' +
      '<div class="done-stat"><b>' + (stats.spellAcc == null ? '—' : stats.spellAcc + '%') + '</b><span>拼写正确率</span></div>' +
      '<div class="done-stat"><b>' + stats.time + '</b><span>用时</span></div>';
    const quotes = [
      '认真背单词的你，今天也超棒。',
      '记不住没关系，多滚动几轮就记住啦。',
      '猫猫狗狗都在给你加油 🐱🐶',
      '今天的努力，会在某天突然开花。',
      '休息一下，让大脑自己整理记忆吧。'
    ];
    $('rv-done-quote').textContent = quotes[Math.floor(Math.random() * quotes.length)];
    $('rv-done').querySelector('.done-mascot').innerHTML = BG.svg(BG.chars[Math.floor(Math.random() * BG.chars.length)]);
    App.confetti(26);
    Store.flush();
    S.active = false;
  }

  function showEmpty(kind){
    $('rv-stage').classList.add('hidden');
    $('rv-actions').classList.add('hidden');
    $('rv-done').classList.add('hidden');
    $('rv-head').style.visibility = 'hidden';
    const box = $('rv-empty');
    box.classList.remove('hidden');
    const extra = $('rv-extra');
    if (kind === 'empty'){
      $('rv-empty-mascot').textContent = '📒';
      $('rv-empty-title').textContent = '单词本还是空的';
      $('rv-empty-text').textContent = '先回首页搜几个单词加进来，再开始背吧。';
      extra.classList.add('hidden');
      $('rv-empty-back').textContent = '去查词';
    } else {
      $('rv-empty-mascot').textContent = '🎉';
      $('rv-empty-title').textContent = '今天的词都背完啦';
      $('rv-empty-text').textContent = '很好！想再巩固一下也可以随便复习 5 个。';
      extra.classList.remove('hidden');
      $('rv-empty-back').textContent = '回首页';
    }
    document.body.classList.remove('reviewing');
  }

  function exit(){
    if (S){
      clearInterval(S.timer);
      S.active = false;
      Store.flush();
    }
    document.body.classList.remove('reviewing');
    App.nav('home');
    App.toast('进度已保存，随时可以继续 💾');
  }

  function init(){
    $('rv-exit').addEventListener('click', exit);
    $('rv-done-home').addEventListener('click', () => { App.nav('home'); });
    $('rv-empty-back').addEventListener('click', () => {
      const t = $('rv-empty-title').textContent;
      App.nav(t.indexOf('空') >= 0 ? 'home' : 'home');
      if (t.indexOf('空') >= 0){ setTimeout(() => $('home-search').focus(), 350); }
    });
    $('rv-extra').addEventListener('click', () => open({ extra: true }));
    // 每个新会话重置
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && S){ Store.flush(); }
    });
  }

  return { init, open, exit };
})();
