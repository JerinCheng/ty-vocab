/* ==========================================================
   背景 2.0：120+ 原创小团子 + 非重叠布局 + 随机动作 + 温馨装饰
   （形象为原创"神似"设计，不复刻任何版权角色）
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
    name, kind, color, color2: shade(color, -16), ears: 'none', eyes: 'dot',
    mouth: 'smile', extra: null, blush: true, pattern: null, paws: false
  }, o));

  function ears(type, c, c2){
    switch (type){
      case 'cat': return '<path d="M33 46 L28 18 L54 33 Z" fill="' + c + '"/><path d="M87 46 L92 18 L66 33 Z" fill="' + c + '"/>';
      case 'dog': return '<ellipse cx="25" cy="58" rx="12" ry="21" fill="' + c2 + '"/><ellipse cx="95" cy="58" rx="12" ry="21" fill="' + c2 + '"/>';
      case 'rabbit': return '<ellipse cx="45" cy="24" rx="9" ry="23" fill="' + c + '"/><ellipse cx="75" cy="24" rx="9" ry="23" fill="' + c + '"/><ellipse cx="45" cy="24" rx="4" ry="14" fill="' + c2 + '" opacity=".45"/><ellipse cx="75" cy="24" rx="4" ry="14" fill="' + c2 + '" opacity=".45"/>';
      case 'bear': return '<circle cx="34" cy="36" r="12" fill="' + c + '"/><circle cx="86" cy="36" r="12" fill="' + c + '"/>';
      case 'pig': return '<path d="M30 46 L26 24 L48 34 Z" fill="' + c + '"/><path d="M90 46 L94 24 L72 34 Z" fill="' + c + '"/>';
      case 'mouse': return '<circle cx="30" cy="34" r="15" fill="' + c + '"/><circle cx="90" cy="34" r="15" fill="' + c + '"/><circle cx="30" cy="34" r="9" fill="' + c2 + '" opacity=".4"/><circle cx="90" cy="34" r="9" fill="' + c2 + '" opacity=".4"/>';
      case 'alien': return '<path d="M36 44 Q10 22 18 18 Q34 18 42 40 Z" fill="' + c + '"/><path d="M84 44 Q110 22 102 18 Q86 18 78 40 Z" fill="' + c + '"/>';
      case 'monkey': return '<circle cx="28" cy="56" r="11" fill="' + c + '"/><circle cx="92" cy="56" r="11" fill="' + c + '"/>';
      case 'sheep': return [26,40,60,80,94].map((x,i)=>'<circle cx="'+x+'" cy="'+(i%2?30:38)+'" r="10" fill="'+c+'"/>').join('');
      case 'wolf': return '<path d="M32 46 L26 20 L52 32 Z" fill="' + c + '"/><path d="M88 46 L94 20 L68 32 Z" fill="' + c + '"/>';
      case 'frog': return '<circle cx="40" cy="34" r="11" fill="' + c + '"/><circle cx="80" cy="34" r="11" fill="' + c + '"/><circle cx="40" cy="34" r="6" fill="#fff"/><circle cx="80" cy="34" r="6" fill="#fff"/>';
      case 'owl': return '<path d="M34 36 L30 20 L46 28 Z" fill="' + c + '"/><path d="M86 36 L90 20 L74 28 Z" fill="' + c + '"/>';
      case 'cow': return '<path d="M34 38 Q24 26 32 24 Q42 26 40 36 Z" fill="' + c2 + '"/><path d="M86 38 Q96 26 88 24 Q78 26 80 36 Z" fill="' + c2 + '"/>';
      case 'tiger': return '<circle cx="34" cy="36" r="11" fill="' + c + '"/><circle cx="86" cy="36" r="11" fill="' + c + '"/>';
      case 'lion': return '<circle cx="60" cy="60" r="46" fill="' + c2 + '"/>';
      case 'squirrel': return '<circle cx="32" cy="34" r="10" fill="' + c + '"/><circle cx="88" cy="34" r="10" fill="' + c + '"/>';
      case 'deer': return '<path d="M38 34 Q30 16 42 16 Q40 26 48 30 Z" fill="' + c2 + '"/><path d="M82 34 Q90 16 78 16 Q80 26 72 30 Z" fill="' + c2 + '"/>';
      case 'human': return '<circle cx="24" cy="62" r="8" fill="' + c + '"/><circle cx="96" cy="62" r="8" fill="' + c + '"/>';
      default: return '';
    }
  }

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
      case 'sun': return '<g>' + Array.from({length:12},(_,i)=>'<rect x="58" y="8" width="4" height="12" rx="2" fill="'+c+'" transform="rotate('+(i*30)+' 60 64)"/>').join('') + '<circle cx="60" cy="64" r="30" fill="' + c + '"/></g>';
      case 'fish': return '<ellipse cx="62" cy="64" rx="32" ry="26" fill="' + c + '"/><path d="M30 64 L12 48 Q16 64 12 80 Z" fill="' + c + '" opacity=".85"/>';
      case 'octopus': return '<path d="M30 62 Q30 30 60 30 Q90 30 90 62 L90 78 Q82 72 76 80 Q70 88 62 80 Q56 74 48 80 Q40 88 34 78 Q30 74 30 78 Z" fill="' + c + '"/>';
      case 'whale': return '<path d="M22 66 Q22 38 58 38 Q92 38 94 64 Q96 82 78 86 Q50 92 30 80 Q22 76 22 66 Z" fill="' + c + '"/><path d="M22 62 Q10 52 6 60 Q12 68 22 68 Z" fill="' + c + '"/>';
      case 'snow': return '<circle cx="60" cy="50" r="22" fill="' + c + '"/><circle cx="60" cy="82" r="20" fill="' + c + '"/>';
      case 'blob': return '<path d="M26 64 Q24 30 60 28 Q98 28 94 64 Q92 96 60 94 Q28 94 26 64 Z" fill="' + c + '"/>';
      case 'wide': return '<ellipse cx="60" cy="66" rx="42" ry="28" fill="' + c + '"/>';
      default: return '<ellipse cx="60" cy="64" rx="34" ry="31" fill="' + c + '"/>';
    }
  }

  function eyes(type){
    switch (type){
      case 'happy': return '<path d="M41 62 Q47.5 55.5 54 62" stroke="#2b3834" stroke-width="3.8" fill="none" stroke-linecap="round"/><path d="M66 62 Q72.5 55.5 79 62" stroke="#2b3834" stroke-width="3.8" fill="none" stroke-linecap="round"/>';
      case 'wink': return '<circle cx="47" cy="62" r="4" fill="#2b3834"/><path d="M66 62 Q72.5 56 79 62" stroke="#2b3834" stroke-width="3.8" fill="none" stroke-linecap="round"/>';
      case 'sleepy': return '<path d="M41 63 Q47.5 58 54 63" stroke="#2b3834" stroke-width="3.2" fill="none" stroke-linecap="round"/><path d="M66 63 Q72.5 58 79 63" stroke="#2b3834" stroke-width="3.2" fill="none" stroke-linecap="round"/>';
      case 'sparkle': return '<ellipse cx="47" cy="62" rx="5.2" ry="5.8" fill="#2b3834"/><ellipse cx="73" cy="62" rx="5.2" ry="5.8" fill="#2b3834"/><circle cx="45.4" cy="60" r="1.7" fill="#fff"/><circle cx="71.4" cy="60" r="1.7" fill="#fff"/>';
      case 'big': return '<circle cx="47" cy="62" r="6" fill="#2b3834"/><circle cx="73" cy="62" r="6" fill="#2b3834"/><circle cx="45" cy="60" r="2" fill="#fff"/><circle cx="71" cy="60" r="2" fill="#fff"/>';
      default: return '<circle cx="47" cy="62" r="4.1" fill="#2b3834"/><circle cx="73" cy="62" r="4.1" fill="#2b3834"/>';
    }
  }

  function mouth(type){
    switch (type){
      case 'cat': return '<path d="M54 73 Q60 78 66 73" stroke="#2b3834" stroke-width="2.5" fill="none" stroke-linecap="round"/><path d="M60 78 L60 81" stroke="#2b3834" stroke-width="2.3" stroke-linecap="round"/>';
      case 'o': return '<ellipse cx="60" cy="76" rx="4" ry="4.8" fill="#2b3834"/>';
      case 'grin': return '<path d="M50 72 Q60 84 70 72 Z" fill="#2b3834"/><path d="M54 76 Q60 80 66 76" stroke="#f2836f" stroke-width="2" fill="none"/>';
      case 'flat': return '<path d="M54 75 L66 75" stroke="#2b3834" stroke-width="2.5" stroke-linecap="round"/>';
      default: return '<path d="M53 73 Q60 80 67 73" stroke="#2b3834" stroke-width="2.5" fill="none" stroke-linecap="round"/>';
    }
  }

  function extra(type){
    switch (type){
      case 'bow': return '<path d="M89 30 Q81 22 81 32 Q81 42 89 34 L97 28 Q101 22 97 22 Q93 22 89 30 Z" fill="#f6a3ba"/><circle cx="89" cy="32" r="3.2" fill="#ef7f9d"/>';
      case 'goggles': return '<rect x="38" y="52" width="44" height="18" rx="9" fill="#c6d4e2" opacity=".92"/><circle cx="49" cy="61" r="7" fill="#4d5d6e"/><circle cx="71" cy="61" r="7" fill="#4d5d6e"/><circle cx="47" cy="59" r="2.3" fill="#eef7ff"/>';
      case 'policecap': return '<path d="M32 38 Q60 20 88 38 L88 44 L32 44 Z" fill="#44515f"/><rect x="28" y="42" width="64" height="6" rx="3" fill="#333e4a"/><circle cx="60" cy="34" r="5" fill="#ffd35c"/>';
      case 'leaf': return '<path d="M56 24 Q46 8 60 4 Q74 8 64 24 Z" fill="#7fd08a"/><path d="M60 22 L60 8" stroke="#4ea65c" stroke-width="2"/>';
      case 'headband': return '<path d="M28 44 Q60 36 92 44" stroke="#ffcf5c" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="60" cy="41" r="4" fill="#f2836f"/>';
      case 'buns': return '<circle cx="32" cy="30" r="11" fill="#3a3a42"/><circle cx="88" cy="30" r="11" fill="#3a3a42"/>';
      case 'brows': return '<path d="M39 50 Q47 46 55 50" stroke="#3a3a42" stroke-width="4.2" stroke-linecap="round" fill="none"/><path d="M65 50 Q73 46 81 50" stroke="#3a3a42" stroke-width="4.2" stroke-linecap="round" fill="none"/>';
      case 'mustache': return '<path d="M50 72 Q56 68 60 72 Q64 68 70 72" stroke="#4a4a4a" stroke-width="3" fill="none" stroke-linecap="round"/>';
      case 'turban': return '<path d="M28 44 Q30 20 60 20 Q90 20 92 44 Q60 34 28 44 Z" fill="#f6efe2"/><path d="M52 24 Q60 34 68 24" stroke="#d8cbb2" stroke-width="3" fill="none"/>';
      case 'crown': return '<path d="M38 32 L46 20 L60 30 L74 20 L82 32 Z" fill="#ffd35c"/>';
      case 'flower': return '<circle cx="84" cy="34" r="5" fill="#f9b8c9"/><circle cx="77" cy="38" r="5" fill="#f9b8c9"/><circle cx="91" cy="38" r="5" fill="#f9b8c9"/><circle cx="84" cy="44" r="5" fill="#f9b8c9"/><circle cx="84" cy="39" r="3.4" fill="#ffd35c"/>';
      case 'glasses': return '<circle cx="47" cy="62" r="9" fill="none" stroke="#8fa1b2" stroke-width="2.4"/><circle cx="73" cy="62" r="9" fill="none" stroke="#8fa1b2" stroke-width="2.4"/><path d="M56 62 L64 62" stroke="#8fa1b2" stroke-width="2.2"/>';
      case 'beanie': return '<path d="M30 42 Q32 18 60 18 Q88 18 90 42 Z" fill="#7fb096"/><rect x="28" y="40" width="64" height="8" rx="4" fill="#9cc4ad"/><circle cx="60" cy="17" r="5" fill="#f2faf5"/>';
      case 'scarf': return '<path d="M38 86 Q60 96 82 86 L82 94 Q60 102 38 94 Z" fill="#f2836f"/><path d="M78 92 L86 106 L78 108 L72 94 Z" fill="#f2836f"/>';
      case 'horn': return '<path d="M58 30 L60 8 L66 26 Z" fill="#ffd35c"/>';
      case 'halo': return '<ellipse cx="60" cy="12" rx="18" ry="4.6" fill="none" stroke="#f5cf7a" stroke-width="3"/>';
      case 'bandaid': return '<g transform="rotate(-18 84 68)"><rect x="76" y="64" width="18" height="8" rx="4" fill="#f3ddc6"/><rect x="82" y="64" width="6" height="8" fill="#e8c8a8"/></g>';
      case 'beret': return '<path d="M32 40 Q34 20 62 20 Q90 22 88 40 Q60 32 32 40 Z" fill="#e08b8b"/><rect x="56" y="16" width="10" height="6" rx="3" fill="#c46f6f"/>';
      default: return '';
    }
  }

  function svg(ch){
    const c = ch.color, c2 = ch.color2;
    let inner = '';
    inner += '<g class="cears">' + ears(ch.ears, c, c2) + '</g>';
    inner += head(ch.kind, c);

    if (ch.pattern === 'panda'){
      inner += '<ellipse cx="38" cy="52" rx="10" ry="12" fill="#3a3a42" opacity=".82"/><ellipse cx="82" cy="52" rx="10" ry="12" fill="#3a3a42" opacity=".82"/>';
    }
    if (ch.pattern === 'stripe'){
      inner += '<path d="M60 34 L60 44" stroke="#8a5a2b" stroke-width="4" stroke-linecap="round"/><path d="M44 38 L48 46" stroke="#8a5a2b" stroke-width="4" stroke-linecap="round"/><path d="M76 38 L72 46" stroke="#8a5a2b" stroke-width="4" stroke-linecap="round"/>';
    }
    if (ch.pattern === 'spots'){
      inner += '<circle cx="40" cy="44" r="4" fill="' + c2 + '"/><circle cx="76" cy="40" r="3.4" fill="' + c2 + '"/><circle cx="84" cy="70" r="3" fill="' + c2 + '"/>';
    }
    if (ch.kind === 'snow') inner += '<path d="M52 88 L68 88" stroke="#d8e6ff" stroke-width="3"/>';
    if (ch.pattern === 'belly') inner += '<ellipse cx="60" cy="80" rx="18" ry="14" fill="#fff" opacity=".2"/>';

    inner += extra(ch.extra);

    if (ch.blush) inner += '<ellipse cx="34" cy="72" rx="5.4" ry="3.3" fill="#f58c96" opacity=".5"/><ellipse cx="86" cy="72" rx="5.4" ry="3.3" fill="#f58c96" opacity=".5"/>';
    inner += '<g class="ceyes">' + eyes(ch.eyes) + '</g>';
    inner += '<g class="cmouth">' + mouth(ch.mouth) + '</g>';

    if (ch.ears === 'pig') inner += '<ellipse cx="60" cy="70" rx="8" ry="6" fill="#efa0b0"/><circle cx="57" cy="70" r="1.5" fill="#b06274"/><circle cx="63" cy="70" r="1.5" fill="#b06274"/>';
    if (ch.ears === 'dog') inner += '<ellipse cx="60" cy="71" rx="4.2" ry="3.2" fill="#3a3a42"/>';
    if (ch.ears === 'mouse') inner += '<ellipse cx="60" cy="71" rx="3.4" ry="2.6" fill="#f58c96"/>';
    if (ch.ears === 'cow') inner += '<ellipse cx="60" cy="72" rx="7" ry="5" fill="#f2c4cb"/><circle cx="57" cy="72" r="1.3" fill="#b06a78"/><circle cx="63" cy="72" r="1.3" fill="#b06a78"/>';

    if (ch.kind === 'fish') inner += '<path d="M60 44 Q52 28 60 30 Q68 28 60 44" fill="' + c2 + '"/>';
    if (ch.kind === 'whale') inner += '<path d="M52 40 Q60 28 66 34 Q62 40 58 44 Z" fill="#bfe8ff" opacity=".8"/>';

    let paws = '';
    if (ch.paws){
      paws = '<ellipse class="cpaw cpaw-l" cx="18" cy="88" rx="9" ry="11" fill="' + c2 + '"/>' +
             '<ellipse class="cpaw cpaw-r" cx="102" cy="88" rx="9" ry="11" fill="' + c2 + '"/>';
    }

    return '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">' +
      '<g class="cbody">' + paws + '<g class="chead">' + inner + '</g></g></svg>';
  }

  /* ---------- 角色库 ---------- */
  add('粉红星星','star','#ff9db5',{eyes:'sparkle',mouth:'grin'});
  add('蓝色外星团','round','#6cb7f2',{ears:'alien',color2:'#4a8fd0',eyes:'big',mouth:'grin',pattern:'belly',paws:true});
  add('白猫蝴蝶结','round','#f6f3ee',{ears:'cat',color2:'#dcd6cc',extra:'bow',mouth:'cat',paws:true});
  add('灰色大团子','wide','#b9c1bd',{ears:'bear',color2:'#9aa39e',eyes:'big',mouth:'flat',pattern:'belly',paws:true});
  add('粉色小猪','round','#f7b0c0',{ears:'pig',color2:'#e894a8',mouth:'smile',paws:true});
  add('黄色小熊','round','#f2b552',{ears:'bear',color2:'#d99a38',mouth:'smile',pattern:'belly',paws:true});
  add('灰兔','round','#c3cad2',{ears:'rabbit',color2:'#a9b1bb',eyes:'big',paws:true});
  add('垂耳小狗','round','#edc05a',{ears:'dog',color2:'#d8a63e',mouth:'grin',paws:true});
  add('大耳小男孩','round','#ffd9b4',{ears:'human',eyes:'dot',mouth:'smile',extra:'brows'});
  add('粗眉小男孩','round','#ffd9b4',{ears:'human',eyes:'dot',mouth:'grin',extra:'brows'});
  add('金箍小猴','round','#c9955c',{ears:'monkey',color2:'#b57f45',eyes:'big',mouth:'grin',extra:'headband',paws:true});
  add('小猪八戒','round','#f4b8c4',{ears:'pig',color2:'#e094a6',eyes:'happy',mouth:'grin',extra:'turban',paws:true});
  add('葫芦小娃','round','#ffd9b4',{ears:'human',eyes:'big',mouth:'smile',extra:'leaf'});
  add('黑猫警长','round','#4b5664',{ears:'cat',color2:'#3a4450',eyes:'big',mouth:'flat',extra:'policecap',paws:true});
  add('飞行员小鼠','round','#cdd8e6',{ears:'mouse',color2:'#b3c0d2',eyes:'big',extra:'goggles',paws:true});
  add('白毛小羊','round','#f3f0e8',{ears:'sheep',color2:'#ddd8cc',mouth:'smile',paws:true});
  add('灰狼','round','#a8b0ba',{ears:'wolf',color2:'#8b939e',eyes:'wink',mouth:'grin',paws:true});
  add('棕色大熊','round','#ab7644',{ears:'bear',color2:'#8e5f34',mouth:'grin',pattern:'belly',paws:true});
  add('浅棕小熊','round','#c8955c',{ears:'bear',color2:'#ac7b47',mouth:'smile',pattern:'belly',paws:true});
  add('光头大叔','round','#ffd2a8',{ears:'human',mouth:'flat',extra:'mustache'});
  add('大头小娃','round','#ffd9b4',{ears:'human',eyes:'big',mouth:'grin',extra:'buns'});
  add('九色小鹿','round','#e9d5aa',{ears:'deer',color2:'#cdb287',eyes:'big',pattern:'spots',paws:true});
  add('雪孩子','snow','#f4f8ff',{mouth:'smile',extra:'scarf'});
  add('蓝猫','round','#7fb2dd',{ears:'cat',color2:'#6296c4',eyes:'big',mouth:'cat',paws:true});
  add('橘猫','round','#f0a05c',{ears:'cat',color2:'#d9863f',mouth:'cat',pattern:'stripe',paws:true});
  add('蓝兔','round','#9cc0ea',{ears:'rabbit',color2:'#82a9d6',eyes:'big',paws:true});
  add('泡泡小鱼','fish','#82cde8',{eyes:'big',mouth:'o'});
  add('大脸猫','wide','#f3d47a',{ears:'cat',color2:'#ddb84f',mouth:'grin',paws:true});
  add('橘色小鲤鱼','fish','#f2a25c',{mouth:'o'});
  add('白胡子爷爷','round','#f0cfa0',{ears:'human',eyes:'happy',extra:'turban'});
  add('小和尚','round','#ffd9b4',{ears:'human',eyes:'happy'});
  add('花狐狸','round','#f09a5c',{ears:'cat',color2:'#d6803f',eyes:'wink',pattern:'spots',paws:true});
  add('小熊猫','round','#c98a5c',{ears:'bear',color2:'#a86c42',pattern:'panda',paws:true});
  add('月牙小兔','round','#f0e6f7',{ears:'rabbit',color2:'#dccce8',eyes:'sleepy',extra:'halo',paws:true});

  /* 猫猫军团 */
  add('奶牛猫','round','#f2eee6',{ears:'cat',pattern:'spots',mouth:'cat',paws:true});
  add('黑猫','round','#4a515c',{ears:'cat',color2:'#383e48',eyes:'sparkle',mouth:'cat',paws:true});
  add('三花猫','round','#f4e6d4',{ears:'cat',pattern:'spots',mouth:'cat',paws:true});
  add('胖橘猫','round','#f2ad62',{ears:'cat',pattern:'stripe',eyes:'sleepy',mouth:'cat',paws:true});
  add('灰蓝猫','round','#a9b8c6',{ears:'cat',eyes:'big',mouth:'cat',paws:true});
  add('白猫','round','#f7f4ee',{ears:'cat',eyes:'wink',mouth:'cat',paws:true});
  add('奶油猫','round','#f7e3c4',{ears:'cat',color2:'#e3cba8',mouth:'cat',paws:true});
  add('虎斑猫','round','#d9a86a',{ears:'cat',pattern:'stripe',eyes:'big',mouth:'cat',paws:true});
  add('布偶猫','round','#efe6dd',{ears:'cat',color2:'#ddd0c3',eyes:'big',mouth:'cat',pattern:'spots',paws:true});
  add('蓝眼白猫','round','#f8f6f2',{ears:'cat',eyes:'sparkle',mouth:'cat',paws:true});

  /* 狗狗军团 */
  add('柴犬','round','#e8b464',{ears:'dog',color2:'#d19a48',mouth:'grin',pattern:'belly',paws:true});
  add('哈士奇','round','#d8dee6',{ears:'dog',color2:'#c0c8d2',eyes:'big',mouth:'grin',pattern:'spots',paws:true});
  add('柯基','round','#f0c078',{ears:'dog',color2:'#d9a65e',eyes:'sparkle',mouth:'grin',pattern:'belly',paws:true});
  add('黑柴','round','#5a534c',{ears:'dog',color2:'#48423c',mouth:'grin',paws:true});
  add('金毛','round','#e9c46a',{ears:'dog',color2:'#d2ab51',eyes:'happy',mouth:'grin',paws:true});
  add('白色小狗','round','#f6f2ea',{ears:'dog',mouth:'grin',paws:true});
  add('斑点狗','round','#f2eee8',{ears:'dog',pattern:'spots',eyes:'big',paws:true});
  add('棕色小狗','round','#c08a5c',{ears:'dog',mouth:'grin',paws:true});
  add('比熊','round','#fbf8f1',{ears:'dog',eyes:'sparkle',mouth:'grin',paws:true});
  add('泰迪','round','#c89466',{ears:'dog',color2:'#b07b4e',eyes:'big',mouth:'grin',paws:true});

  /* 兔子 */
  add('粉兔','round','#f7c6d4',{ears:'rabbit',color2:'#e3a8ba',eyes:'sparkle',paws:true});
  add('白兔','round','#f6f3ee',{ears:'rabbit',mouth:'grin',paws:true});
  add('棕兔','round','#c99a6e',{ears:'rabbit',paws:true});
  add('垂耳兔','round','#d8c8b8',{ears:'rabbit',color2:'#c4b2a0',eyes:'sleepy',paws:true});

  /* 熊 / 熊猫 */
  add('熊猫','round','#f4f1ea',{ears:'bear',color2:'#3a3a42',pattern:'panda',paws:true});
  add('棕熊','round','#a97a4e',{ears:'bear',pattern:'belly',paws:true});
  add('黑熊','round','#4e4c4a',{ears:'bear',mouth:'grin',paws:true});
  add('考拉','round','#aab2b8',{ears:'bear',eyes:'sleepy',paws:true});
  add('树袋熊','round','#b8bec4',{ears:'bear',color2:'#9aa2a8',eyes:'big',paws:true});

  /* 猪 / 牛 / 羊 */
  add('粉猪','round','#f5b6c4',{ears:'pig',color2:'#e298a9',paws:true});
  add('小奶牛','round','#f2eee6',{ears:'cow',color2:'#d9c7a8',eyes:'big',mouth:'grin',pattern:'spots',paws:true});
  add('小绵羊','round','#f4f1ea',{ears:'sheep',paws:true});

  /* 鼠 / 松鼠 / 刺猬 */
  add('灰老鼠','round','#c3c9d2',{ears:'mouse',paws:true});
  add('白老鼠','round','#f4f2ec',{ears:'mouse',eyes:'big',paws:true});
  add('小松鼠','round','#d09a62',{ears:'squirrel',eyes:'sparkle',mouth:'grin',paws:true});
  add('小刺猬','round','#b9a58c',{pattern:'spots',paws:true});

  /* 狐狸 / 狼 */
  add('小狐狸','round','#f09a5c',{ears:'cat',color2:'#d6803f',eyes:'wink',pattern:'belly',paws:true});
  add('白狐狸','round','#f2f0ea',{ears:'cat',eyes:'big',paws:true});
  add('小狼','round','#a8b0ba',{ears:'wolf',mouth:'grin',paws:true});

  /* 青蛙 / 小鸡 / 企鹅 */
  add('青蛙','round','#9bd08c',{ears:'frog',color2:'#7fb86f',eyes:'big',mouth:'grin',paws:true});
  add('小黄鸡','round','#f7d35c',{mouth:'o',paws:true});
  add('小鸭子','round','#f7d35c',{mouth:'flat',pattern:'belly',paws:true});
  add('企鹅','round','#5d6b7c',{eyes:'big',mouth:'flat',pattern:'belly',paws:true});

  /* 老虎 / 狮子 / 猴子 */
  add('小老虎','round','#f2b04a',{ears:'tiger',pattern:'stripe',eyes:'big',mouth:'grin',paws:true});
  add('小狮子','round','#e8b45c',{ears:'lion',color2:'#d09a44',mouth:'grin',paws:true});
  add('小猴子','round','#c9955c',{ears:'monkey',pattern:'belly',mouth:'grin',paws:true});

  /* 海洋 / 幻想 */
  add('小章鱼','octopus','#f49ab5',{eyes:'big',mouth:'o'});
  add('小鲸鱼','whale','#7fb8e8');
  add('海星','star','#f2a25c');
  add('小水母','ghost','#b8a6ff');
  add('小幽灵','ghost','#e8eef7',{eyes:'big',mouth:'o',blush:false});
  add('小云朵','cloud','#dfe9f2');
  add('小太阳','sun','#ffd35c',{eyes:'happy',mouth:'grin'});
  add('小月亮','round','#ffe9a8',{eyes:'sleepy',extra:'halo'});
  add('外星小蓝','round','#8fd0f0',{ears:'alien',color2:'#6fb5d8',eyes:'big',mouth:'o',paws:true});
  add('外星小绿','round','#a8e0a0',{ears:'alien',color2:'#88c880',eyes:'big',mouth:'grin',paws:true});

  /* 填充 */
  add('奶油小熊','round','#efd9b8',{ears:'bear',eyes:'sleepy',paws:true});
  add('薄荷小猫','round','#bfe8d4',{ears:'cat',color2:'#a2d4bb',mouth:'cat',paws:true});
  add('丁香小兔','round','#d8c8f0',{ears:'rabbit',color2:'#c2aee0',eyes:'sparkle',paws:true});
  add('蜜桃小狗','round','#f6c4b4',{ears:'dog',color2:'#e0a894',paws:true});
  add('柠檬小鸡','round','#f7e07c',{mouth:'o',paws:true});
  add('抹茶青蛙','round','#a8cf8c',{ears:'frog',color2:'#8ab86e',eyes:'big',paws:true});
  add('蓝莓企鹅','round','#6a7a9a',{eyes:'big',mouth:'flat',pattern:'belly',paws:true});
  add('草莓小猪','round','#f7b0c0',{ears:'pig',eyes:'sparkle',paws:true});
  add('巧克力熊','round','#a8785a',{ears:'bear',mouth:'grin',pattern:'belly',paws:true});
  add('雪白小猫','round','#f8f6f2',{ears:'cat',eyes:'big',mouth:'cat',paws:true});
  add('小柴柴','round','#e8b464',{ears:'dog',eyes:'happy',mouth:'grin',paws:true});
  add('灰豆豆','round','#b8c0c8',{ears:'bear',mouth:'flat',paws:true});
  add('小海豹','round','#cfd8de',{eyes:'sleepy',pattern:'belly',paws:true});
  add('小奶牛猫','round','#f2eee6',{ears:'cat',pattern:'spots',mouth:'cat',paws:true});
  add('小恐龙','round','#9fce9a',{eyes:'big',mouth:'grin',pattern:'belly',paws:true});
  add('小蘑菇','round','#f2b0b8',{eyes:'dot',mouth:'smile',extra:'leaf'});
  add('蓝小鸟','round','#8fc4ea',{eyes:'big',mouth:'o',paws:true});
  add('黄小鸟','round','#f5d36a',{eyes:'dot',mouth:'o',paws:true});
  add('猫头鹰','round','#c9a98a',{ears:'owl',eyes:'big',mouth:'o',paws:true});
  add('小企鹅宝宝','round','#dfe8f2',{eyes:'big',mouth:'o',pattern:'belly',paws:true});
  add('小花猫','round','#f4e2d2',{ears:'cat',pattern:'spots',mouth:'cat',paws:true});

  /* ---------- 装饰 ---------- */
  function deco(kind){
    switch (kind){
      case 'star': return '<svg viewBox="0 0 100 100"><path d="M50 8 L60 36 L90 38 L66 56 L74 86 L50 68 L26 86 L34 56 L10 38 L40 36 Z" fill="#ffd35c" opacity=".9"/></svg>';
      case 'heart': return '<svg viewBox="0 0 100 100"><path d="M50 86 C20 64 10 44 22 30 C33 17 47 24 50 34 C53 24 67 17 78 30 C90 44 80 64 50 86 Z" fill="#f9b3c0" opacity=".9"/></svg>';
      case 'cloud': return '<svg viewBox="0 0 120 80"><ellipse cx="34" cy="50" rx="22" ry="16" fill="#fff"/><ellipse cx="60" cy="40" rx="26" ry="19" fill="#fff"/><ellipse cx="88" cy="50" rx="20" ry="15" fill="#fff"/><rect x="22" y="48" width="76" height="18" rx="9" fill="#fff"/></svg>';
      case 'moon': return '<svg viewBox="0 0 100 100"><path d="M62 12 A38 38 0 1 0 62 88 A30 30 0 1 1 62 12 Z" fill="#ffe0a3"/></svg>';
      case 'petal': return '<svg viewBox="0 0 100 100"><ellipse cx="50" cy="50" rx="16" ry="34" fill="#f9c2cd" transform="rotate(28 50 50)"/><ellipse cx="50" cy="50" rx="16" ry="34" fill="#fbd3dc" transform="rotate(-32 50 50)" opacity=".8"/></svg>';
      case 'grass': return '<svg viewBox="0 0 100 100"><path d="M20 90 Q26 58 34 90" stroke="#8fcf9a" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M44 92 Q52 46 60 92" stroke="#79c288" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M66 90 Q74 60 80 90" stroke="#a4d9ad" stroke-width="6" fill="none" stroke-linecap="round"/></svg>';
      default: return '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="18" fill="#cfe9dd"/></svg>';
    }
  }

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

    const r = rng(hash('layout' + dayKey + seed));
    const chars = pick(dayKey + '#' + seed, 10);
    const decos = ['star','heart','cloud','moon','petal','grass'];
    const decoPick = [decos[Math.floor(r() * decos.length)], decos[Math.floor(r() * decos.length)]];

    // 3 列 × 4 行的非重叠格子
    const COLS = 3, ROWS = 4;
    const cells = [];
    for (let row = 0; row < ROWS; row++) for (let col = 0; col < COLS; col++) cells.push({ col, row });
    for (let i = cells.length - 1; i > 0; i--){ const j = Math.floor(r() * (i + 1)); [cells[i], cells[j]] = [cells[j], cells[i]]; }

    const vw = window.innerWidth || 390, vh = window.innerHeight || 844;
    const cellW = vw / COLS, cellH = vh / ROWS;
    const charSize = Math.min(cellW * 0.68, cellH * 0.42);
    const decoSize = Math.min(cellW * 0.42, cellH * 0.26);

    const acts = ['act-tilt', 'act-shake', 'act-bounce', 'act-wave', 'act-ear'];
    let out = '';
    chars.forEach((ch, i) => {
      const cell = cells[i];
      const cx = (cell.col + 0.5) * (100 / COLS) + (r() * 3 - 1.5);
      const cy = (cell.row + 0.5) * (100 / ROWS) + (r() * 2.4 - 1.2);
      const act = acts[Math.floor(r() * acts.length)];
      out += '<div class="bg-char ' + act + '" style="left:' + cx.toFixed(2) + '%;top:' + cy.toFixed(2) + '%;width:' + charSize.toFixed(1) + 'px;height:' + charSize.toFixed(1) + 'px;' +
        '--dur:' + (18 + r() * 16).toFixed(1) + 's;--delay:-' + (r() * 20).toFixed(1) + 's;--fy:' + (-6 - r() * 8).toFixed(0) + 'px;' +
        '--blink:' + (4 + r() * 5).toFixed(1) + 's;--mdelay:-' + (r() * 9).toFixed(1) + 's;--ad:-' + (r() * 8).toFixed(1) + 's">' +
        '<div class="bg-inner">' + svg(ch) + '</div></div>';
    });

    decoPick.forEach((kind, i) => {
      const cell = cells[10 + i];
      const cx = (cell.col + 0.5) * (100 / COLS) + (r() * 6 - 3);
      const cy = (cell.row + 0.5) * (100 / ROWS) + (r() * 4 - 2);
      out += '<div class="bg-deco" style="left:' + cx.toFixed(2) + '%;top:' + cy.toFixed(2) + '%;width:' + decoSize.toFixed(1) + 'px;height:' + decoSize.toFixed(1) + 'px;' +
        '--dur:' + (14 + r() * 12).toFixed(1) + 's;--delay:-' + (r() * 16).toFixed(1) + 's;--fy:' + (-8 - r() * 6).toFixed(0) + 'px;--fx:' + (r() * 10 - 5).toFixed(0) + 'px">' +
        '<div class="bg-inner">' + deco(kind) + '</div></div>';
    });

    layer.innerHTML = out;
    document.body.classList.toggle('reduced-bg', window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  function mascot(kind){
    const map = { cat: '白猫蝴蝶结', dog: '垂耳小狗' };
    return svg(CHARS.find(c => c.name === map[kind]) || CHARS[0]);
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
    window.addEventListener('resize', () => { clearTimeout(window.__bgT); window.__bgT = setTimeout(render, 300); });
  }

  return { init, render, mascot, svg, deco, chars: CHARS, todayKey };
})();
