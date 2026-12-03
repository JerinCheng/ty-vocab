/* ==========================================================
   背景角色系统：100 个手绘风格小团子
   - 不复制任何受版权保护的角色形象，只用颜色/轮廓"神似"
   - 每天按日期随机一批，整个 App 共用
   ========================================================== */
const BG = (() => {
  const CHARS = [];

  function shade(hex, amt){
    const n = parseInt(hex.slice(1), 16);
    let r = (n >> 16) + amt, g = ((n >> 8) & 255) + amt, b = (n & 255) + amt;
    r = Math.max(0, Math.min(255, r)); g = Math.max(0, Math.min(255, g)); b = Math.max(0, Math.min(255, b));
    return '#' + ((r << 16) | (g << 8) | b).toString(16).padStart(6, '0');
  }
  const add = (name, kind, color, o = {}) => CHARS.push(Object.assign({
    name, kind, color, color2: shade(color, -18), ears: 'none', eyes: 'dot',
    mouth: 'smile', extra: null, blush: true, deco: null, pattern: null
  }, o));

  /* ---------- 耳朵 ---------- */
  function ears(type, c, c2){
    switch (type){
      case 'cat':   return '<path d="M33 46 L28 18 L54 33 Z" fill="' + c + '"/><path d="M87 46 L92 18 L66 33 Z" fill="' + c + '"/>';
      case 'dog':   return '<ellipse cx="25" cy="58" rx="12" ry="21" fill="' + c2 + '"/><ellipse cx="95" cy="58" rx="12" ry="21" fill="' + c2 + '"/>';
      case 'rabbit':return '<ellipse cx="45" cy="24" rx="9" ry="23" fill="' + c + '"/><ellipse cx="75" cy="24" rx="9" ry="23" fill="' + c + '"/><ellipse cx="45" cy="24" rx="4" ry="14" fill="' + c2 + '" opacity=".5"/><ellipse cx="75" cy="24" rx="4" ry="14" fill="' + c2 + '" opacity=".5"/>';
      case 'bear':  return '<circle cx="34" cy="36" r="12" fill="' + c + '"/><circle cx="86" cy="36" r="12" fill="' + c + '"/>';
      case 'pig':   return '<path d="M30 46 L26 24 L48 34 Z" fill="' + c + '"/><path d="M90 46 L94 24 L72 34 Z" fill="' + c + '"/>';
      case 'mouse': return '<circle cx="30" cy="34" r="15" fill="' + c + '"/><circle cx="90" cy="34" r="15" fill="' + c + '"/><circle cx="30" cy="34" r="9" fill="' + c2 + '" opacity=".45"/><circle cx="90" cy="34" r="9" fill="' + c2 + '" opacity=".45"/>';
      case 'alien': return '<path d="M36 44 Q10 22 18 18 Q34 18 42 40 Z" fill="' + c + '"/><path d="M84 44 Q110 22 102 18 Q86 18 78 40 Z" fill="' + c + '"/>';
      case 'monkey':return '<circle cx="28" cy="56" r="11" fill="' + c + '"/><circle cx="92" cy="56" r="11" fill="' + c + '"/>';
      case 'sheep': return [26,40,60,80,94].map((x,i)=>'<circle cx="'+x+'" cy="'+(i%2?30:38)+'" r="10" fill="'+c+'"/>').join('');
      case 'wolf':  return '<path d="M32 46 L26 20 L52 32 Z" fill="' + c + '"/><path d="M88 46 L94 20 L68 32 Z" fill="' + c + '"/>';
      case 'frog':  return '<circle cx="40" cy="34" r="11" fill="' + c + '"/><circle cx="80" cy="34" r="11" fill="' + c + '"/><circle cx="40" cy="34" r="6" fill="#fff"/><circle cx="80" cy="34" r="6" fill="#fff"/>';
      case 'owl':   return '<path d="M34 36 L30 20 L46 28 Z" fill="' + c + '"/><path d="M86 36 L90 20 L74 28 Z" fill="' + c + '"/>';
      case 'cow':   return '<path d="M34 38 Q24 26 32 24 Q42 26 40 36 Z" fill="' + c2 + '"/><path d="M86 38 Q96 26 88 24 Q78 26 80 36 Z" fill="' + c2 + '"/>';
      case 'tiger': return '<circle cx="34" cy="36" r="11" fill="' + c + '"/><circle cx="86" cy="36" r="11" fill="' + c + '"/>';
      case 'lion':  return '<circle cx="60" cy="60" r="46" fill="' + c2 + '"/>';
      case 'hedgehog': return '';
      case 'squirrel': return '<circle cx="32" cy="34" r="10" fill="' + c + '"/><circle cx="88" cy="34" r="10" fill="' + c + '"/>';
      case 'deer':  return '<path d="M38 34 Q30 16 42 16 Q40 26 48 30 Z" fill="' + c2 + '"/><path d="M82 34 Q90 16 78 16 Q80 26 72 30 Z" fill="' + c2 + '"/>';
      case 'human': return '<circle cx="24" cy="62" r="8" fill="' + c + '"/><circle cx="96" cy="62" r="8" fill="' + c + '"/>';
      default: return '';
    }
  }

  /* ---------- 头型 ---------- */
  function head(kind, c){
    switch (kind){
      case 'star': {
        const pts = [];
        for (let i = 0; i < 10; i++){
          const r = i % 2 ? 22 : 46, a = -Math.PI / 2 + i * Math.PI / 5;
          pts.push((60 + r * Math.cos(a)).toFixed(1) + ',' + (64 + r * Math.sin(a)).toFixed(1));
        }
        return '<polygon points="' + pts.join(' ') + '" fill="' + c + '" stroke="' + c + '" stroke-width="6" stroke-linejoin="round"/>';
      }
      case 'ghost': return '<path d="M26 60 Q26 26 60 26 Q94 26 94 60 L94 96 Q86 90 78 96 Q70 102 62 96 Q54 90 46 96 Q38 102 30 96 Q26 93 26 96 Z" fill="' + c + '"/>';
      case 'cloud': return '<circle cx="42" cy="66" r="22" fill="' + c + '"/><circle cx="62" cy="54" r="26" fill="' + c + '"/><circle cx="82" cy="66" r="20" fill="' + c + '"/><rect x="30" y="66" width="60" height="24" rx="12" fill="' + c + '"/>';
      case 'sun': return '<g>' + Array.from({length:12},(_,i)=>{const a=i*Math.PI/6;return '<rect x="58" y="8" width="4" height="12" rx="2" fill="'+c+'" transform="rotate('+(i*30)+' 60 64)"/>'}).join('') + '<circle cx="60" cy="64" r="30" fill="' + c + '"/></g>';
      case 'fish': return '<ellipse cx="62" cy="64" rx="32" ry="26" fill="' + c + '"/><path d="M30 64 L12 48 Q16 64 12 80 Z" fill="' + c + '" opacity=".85"/>';
      case 'octopus': return '<path d="M30 62 Q30 30 60 30 Q90 30 90 62 L90 78 Q82 72 76 80 Q70 88 62 80 Q56 74 48 80 Q40 88 34 78 Q30 74 30 78 Z" fill="' + c + '"/>';
      case 'whale': return '<path d="M22 66 Q22 38 58 38 Q92 38 94 64 Q96 82 78 86 Q50 92 30 80 Q22 76 22 66 Z" fill="' + c + '"/><path d="M22 62 Q10 52 6 60 Q12 68 22 68 Z" fill="' + c + '"/>';
      case 'snow': return '<circle cx="60" cy="50" r="22" fill="' + c + '"/><circle cx="60" cy="82" r="20" fill="' + c + '"/>';
      case 'blob': return '<path d="M26 64 Q24 30 60 28 Q98 28 94 64 Q92 96 60 94 Q28 94 26 64 Z" fill="' + c + '"/>';
      case 'wide': return '<ellipse cx="60" cy="66" rx="42" ry="28" fill="' + c + '"/>';
      default:     return '<ellipse cx="60" cy="64" rx="34" ry="31" fill="' + c + '"/>';
    }
  }

  /* ---------- 眼睛 ---------- */
  function eyes(type){
    switch (type){
      case 'happy':  return '<path d="M40 62 Q47 55 54 62" stroke="#20262c" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M66 62 Q73 55 80 62" stroke="#20262c" stroke-width="4" fill="none" stroke-linecap="round"/>';
      case 'wink':   return '<circle cx="47" cy="62" r="4.2" fill="#20262c"/><path d="M66 62 Q73 56 80 62" stroke="#20262c" stroke-width="4" fill="none" stroke-linecap="round"/>';
      case 'sleepy': return '<path d="M40 63 Q47 58 54 63" stroke="#20262c" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M66 63 Q73 58 80 63" stroke="#20262c" stroke-width="3.4" fill="none" stroke-linecap="round"/>';
      case 'sparkle':return '<ellipse cx="47" cy="62" rx="5.4" ry="6" fill="#20262c"/><ellipse cx="73" cy="62" rx="5.4" ry="6" fill="#20262c"/><circle cx="45.4" cy="60" r="1.8" fill="#fff"/><circle cx="71.4" cy="60" r="1.8" fill="#fff"/>';
      case 'big':    return '<circle cx="47" cy="62" r="6.2" fill="#20262c"/><circle cx="73" cy="62" r="6.2" fill="#20262c"/><circle cx="45" cy="60" r="2" fill="#fff"/><circle cx="71" cy="60" r="2" fill="#fff"/>';
      default:       return '<circle cx="47" cy="62" r="4.2" fill="#20262c"/><circle cx="73" cy="62" r="4.2" fill="#20262c"/>';
    }
  }

  /* ---------- 嘴 ---------- */
  function mouth(type){
    switch (type){
      case 'cat':   return '<path d="M54 73 Q60 78 66 73" stroke="#20262c" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M60 78 L60 82" stroke="#20262c" stroke-width="2.4" stroke-linecap="round"/>';
      case 'o':     return '<ellipse cx="60" cy="76" rx="4.2" ry="5" fill="#20262c"/>';
      case 'grin':  return '<path d="M50 72 Q60 84 70 72 Z" fill="#20262c"/><path d="M54 76 Q60 80 66 76" stroke="#ff8f7c" stroke-width="2" fill="none"/>';
      case 'flat':  return '<path d="M54 75 L66 75" stroke="#20262c" stroke-width="2.6" stroke-linecap="round"/>';
      default:      return '<path d="M53 73 Q60 80 67 73" stroke="#20262c" stroke-width="2.6" fill="none" stroke-linecap="round"/>';
    }
  }

  /* ---------- 装饰 ---------- */
  function extra(type, c, c2){
    switch (type){
      case 'bow':       return '<path d="M88 30 Q80 22 80 32 Q80 42 88 34 L96 28 Q100 22 96 22 Q92 22 88 30 Z" fill="#ff8fa8"/><circle cx="88" cy="32" r="3.4" fill="#ff6f8f"/>';
      case 'goggles':   return '<rect x="38" y="52" width="44" height="18" rx="9" fill="#9fb3c8" opacity=".9"/><circle cx="49" cy="61" r="7" fill="#3c4a5a"/><circle cx="71" cy="61" r="7" fill="#3c4a5a"/><circle cx="47" cy="59" r="2.4" fill="#dff0ff"/>';
      case 'policecap': return '<path d="M32 38 Q60 20 88 38 L88 44 L32 44 Z" fill="#2f3a4a"/><rect x="28" y="42" width="64" height="6" rx="3" fill="#1d2530"/><circle cx="60" cy="34" r="5" fill="#ffd35c"/>';
      case 'leaf':      return '<path d="M56 24 Q46 8 60 4 Q74 8 64 24 Z" fill="#6fcf7a"/><path d="M60 22 L60 8" stroke="#3f9e50" stroke-width="2"/>';
      case 'headband':  return '<path d="M28 44 Q60 36 92 44" stroke="#ffcf5c" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="60" cy="41" r="4" fill="#ff8f7c"/>';
      case 'buns':      return '<circle cx="32" cy="30" r="11" fill="#2b2b33"/><circle cx="88" cy="30" r="11" fill="#2b2b33"/>';
      case 'brows':     return '<path d="M39 50 Q47 46 55 50" stroke="#2b2b33" stroke-width="4.5" stroke-linecap="round" fill="none"/><path d="M65 50 Q73 46 81 50" stroke="#2b2b33" stroke-width="4.5" stroke-linecap="round" fill="none"/>';
      case 'mustache':  return '<path d="M50 72 Q56 68 60 72 Q64 68 70 72" stroke="#3a3a3a" stroke-width="3" fill="none" stroke-linecap="round"/>';
      case 'turban':    return '<path d="M28 44 Q30 20 60 20 Q90 20 92 44 Q60 34 28 44 Z" fill="#f4eee0"/><path d="M52 24 Q60 34 68 24" stroke="#cbbfa4" stroke-width="3" fill="none"/>';
      case 'crown':     return '<path d="M38 32 L46 20 L60 30 L74 20 L82 32 Z" fill="#ffd35c"/>';
      case 'flower':    return '<circle cx="84" cy="34" r="5" fill="#ffb3c7"/><circle cx="77" cy="38" r="5" fill="#ffb3c7"/><circle cx="91" cy="38" r="5" fill="#ffb3c7"/><circle cx="84" cy="44" r="5" fill="#ffb3c7"/><circle cx="84" cy="39" r="3.4" fill="#ffd35c"/>';
      case 'glasses':   return '<circle cx="47" cy="62" r="9" fill="none" stroke="#c9d6e2" stroke-width="2.6"/><circle cx="73" cy="62" r="9" fill="none" stroke="#c9d6e2" stroke-width="2.6"/><path d="M56 62 L64 62" stroke="#c9d6e2" stroke-width="2.4"/>';
      case 'beanie':    return '<path d="M30 42 Q32 18 60 18 Q88 18 90 42 Z" fill="#5f8f74"/><rect x="28" y="40" width="64" height="8" rx="4" fill="#7fb096"/><circle cx="60" cy="17" r="5" fill="#e9f5ef"/>';
      case 'scarf':     return '<path d="M38 86 Q60 96 82 86 L82 94 Q60 102 38 94 Z" fill="#ff8f7c"/><path d="M78 92 L86 106 L78 108 L72 94 Z" fill="#ff8f7c"/>';
      case 'horn':      return '<path d="M58 30 L60 8 L66 26 Z" fill="#ffd35c"/>';
      case 'halo':      return '<ellipse cx="60" cy="12" rx="18" ry="4.6" fill="none" stroke="#ffe28a" stroke-width="3"/>';
      case 'bandaid':   return '<g transform="rotate(-18 84 68)"><rect x="76" y="64" width="18" height="8" rx="4" fill="#f2d3b8"/><rect x="82" y="64" width="6" height="8" fill="#e8bb98"/></g>';
      case 'beret':     return '<path d="M32 40 Q34 20 62 20 Q90 22 88 40 Q60 32 32 40 Z" fill="#c96f6f"/><rect x="56" y="16" width="10" height="6" rx="3" fill="#a95353"/>';
      default:          return '';
    }
  }

  /* ---------- 组装 ---------- */
  function svg(ch, size){
    const c = ch.color, c2 = ch.color2;
    const s = size || 120;
    let body = '';
    body += ears(ch.ears, c, c2);
    body += head(ch.kind, c);

    // 特殊花纹
    if (ch.kind === 'panda' || ch.pattern === 'panda'){
      body += '<ellipse cx="38" cy="52" rx="10" ry="12" fill="#2b2b33" opacity=".85"/><ellipse cx="82" cy="52" rx="10" ry="12" fill="#2b2b33" opacity=".85"/>';
    }
    if (ch.pattern === 'stripe'){
      body += '<path d="M60 34 L60 44" stroke="#8a5a2b" stroke-width="4" stroke-linecap="round"/><path d="M44 38 L48 46" stroke="#8a5a2b" stroke-width="4" stroke-linecap="round"/><path d="M76 38 L72 46" stroke="#8a5a2b" stroke-width="4" stroke-linecap="round"/>';
    }
    if (ch.pattern === 'spots'){
      body += '<circle cx="40" cy="44" r="4" fill="' + c2 + '"/><circle cx="76" cy="40" r="3.4" fill="' + c2 + '"/><circle cx="84" cy="70" r="3" fill="' + c2 + '"/>';
    }
    if (ch.kind === 'snow'){
      body += '<path d="M52 88 L68 88" stroke="#d8e6ff" stroke-width="3"/>';
    }
    if (ch.pattern === 'belly'){
      body += '<ellipse cx="60" cy="80" rx="18" ry="14" fill="#fff" opacity=".22"/>';
    }

    body += extra(ch.extra, c, c2);

    if (ch.blush){
      body += '<ellipse cx="34" cy="72" rx="5.5" ry="3.4" fill="#ff8f9a" opacity=".55"/><ellipse cx="86" cy="72" rx="5.5" ry="3.4" fill="#ff8f9a" opacity=".55"/>';
    }
    body += '<g class="blink">' + eyes(ch.eyes) + '</g>';
    body += mouth(ch.mouth);

    // 鼻子（pig / dog）
    if (ch.ears === 'pig'){
      body += '<ellipse cx="60" cy="70" rx="8" ry="6" fill="#e88fa3"/><circle cx="57" cy="70" r="1.6" fill="#a9556a"/><circle cx="63" cy="70" r="1.6" fill="#a9556a"/>';
    }
    if (ch.ears === 'dog'){
      body += '<ellipse cx="60" cy="71" rx="4.4" ry="3.4" fill="#2b2b33"/>';
    }
    if (ch.ears === 'mouse'){
      body += '<ellipse cx="60" cy="71" rx="3.6" ry="2.8" fill="#ff8f9a"/>';
    }
    if (ch.ears === 'cow'){
      body += '<ellipse cx="60" cy="72" rx="7" ry="5" fill="#f0c0c8"/><circle cx="57" cy="72" r="1.4" fill="#b06a78"/><circle cx="63" cy="72" r="1.4" fill="#b06a78"/>';
    }

    // 鱼/鲸的鳍
    if (ch.kind === 'fish'){
      body += '<path d="M60 44 Q52 28 60 30 Q68 28 60 44" fill="' + c2 + '"/>';
    }
    if (ch.kind === 'whale'){
      body += '<path d="M52 40 Q60 28 66 34 Q62 40 58 44 Z" fill="#bfe8ff" opacity=".8"/>';
    }

    return '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">' + body + '</svg>';
  }

  /* ---------- 角色库 ---------- */

  /* —— 中国/经典动画神似系列 —— */
  add('粉红星星', 'star', '#ff9db5', { eyes:'sparkle', mouth:'grin', blush:true });
  add('蓝色外星团', 'round', '#6cb7f2', { ears:'alien', color2:'#4a8fd0', eyes:'big', mouth:'grin', pattern:'belly' });
  add('白猫蝴蝶结', 'round', '#f6f3ee', { ears:'cat', color2:'#dcd6cc', extra:'bow', eyes:'dot', mouth:'cat' });
  add('灰色大龙猫', 'wide', '#b9c1bd', { ears:'bear', color2:'#9aa39e', eyes:'big', mouth:'flat', pattern:'belly' });
  add('粉色小猪', 'round', '#f7b0c0', { ears:'pig', color2:'#e894a8', eyes:'dot', mouth:'smile' });
  add('黄色小熊', 'round', '#f2b552', { ears:'bear', color2:'#d99a38', eyes:'dot', mouth:'smile', pattern:'belly' });
  add('灰兔警官', 'round', '#c3cad2', { ears:'rabbit', color2:'#a9b1bb', eyes:'big', mouth:'smile' });
  add('垂耳小狗', 'round', '#edc05a', { ears:'dog', color2:'#d8a63e', eyes:'dot', mouth:'grin' });
  add('大耳小男孩', 'round', '#ffd9b4', { ears:'human', color2:'#f0c39a', eyes:'dot', mouth:'smile', extra:'brows' });
  add('粗眉小男孩', 'round', '#ffd9b4', { ears:'human', color2:'#f0c39a', eyes:'dot', mouth:'grin', extra:'brows' });
  add('金箍小猴', 'round', '#c9955c', { ears:'monkey', color2:'#b57f45', eyes:'big', mouth:'grin', extra:'headband' });
  add('九齿小猪', 'round', '#f4b8c4', { ears:'pig', color2:'#e094a6', eyes:'happy', mouth:'grin', extra:'turban' });
  add('葫芦小娃', 'round', '#ffd9b4', { ears:'human', color2:'#f0c39a', eyes:'big', mouth:'smile', extra:'leaf' });
  add('黑猫警长', 'round', '#4b5664', { ears:'cat', color2:'#3a4450', eyes:'big', mouth:'flat', extra:'policecap' });
  add('开飞机小老鼠', 'round', '#cdd8e6', { ears:'mouse', color2:'#b3c0d2', eyes:'big', mouth:'smile', extra:'goggles' });
  add('白毛小羊', 'round', '#f3f0e8', { ears:'sheep', color2:'#ddd8cc', eyes:'dot', mouth:'smile' });
  add('灰狼大叔', 'round', '#a8b0ba', { ears:'wolf', color2:'#8b939e', eyes:'wink', mouth:'grin' });
  add('棕色大熊', 'round', '#ab7644', { ears:'bear', color2:'#8e5f34', eyes:'dot', mouth:'grin', pattern:'belly' });
  add('浅棕小熊', 'round', '#c8955c', { ears:'bear', color2:'#ac7b47', eyes:'dot', mouth:'smile', pattern:'belly' });
  add('光头大叔', 'round', '#ffd2a8', { ears:'human', color2:'#eebc8d', eyes:'dot', mouth:'flat', extra:'mustache' });
  add('大头小娃', 'round', '#ffd9b4', { ears:'human', color2:'#f0c39a', eyes:'big', mouth:'grin' });
  add('双丸子小娃', 'round', '#ffd9b4', { ears:'human', color2:'#f0c39a', eyes:'big', mouth:'grin', extra:'buns' });
  add('九色小鹿', 'round', '#e9d5aa', { ears:'deer', color2:'#cdb287', eyes:'big', mouth:'smile', pattern:'spots' });
  add('雪孩子', 'snow', '#f4f8ff', { eyes:'dot', mouth:'smile', extra:'scarf', blush:true });
  add('蓝猫', 'round', '#7fb2dd', { ears:'cat', color2:'#6296c4', eyes:'big', mouth:'cat' });
  add('橘猫', 'round', '#f0a05c', { ears:'cat', color2:'#d9863f', eyes:'dot', mouth:'cat', pattern:'stripe' });
  add('蓝兔', 'round', '#9cc0ea', { ears:'rabbit', color2:'#82a9d6', eyes:'big', mouth:'smile' });
  add('泡泡小鱼', 'fish', '#82cde8', { eyes:'big', mouth:'o' });
  add('大脸猫', 'wide', '#f3d47a', { ears:'cat', color2:'#ddb84f', eyes:'dot', mouth:'grin' });
  add('橘色小鲤鱼', 'fish', '#f2a25c', { eyes:'dot', mouth:'o' });
  add('白胡子阿凡提', 'round', '#f0cfa0', { ears:'human', color2:'#dcb985', eyes:'happy', mouth:'smile', extra:'turban' });
  add('小和尚', 'round', '#ffd9b4', { ears:'human', color2:'#f0c39a', eyes:'happy', mouth:'smile' });
  add('花狐狸', 'round', '#f09a5c', { ears:'cat', color2:'#d6803f', eyes:'wink', mouth:'smile', pattern:'spots' });
  add('小熊猫', 'round', '#c98a5c', { ears:'bear', color2:'#a86c42', eyes:'dot', mouth:'smile', pattern:'panda' });
  add('月牙小兔', 'round', '#f0e6f7', { ears:'rabbit', color2:'#dcccE8'.toLowerCase(), eyes:'sleepy', mouth:'smile', extra:'halo' });

  /* —— 猫猫军团 —— */
  add('奶牛猫', 'round', '#f2eee6', { ears:'cat', color2:'#d8d2c6', eyes:'dot', mouth:'cat', pattern:'spots' });
  add('黑猫', 'round', '#3d444e', { ears:'cat', color2:'#2e343c', eyes:'sparkle', mouth:'cat' });
  add('三花猫', 'round', '#f4e6d4', { ears:'cat', color2:'#e0cbb2', eyes:'dot', mouth:'cat', pattern:'spots' });
  add('胖橘猫', 'round', '#f2ad62', { ears:'cat', color2:'#da924a', eyes:'sleepy', mouth:'cat', pattern:'stripe' });
  add('灰蓝猫', 'round', '#a9b8c6', { ears:'cat', color2:'#8e9eae', eyes:'big', mouth:'cat' });
  add('白猫', 'round', '#f7f4ee', { ears:'cat', color2:'#e0dad0', eyes:'wink', mouth:'cat' });
  add('奶油猫', 'round', '#f7e3c4', { ears:'cat', color2:'#e3cba8', eyes:'dot', mouth:'cat' });
  add('虎斑猫', 'round', '#d9a86a', { ears:'cat', color2:'#bd8a4d', eyes:'big', mouth:'cat', pattern:'stripe' });

  /* —— 狗狗军团 —— */
  add('柴犬', 'round', '#e8b464', { ears:'dog', color2:'#d19a48', eyes:'dot', mouth:'grin', pattern:'belly' });
  add('哈士奇', 'round', '#d8dee6', { ears:'dog', color2:'#c0c8d2', eyes:'big', mouth:'grin', pattern:'spots' });
  add('柯基', 'round', '#f0c078', { ears:'dog', color2:'#d9a65e', eyes:'sparkle', mouth:'grin', pattern:'belly' });
  add('黑柴', 'round', '#5a534c', { ears:'dog', color2:'#48423c', eyes:'dot', mouth:'grin' });
  add('金毛', 'round', '#e9c46a', { ears:'dog', color2:'#d2ab51', eyes:'happy', mouth:'grin' });
  add('白色小狗', 'round', '#f6f2ea', { ears:'dog', color2:'#ded8cc', eyes:'dot', mouth:'grin' });
  add('斑点狗', 'round', '#f2eee8', { ears:'dog', color2:'#ddd7cd', eyes:'big', mouth:'grin', pattern:'spots' });
  add('棕色小狗', 'round', '#c08a5c', { ears:'dog', color2:'#a8734a', eyes:'dot', mouth:'grin' });

  /* —— 兔子 —— */
  add('粉兔', 'round', '#f7c6d4', { ears:'rabbit', color2:'#e3a8ba', eyes:'sparkle', mouth:'smile' });
  add('白兔', 'round', '#f6f3ee', { ears:'rabbit', color2:'#ded9d0', eyes:'dot', mouth:'grin' });
  add('棕兔', 'round', '#c99a6e', { ears:'rabbit', color2:'#ae8158', eyes:'dot', mouth:'smile' });
  add('灰兔', 'round', '#b9c0c8', { ears:'rabbit', color2:'#9ea6b0', eyes:'big', mouth:'smile' });

  /* —— 熊/熊猫 —— */
  add('熊猫', 'round', '#f4f1ea', { ears:'bear', color2:'#2f3237', eyes:'dot', mouth:'smile', pattern:'panda' });
  add('棕熊', 'round', '#a97a4e', { ears:'bear', color2:'#8c603a', eyes:'dot', mouth:'smile', pattern:'belly' });
  add('黑熊', 'round', '#4e4c4a', { ears:'bear', color2:'#3c3a38', eyes:'dot', mouth:'grin' });
  add('考拉熊', 'round', '#aab2b8', { ears:'bear', color2:'#909aa2', eyes:'sleepy', mouth:'smile' });

  /* —— 猪/牛/羊 —— */
  add('粉猪', 'round', '#f5b6c4', { ears:'pig', color2:'#e298a9', eyes:'dot', mouth:'smile' });
  add('小奶牛', 'round', '#f2eee6', { ears:'cow', color2:'#d9c7a8', eyes:'big', mouth:'grin', pattern:'spots' });
  add('小绵羊', 'round', '#f4f1ea', { ears:'sheep', color2:'#ded8cc', eyes:'dot', mouth:'smile' });

  /* —— 老鼠/松鼠/刺猬 —— */
  add('灰老鼠', 'round', '#c3c9d2', { ears:'mouse', color2:'#aab2bd', eyes:'dot', mouth:'smile' });
  add('白老鼠', 'round', '#f4f2ec', { ears:'mouse', color2:'#dcd8d0', eyes:'big', mouth:'smile' });
  add('小松鼠', 'round', '#d09a62', { ears:'squirrel', color2:'#b57f4a', eyes:'sparkle', mouth:'grin' });
  add('小刺猬', 'round', '#b9a58c', { eyes:'dot', mouth:'smile', pattern:'spots' });

  /* —— 狐狸/狼 —— */
  add('小狐狸', 'round', '#f09a5c', { ears:'cat', color2:'#d6803f', eyes:'wink', mouth:'grin', pattern:'belly' });
  add('白狐狸', 'round', '#f2f0ea', { ears:'cat', color2:'#dbd7cc', eyes:'big', mouth:'smile' });
  add('小狼', 'round', '#a8b0ba', { ears:'wolf', color2:'#8b939e', eyes:'dot', mouth:'grin' });

  /* —— 青蛙/小鸡/鸭/企鹅 —— */
  add('青蛙', 'round', '#8ccf7e', { ears:'frog', color2:'#6fb562', eyes:'big', mouth:'grin' });
  add('小黄鸡', 'round', '#f7d35c', { eyes:'dot', mouth:'o', extra:'none' });
  add('小鸭子', 'round', '#f7d35c', { eyes:'dot', mouth:'flat', pattern:'belly' });
  add('企鹅', 'round', '#4e5a6a', { eyes:'big', mouth:'flat', pattern:'belly' });

  /* —— 老虎/狮子/猴子 —— */
  add('小老虎', 'round', '#f2b04a', { ears:'tiger', color2:'#d8922f', eyes:'big', mouth:'grin', pattern:'stripe' });
  add('小狮子', 'round', '#e8b45c', { ears:'lion', color2:'#c98d3a', eyes:'dot', mouth:'grin' });
  add('小猴子', 'round', '#c9955c', { ears:'monkey', color2:'#b57f45', eyes:'dot', mouth:'grin', pattern:'belly' });

  /* —— 海洋/幻想 —— */
  add('小章鱼', 'octopus', '#f49ab5', { eyes:'big', mouth:'o' });
  add('小鲸鱼', 'whale', '#7fb8e8', { eyes:'dot', mouth:'smile' });
  add('海星', 'star', '#f2a25c', { eyes:'dot', mouth:'smile' });
  add('小水母', 'ghost', '#b8a6ff', { eyes:'dot', mouth:'smile' });
  add('小幽灵', 'ghost', '#e8eef7', { eyes:'big', mouth:'o', blush:false });
  add('小云朵', 'cloud', '#dfe9f2', { eyes:'dot', mouth:'smile', blush:true });
  add('小太阳', 'sun', '#ffd35c', { eyes:'happy', mouth:'grin' });
  add('小月亮', 'round', '#ffe9a8', { eyes:'sleepy', mouth:'smile', extra:'halo' });
  add('外星小蓝', 'round', '#8fd0f0', { ears:'alien', color2:'#6fb5d8', eyes:'big', mouth:'o' });
  add('外星小绿', 'round', '#a8e0a0', { ears:'alien', color2:'#88c880', eyes:'big', mouth:'grin' });

  /* —— 更多填充 —— */
  add('奶油小熊', 'round', '#efd9b8', { ears:'bear', color2:'#d9c09a', eyes:'sleepy', mouth:'smile' });
  add('薄荷小猫', 'round', '#bfe8d4', { ears:'cat', color2:'#a2d4bb', eyes:'dot', mouth:'cat' });
  add('丁香小兔', 'round', '#d8c8f0', { ears:'rabbit', color2:'#c2aee0', eyes:'sparkle', mouth:'smile' });
  add('蜜桃小狗', 'round', '#f6c4b4', { ears:'dog', color2:'#e0a894', eyes:'dot', mouth:'grin' });
  add('柠檬小鸡', 'round', '#f7e07c', { eyes:'dot', mouth:'o' });
  add('抹茶青蛙', 'round', '#a8cf8c', { ears:'frog', color2:'#8ab86e', eyes:'big', mouth:'smile' });
  add('蓝莓企鹅', 'round', '#6a7a9a', { eyes:'big', mouth:'flat', pattern:'belly' });
  add('草莓小猪', 'round', '#f7b0c0', { ears:'pig', color2:'#e894a8', eyes:'sparkle', mouth:'smile' });
  add('巧克力熊', 'round', '#a8785a', { ears:'bear', color2:'#8c6044', eyes:'dot', mouth:'grin', pattern:'belly' });
  add('雪白小猫', 'round', '#f8f6f2', { ears:'cat', color2:'#e2ded6', eyes:'big', mouth:'cat' });
  add('小柴柴', 'round', '#e8b464', { ears:'dog', color2:'#d19a48', eyes:'happy', mouth:'grin' });
  add('灰豆豆', 'round', '#b8c0c8', { ears:'bear', color2:'#9aa2ac', eyes:'dot', mouth:'flat' });
  add('小海豹', 'round', '#cfd8de', { ears:'none', color2:'#b4c0c8', eyes:'sleepy', mouth:'smile', pattern:'belly' });
  add('小奶牛猫', 'round', '#f2eee6', { ears:'cat', color2:'#d8d2c6', eyes:'dot', mouth:'cat', pattern:'spots' });
  add('树袋熊', 'round', '#b8bec4', { ears:'bear', color2:'#9aa2a8', eyes:'big', mouth:'smile' });

  /* ---------- 工具 ---------- */
  function hash(str){
    let h = 2166136261;
    for (let i = 0; i < str.length; i++){ h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function rng(seed){
    let s = seed >>> 0;
    return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
  }
  function todayKey(){
    const d = new Date();
    return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
  }

  function pick(seedStr, count){
    const r = rng(hash(seedStr));
    const pool = CHARS.slice();
    // Fisher-Yates
    for (let i = pool.length - 1; i > 0; i--){ const j = Math.floor(r() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
    return pool.slice(0, count);
  }

  function render(){
    const layer = document.getElementById('bg-layer');
    if (!layer) return;
    const s = Store.settings();
    if (s.bgOff){ layer.innerHTML = ''; return; }
    const dayKey = todayKey();
    let seed = s.bgSeed || 0;
    if (s.bgDay !== dayKey){ seed = Math.floor(Math.random() * 1e9); s.bgSeed = seed; s.bgDay = dayKey; Store.save(); }
    const chars = pick(dayKey + '#' + seed, 8);
    const r = rng(hash('pos' + dayKey + seed));
    let out = '';
    chars.forEach((ch, i) => {
      const size = 64 + Math.floor(r() * 76);
      const x = 2 + r() * 84;
      const y = 3 + r() * 82;
      const dur = 20 + r() * 18;
      const delay = -r() * 20;
      const dx = (r() * 40 - 20).toFixed(0);
      const dy = (r() * 40 - 20).toFixed(0);
      out += '<div class="bg-char" style="left:' + x.toFixed(1) + '%;top:' + y.toFixed(1) + '%;width:' + size + 'px;height:' + size + 'px;' +
        '--dur:' + dur.toFixed(1) + 's;--dx:' + dx + 'px;--dy:' + dy + 'px;--dx2:' + (-dx) + 'px;--dy2:' + (-dy) + 'px;' +
        '--r0:' + (r() * 20 - 10).toFixed(0) + 'deg;--rr:' + (r() * 14 - 7).toFixed(0) + 'deg;' +
        'animation-delay:' + delay.toFixed(1) + 's;--blink:' + (4 + r() * 5).toFixed(1) + 's">' + svg(ch, size) + '</div>';
    });
    layer.innerHTML = out;
  }

  function mascot(kind){
    const map = {
      cat: CHARS.find(c => c.name === '白猫蝴蝶结'),
      dog: CHARS.find(c => c.name === '垂耳小狗')
    };
    return svg(map[kind] || CHARS[0]);
  }

  function init(){
    render();
    const btn = document.getElementById('btn-shuffle-bg');
    if (btn) btn.addEventListener('click', () => {
      const s = Store.settings();
      s.bgSeed = Math.floor(Math.random() * 1e9);
      s.bgDay = todayKey();
      Store.save();
      render();
      if (window.App) App.toast('换好啦 🎲');
    });
  }

  return { init, render, mascot, svg, chars: CHARS, todayKey };
})();
