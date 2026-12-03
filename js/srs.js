/* ==========================================================
   遗忘曲线调度：类 SM-2 + 反应速度 + 拼写表现
   ========================================================== */
const SRS = (() => {
  const DAY = 86400000;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  function newState(now){
    return {
      ef: 2.5, interval: 0, due: now || Date.now(),
      reps: 0, lapses: 0, strength: 0,
      spellOk: 0, spellFail: 0, recogOk: 0, recogFail: 0,
      last: 0, hist: []
    };
  }

  /* 自动评分 0~5：不让你手选“简单/困难”，全靠行为 */
  function grade(st, o){
    const mode = o.mode, ok = o.ok, ms = o.ms || 0, hints = o.hints || 0, peeked = o.peeked;
    if (!ok) return 1;
    if (mode === 'recog'){
      let q = ms <= 2500 ? 5 : ms <= 5000 ? 4 : 3;
      if (peeked) q = Math.min(q, 3);
      return q;
    }
    // 拼写
    const len = (o.len || 5);
    if (hints >= Math.max(2, Math.ceil(len / 2))) return 2;
    if (hints > 0) return 3;
    if (ms <= 15000) return 5;
    if (ms <= 30000) return 4;
    return 3;
  }

  function apply(st, q, mode, now){
    const t = now || Date.now();
    if (q < 3){
      st.lapses++;
      st.reps = 0;
      st.interval = 0;
      st.due = t + 10 * 60 * 1000;     // 10 分钟后重来
      st.ef = Math.max(1.3, st.ef - 0.2);
      st.strength = Math.max(0, Math.round(st.strength * 0.55 - 4));
      if (mode === 'spell') st.spellFail++; else st.recogFail++;
    } else {
      st.ef = clamp(st.ef + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02)), 1.3, 3.0);
      st.reps++;
      if (st.reps === 1) st.interval = 1;
      else if (st.reps === 2) st.interval = 3;
      else {
        const fuzz = 0.92 + Math.random() * 0.16;
        st.interval = Math.max(st.interval + 1, Math.round(st.interval * st.ef * fuzz));
      }
      st.due = t + st.interval * DAY;
      const gain = (q - 2) * 9 * (1 - st.strength / 115) + 2;
      st.strength = Math.min(100, Math.round(st.strength + gain));
      if (mode === 'spell') st.spellOk++; else st.recogOk++;
    }
    st.last = t;
    st.hist.push({ t, m: mode, q, ms: 0, h: 0 });
    if (st.hist.length > 60) st.hist.splice(0, st.hist.length - 60);
    return st;
  }

  /* 越生疏越常出拼写卡 */
  function chooseMode(st, rnd){
    const r = rnd || Math.random;
    let p = 0.62 - (st.strength || 0) * 0.005;      // 0.62 → 0.12
    if ((st.spellFail || 0) > (st.spellOk || 0) + 1) p += 0.18;
    if ((st.reps || 0) < 2) p += 0.08;
    return r() < clamp(p, 0.15, 0.78) ? 'spell' : 'recog';
  }

  function dueLabel(ts, now){
    const t = now || Date.now();
    if (!ts || ts <= t) return '现在复习';
    const d = new Date(ts);
    const n = new Date(t);
    const same = d.getFullYear() === n.getFullYear() && d.getMonth() === n.getMonth() && d.getDate() === n.getDate();
    if (same) return '今天 ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
    const days = Math.round((new Date(d.getFullYear(), d.getMonth(), d.getDate()) - new Date(n.getFullYear(), n.getMonth(), n.getDate())) / DAY);
    if (days === 1) return '明天';
    if (days <= 7) return days + ' 天后';
    return (d.getMonth() + 1) + '月' + d.getDate() + '日';
  }

  function strengthColor(v){
    if (v < 30) return '#ff8f7c';
    if (v < 65) return '#ffc96b';
    return '#7fe3c0';
  }

  function summary(st){
    const total = (st.spellOk || 0) + (st.spellFail || 0) + (st.recogOk || 0) + (st.recogFail || 0);
    const ok = (st.spellOk || 0) + (st.recogOk || 0);
    return { total, ok, acc: total ? Math.round(ok / total * 100) : 0 };
  }

  return { DAY, newState, grade, apply, chooseMode, dueLabel, strengthColor, summary };
})();
