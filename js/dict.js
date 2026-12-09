/* ==========================================================
   词典层：离线词库（分字母加载） + 在线释义/例句
   ========================================================== */
const Dict = (() => {
  const chunks = {};      // letter -> { map, rows }
  const loading = {};
  const CACHE_KEY = 'ty_enrich_v1';
  const MAX_CACHE = 220;

  function norm(q){ return String(q || '').trim().toLowerCase().replace(/[\u2018\u2019]/g, "'").replace(/\s+/g, ' '); }
  function chunkOf(w){ const c = (w || '')[0]; return /[a-z]/.test(c) ? c : '_'; }

  function loadChunk(letter){
    if (chunks[letter]) return Promise.resolve(chunks[letter]);
    if (loading[letter]) return loading[letter];
    loading[letter] = fetch('data/dict/' + letter + '.json', { cache: 'force-cache' })
      .then(r => { if (!r.ok) throw new Error('chunk ' + letter + ' ' + r.status); return r.json(); })
      .then(rows => {
        const map = new Map();
        for (const row of rows) map.set(row[0], row);
        chunks[letter] = { map, rows };
        return chunks[letter];
      })
      .catch(e => { chunks[letter] = { map: new Map(), rows: [] }; return chunks[letter]; });
    return loading[letter];
  }

  function rowToEntry(row){
    return {
      w: row[0], ph: row[1] || '', tr: row[2] || '',
      collins: +row[3] || 0, oxford: +row[4] || 0,
      bnc: +row[5] || 0, frq: +row[6] || 0,
      tag: row[7] || '',
      syl: row[8] || row[0],
      forms: row[9] || [],
      examples: row[10] || [],
      usage: row[11] || [],
      source: 'offline'
    };
  }

  async function local(word){
    const c = await loadChunk(chunkOf(word));
    const row = c.map.get(word);
    return row ? rowToEntry(row) : null;
  }

  /* 词性拆分 */
  const POS_RE = /^(n|v|vt|vi|adj|adv|prep|conj|pron|num|art|int|aux|abbr|phr|a|ad)\.\s*(.+)$/i;
  const POS_ALIAS = { a: 'adj', ad: 'adv', vt: 'v', vi: 'v' };
  function senses(tr){
    if (!tr) return [];
    return String(tr).split(/\n+/).map(line => line.trim()).filter(Boolean).map(line => {
      const m = line.match(POS_RE);
      if (m){
        let pos = m[1].toLowerCase();
        pos = POS_ALIAS[pos] || pos;
        return { pos, text: m[2].trim() };
      }
      return { pos: '', text: line };
    });
  }

  function stripMarkers(t){
    return String(t || '')
      .replace(/[（(](?:可数|不可数|及物|不及物)[)）]/g, '')
      .replace(/[\[【](?:C|U|C\/U|U\/C)[\]】]/gi, '')
      .trim();
  }

  function groupSenses(tr){
    const list = senses(tr);
    const groups = [];
    const index = {};
    list.forEach(s => {
      const text = stripMarkers(s.text);
      if (!text) return;
      const pos = s.pos || '';
      if (index[pos] === undefined){
        index[pos] = groups.length;
        groups.push({ pos, text });
      } else {
        groups[index[pos]].text += '；' + text;
      }
    });
    return groups;
  }

  const TAG_MAP = { zk: '中考', gk: '高考', cet4: '四级', cet6: '六级', ky: '考研', toefl: '托福', ielts: '雅思', gre: 'GRE' };
  function tags(tag){
    if (!tag) return [];
    return String(tag).split(/\s+/).map(t => TAG_MAP[t]).filter(Boolean);
  }

  /* 重要程度：决定哪些释义加下划线 */
  function keyCount(entry){
    let score = (entry.collins || 0) * 2 + (entry.oxford ? 3 : 0);
    if (entry.bnc && entry.bnc < 20000) score += 2;
    if (entry.frq && entry.frq < 20000) score += 2;
    if (entry.tag) score += 1;
    if (score >= 7) return 3;
    if (score >= 4) return 2;
    if (score >= 2) return 1;
    return 0;
  }

  /* 英文释义 + 例句（在线） */
  const cache = (() => {
    try { return JSON.parse(localStorage.getItem(CACHE_KEY)) || {}; }
    catch (e){ return {}; }
  })();
  let cacheTimer = null;
  function saveCache(){
    clearTimeout(cacheTimer);
    cacheTimer = setTimeout(() => {
      try {
        const keys = Object.keys(cache);
        if (keys.length > MAX_CACHE){
          keys.sort((a, b) => (cache[a].ts || 0) - (cache[b].ts || 0));
          keys.slice(0, keys.length - MAX_CACHE).forEach(k => delete cache[k]);
        }
        localStorage.setItem(CACHE_KEY, JSON.stringify(cache));
      } catch (e){ /* 配额满了就放弃缓存 */ }
    }, 300);
  }

  const EX_KEY = 'ty_ex_v1';
  let exCache = (() => { try { return JSON.parse(localStorage.getItem(EX_KEY)) || {}; } catch (e){ return {}; } })();
  let exTimer = null;
  function saveExCache(){
    clearTimeout(exTimer);
    exTimer = setTimeout(() => {
      try {
        const keys = Object.keys(exCache);
        if (keys.length > 400){
          keys.slice(0, keys.length - 400).forEach(k => delete exCache[k]);
        }
        localStorage.setItem(EX_KEY, JSON.stringify(exCache));
      } catch (e){}
    }, 250);
  }

  function fetchJson(url, ms){
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), ms || 8000);
    return fetch(url, { signal: ctrl.signal })
      .then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .finally(() => clearTimeout(timer));
  }

  async function onlineDict(word){
    const arr = await fetchJson('https://api.dictionaryapi.dev/api/v2/entries/en/' + encodeURIComponent(word), 8000);
    if (!Array.isArray(arr) || !arr.length) return null;
    const first = arr[0] || {};
    let phonetic = first.phonetic || '';
    let audio = '';
    const en = [];
    const exs = [];
    (first.phonetics || []).forEach(p => {
      if (!phonetic && p.text) phonetic = p.text;
      if (!audio && p.audio) audio = p.audio;
    });
    (first.meanings || []).forEach(m => {
      (m.definitions || []).slice(0, 2).forEach(df => {
        if (en.length < 5 && df.definition) en.push({ pos: m.partOfSpeech || '', def: df.definition });
        if (exs.length < 3 && df.example) exs.push({ en: df.example, zh: '' });
      });
    });
    if (audio && audio.startsWith('//')) audio = 'https:' + audio;
    return { phonetic, audio, en, exs };
  }

  async function translateText(text){
    const url = 'https://api.mymemory.translated.net/get?q=' + encodeURIComponent(String(text).slice(0, 460)) + '&langpair=en|zh-CN';
    const data = await fetchJson(url, 6000);
    const t = data && data.responseData && data.responseData.translatedText;
    if (!t) return '';
    if (/^MYMEMORY WARNING/i.test(t)) return '';
    return String(t).trim();
  }
  async function translateExamples(exs){
    const list = (exs || []).slice(0, 2).map(x => ({ en: x.en, zh: x.zh || '' }));
    await Promise.all(list.map(async x => {
      if (x.zh) return;
      try { x.zh = await translateText(x.en); } catch (e){}
    }));
    return list;
  }

  async function translatePairs(pairs){
    const list = (pairs || []).slice(0, 2);
    const out = [];
    for (const p of list){
      const en = String(p[0] || '').trim();
      const src = p[1] || '';
      if (!en) continue;
      const ck = en.slice(0, 90);
      let zh = exCache[ck] || '';
      if (!zh){
        try { zh = await translateText(en); } catch (e){ zh = ''; }
        if (zh){ exCache[ck] = zh; saveExCache(); }
      }
      out.push({ en, zh, src });
    }
    return out;
  }

  async function machineTranslate(word){
    const url = 'https://api.mymemory.translated.net/get?q=' + encodeURIComponent(word) + '&langpair=en|zh-CN';
    const data = await fetchJson(url, 6000);
    const t = data && data.responseData && data.responseData.translatedText;
    if (!t) return '';
    if (/^[A-Z\s]+$/.test(word) && t.trim().toLowerCase() === word) return '';
    return String(t).trim();
  }

  /* 完整查询 */
  async function lookup(raw){
    const word = norm(raw);
    if (!word) return null;
    const entry = await local(word);
    let result = null;
    if (entry) result = entry;
    else {
      // 离线没有：尝试在线词典
      try {
        const od = await onlineDict(word);
        if (od){
          result = { w: word, ph: od.phonetic || '', tr: '', tag: '', collins: 0, oxford: 0, bnc: 0, frq: 0, source: 'online' };
          try {
            const mt = await machineTranslate(word);
            if (mt){ result.tr = '（机器翻译）' + mt; result.mt = mt; }
          } catch (e){}
        }
      } catch (e){}
    }
    if (!result) return null;
    // 离线词的音标/英文释义补齐交给 enrich
    return result;
  }

  /* 词条补充：英文释义、例句、发音 */
  async function corpusExamples(word){
    const url = 'https://corpus.vocabulary.com/api/1.0/examples.json?query=' + encodeURIComponent(word) + '&maxResults=5';
    const data = await fetchJson(url, 7000);
    const list = (data && data.result && data.result.sentences) || [];
    const re = new RegExp('\\b' + String(word).replace(/[.*+?^$()|[\]\\]/g, '\\$&') + '\\b', 'i');
    const out = [];
    for (const s of list){
      if (!s || !s.sentence) continue;
      const text = String(s.sentence).replace(/\s+/g, ' ').trim();
      if (text.length > 150) continue;
      if (!re.test(text)) continue;
      out.push({ en: text, zh: '', src: 'Vocabulary.com' });
      if (out.length >= 3) break;
    }
    return out;
  }

  async function enrich(word){
    const key = norm(word);
    const hit = cache[key];
    if (hit && Date.now() - (hit.ts || 0) < 30 * 86400000) return hit.data;
    const data = { phonetic: '', audio: '', en: [], examples: [] };

    const work = (async () => {
      const [od, corpus] = await Promise.all([
        onlineDict(key).catch(() => null),
        corpusExamples(key).catch(() => [])
      ]);
      if (od){
        if (od.phonetic) data.phonetic = od.phonetic;
        if (od.audio) data.audio = od.audio;
        data.en = od.en;
      }
      const merged = [];
      const seen = {};
      const push = x => {
        if (!x || !x.en) return;
        const k = x.en.toLowerCase();
        if (seen[k]) return;
        seen[k] = 1; merged.push(x);
      };
      (od && od.exs ? od.exs.map(x => ({ en: x.en, zh: x.zh || '', src: 'Dictionary' })) : []).forEach(push);
      corpus.forEach(push);
      data.examples = merged.slice(0, 3);
      if (data.examples.length){
        try { data.examples = await translateExamples(data.examples); } catch (e){}
      }
    })();

    await Promise.race([work, new Promise(r => setTimeout(r, 9000))]);
    cache[key] = { ts: Date.now(), data };
    saveCache();
    return data;
  }

  /* 预加载：输入时提前拉首字母数据 */
  let preTimer = null;
  function preload(q){
    clearTimeout(preTimer);
    preTimer = setTimeout(() => {
      const w = norm(q);
      if (w.length >= 1) loadChunk(chunkOf(w)).catch(() => {});
    }, 220);
  }

  return { lookup, enrich, local, senses, groupSenses, stripMarkers, tags, keyCount, norm, preload, loadChunk, translatePairs };
})();
