/* ==========================================================
   本地数据层：单词本 + 学习记录 + 每日统计
   ========================================================== */
const Store = (() => {
  const KEY = 'ty_vocab_v1';
  const DEF = () => ({ words: {}, settings: { bgSeed: 0, bgDay: '', bgOff: false }, stats: {}, createdAt: Date.now() });
  let db = DEF();

  try {
    const raw = localStorage.getItem(KEY);
    if (raw){
      const d = JSON.parse(raw);
      if (d && typeof d === 'object'){
        db = Object.assign(DEF(), d);
        db.words = d.words || {};
        db.settings = Object.assign(DEF().settings, d.settings || {});
        db.stats = d.stats || {};
      }
    }
  } catch (e){ console.warn('store load failed', e); }

  let timer = null;
  function save(){
    clearTimeout(timer);
    timer = setTimeout(flush, 150);
  }
  function flush(){
    clearTimeout(timer); timer = null;
    try { localStorage.setItem(KEY, JSON.stringify(db)); }
    catch (e){ console.warn('store save failed', e); }
  }

  function dayKey(d){
    const x = d || new Date();
    return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0');
  }
  function today(){ const k = dayKey(); if (!db.stats[k]) db.stats[k] = { reviews: 0, correct: 0, spellOk: 0, spellFail: 0, added: 0 }; return db.stats[k]; }

  function all(){
    return Object.values(db.words).sort((a, b) => (b.addedAt || 0) - (a.addedAt || 0));
  }
  function get(w){ return db.words[String(w || '').toLowerCase()] || null; }
  function has(w){ return !!get(w); }

  function add(entry){
    const key = String(entry.w || '').toLowerCase();
    if (!key) return { ok: false, reason: 'empty' };
    if (db.words[key]) return { ok: false, reason: 'exists' };
    db.words[key] = {
      w: entry.w, ph: entry.ph || '', tr: entry.tr || '', tag: entry.tag || '',
      collins: entry.collins || 0, oxford: entry.oxford || 0, bnc: entry.bnc || 0, frq: entry.frq || 0,
      mt: entry.mt || '',
      syl: entry.syl || entry.w,
      forms: entry.forms || [],
      examples: entry.examples || [],
      usage: entry.usage || [],
      addedAt: Date.now(),
      srs: SRS.newState()
    };
    today().added = (today().added || 0) + 1;
    save();
    return { ok: true };
  }

  function remove(w){
    const key = String(w || '').toLowerCase();
    if (!db.words[key]) return false;
    delete db.words[key];
    save();
    return true;
  }

  function due(now){
    const t = now || Date.now();
    return all().filter(x => (x.srs.due || 0) <= t);
  }

  function bump(kind, ok){
    const d = today();
    if (kind === 'spell'){ d.reviews++; ok ? d.spellOk++ : d.spellFail++; }
    else if (kind === 'recog'){ d.reviews++; }
    if (ok) d.correct++;
    save();
  }

  function streak(){
    let n = 0;
    const d = new Date();
    // 今天没复习时，从昨天开始算连续天数
    if (!(db.stats[dayKey(d)] && db.stats[dayKey(d)].reviews > 0)) d.setDate(d.getDate() - 1);
    while (true){
      const s = db.stats[dayKey(d)];
      if (s && s.reviews > 0){ n++; d.setDate(d.getDate() - 1); }
      else break;
    }
    return n;
  }

  function stats(){ return db.stats; }
  function settings(){ return db.settings; }
  function raw(){ return db; }

  return { all, get, has, add, remove, due, bump, streak, stats, settings, raw, save, flush, dayKey, today };
})();
